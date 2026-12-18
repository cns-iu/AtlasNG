import {
  computed,
  DestroyRef,
  effect,
  EmbeddedViewRef,
  inject,
  Signal,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import type { LayoutContentRef } from './layout-content';
import { LayoutHost } from './layout-host';
import type { LayoutRegion } from './layout-region';
import { LayoutSlotPriority, type LayoutSlotRef } from './layout-slot';

/**
 * Resolves a region for a directive, warning in dev mode when a host chain exists but no host owns the name.
 *
 * @param host Nearest host, or `null`.
 * @param name Region name.
 * @param directive Directive name used in the warning.
 * @param fallback What happens without a region, used in the warning.
 * @returns The region, or `undefined`.
 */
function resolveLayoutRegion(
  host: LayoutHost | null,
  name: string,
  directive: string,
  fallback: string,
): LayoutRegion | undefined {
  const region = host?.resolve(name);
  if (host && !region && (typeof ngDevMode === 'undefined' || ngDevMode)) {
    // eslint-disable-next-line no-console
    console.warn(`${directive}: no layout host owns the region "${name}"; ${fallback}.`);
  }
  return region;
}

/**
 * Picks the enabled slot with the highest priority; within a priority, the first one wins.
 *
 * @param slots Candidate slots in registration order.
 * @returns The selected slot, or `undefined` when none is enabled.
 */
function selectSlot(slots: readonly LayoutSlotRef[]): LayoutSlotRef | undefined {
  let selected: LayoutSlotRef | undefined;
  for (const slot of slots) {
    if (!slot.disabled() && (!selected || slot.priority > selected.priority)) {
      selected = slot;
    }
  }
  return selected;
}

/** Keeps a slot's view container in sync with the contents it renders, moving views instead of recreating them. */
class SlotViews {
  /** Views this container rendered last. */
  #views: readonly EmbeddedViewRef<unknown>[] = [];

  /**
   * Must be created in an injection context. Renders the slot's contents whenever they change.
   *
   * @param slot Slot to render.
   */
  constructor(readonly slot: LayoutSlotRef) {
    effect(() => {
      const contents = slot.contents();
      untracked(() => this.#render(contents));
    });
  }

  /**
   * Renders the contents in order. Views of contents that left the list are detached, not destroyed, so another
   * container can insert them; inserting a view attached elsewhere moves it.
   *
   * @param contents Contents to render.
   */
  #render(contents: readonly LayoutContentRef[]): void {
    const container = this.slot.viewContainerRef;
    const views = contents.map((content) => content.view());
    for (const view of this.#views) {
      const index = container.indexOf(view);
      if (index !== -1 && !views.includes(view)) {
        container.detach(index);
      }
    }

    views.forEach((view, index) => {
      const current = container.indexOf(view);
      if (current === -1) {
        container.insert(view, index);
      } else if (current !== index) {
        container.move(view, index);
      }
    });
    this.#views = views;
  }
}

/**
 * Registers a slot directive with the region it names and renders the region's contents that select it. Must be
 * created in an injection context.
 */
export class RegionSlotRegistration {
  /** Contents the slot renders, in registration order. */
  readonly contents: Signal<readonly LayoutContentRef[]>;

  /**
   * @param slot The slot directive.
   * @param name Name of the region the slot renders.
   * @param directive Directive name used in the dev-mode warning.
   */
  constructor(slot: LayoutSlotRef, name: Signal<string>, directive: string) {
    const host = inject(LayoutHost, { optional: true });
    const region = computed(() => resolveLayoutRegion(host, name(), directive, 'the slot stays empty'));
    this.contents = computed(
      () =>
        region()
          ?.contents()
          .filter((content) => content.slot() === slot) ?? [],
    );

    effect((onCleanup) => {
      const current = region();
      if (current) {
        untracked(() => current.addSlot(slot));
        onCleanup(() => current.removeSlot(slot));
      }
    });
    new SlotViews(slot);
  }
}

/**
 * Adds a content directive's template to the region it names, selects the slot it renders in, and renders it in its
 * own position when that position is selected. Must be created in an injection context.
 */
export class ContentPlacement {
  /** The content's own position, the lowest-priority slot, which only this content can use. */
  readonly position: LayoutSlotRef;
  /** The content registered with the region. */
  readonly content: LayoutContentRef;

  /**
   * @param name Name of the region to add the content to.
   * @param inline Whether the content may render in its own position.
   * @param directive Directive name used in the dev-mode warning.
   * @param create Creates the content from the slot it renders in.
   */
  constructor(
    name: Signal<string>,
    inline: Signal<boolean>,
    directive: string,
    create: (slot: Signal<LayoutSlotRef | undefined>) => LayoutContentRef,
  ) {
    const host = inject(LayoutHost, { optional: true });
    const region = computed(() => resolveLayoutRegion(host, name(), directive, 'using its own position'));
    const position: LayoutSlotRef = {
      viewContainerRef: inject(ViewContainerRef),
      priority: LayoutSlotPriority.Content,
      disabled: computed(() => !inline()),
      contents: computed(() => (content.slot() === position ? [content] : [])),
    };
    const content = create(computed(() => selectSlot([...(region()?.slots() ?? []), position])));
    this.position = position;
    this.content = content;

    effect((onCleanup) => {
      const current = region();
      if (current) {
        untracked(() => current.add(content));
        onCleanup(() => current.remove(content));
      }
    });
    new SlotViews(position);
    inject(DestroyRef).onDestroy(() => content.destroy());
  }
}
