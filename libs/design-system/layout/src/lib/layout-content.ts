import { booleanAttribute, Directive, EmbeddedViewRef, inject, input, Signal, TemplateRef } from '@angular/core';
import type { LayoutSlotRef } from './layout-slot';
import { ContentPlacement } from './layout-views';

/**
 * Content a view adds to a layout region. Its view is created once, on first use, and keeps its state while it moves
 * between slots or is detached because no slot is enabled.
 */
export class LayoutContentRef<T = unknown> {
  /** View of the template, created on first use. */
  #view: EmbeddedViewRef<unknown> | undefined;

  /**
   * @param templateRef Template the content renders.
   * @param data Data for the slot and host, such as a drawer panel's name, label, and icon.
   * @param slot Slot the content renders in, or `undefined` when no slot is enabled.
   */
  constructor(
    readonly templateRef: TemplateRef<unknown>,
    readonly data: Signal<T>,
    readonly slot: Signal<LayoutSlotRef | undefined>,
  ) {}

  /**
   * Returns the content's view, creating it on first use. A view destroyed along with the container it was inserted
   * in is created again, so keep slots alive (hide them with CSS or disable them) to preserve the content's state.
   *
   * @returns The view, detached or inserted in a view container.
   */
  view(): EmbeddedViewRef<unknown> {
    if (!this.#view || this.#view.destroyed) {
      this.#view = this.templateRef.createEmbeddedView({});
    }
    return this.#view;
  }

  /** Destroys the content's view, removing it from its view container. */
  destroy(): void {
    this.#view?.destroy();
    this.#view = undefined;
  }
}

/**
 * Adds its template to a layout region, such as `drawer` or `header`, owned by the nearest layout host up the
 * injector tree that owns the name. The content renders in the enabled slot with the highest priority, or in place
 * when no slot is enabled and `inline` is `true`; otherwise its view is kept detached. Without an owning host it
 * renders in place, so views also work in Storybook and tests; in dev mode it warns when hosts exist but none owns the
 * name. Contents keep their registration order, follow a changed region name, and are removed on destroy.
 *
 * @example
 * <div *angLayoutContent="'drawer'; data: { panel: 'filters', label: 'Filters', icon: 'tune' }">…</div>
 * <ang-breadcrumbs *angLayoutContent="'header'; inline: false" />
 */
@Directive({ selector: '[angLayoutContent]', exportAs: 'angLayoutContent' })
export class LayoutContent {
  /** Name of the region to add the content to. */
  readonly name = input.required<string>({ alias: 'angLayoutContent' });
  /** Data for the slot and host, for example `{ panel, label, icon }` for a drawer panel. */
  readonly data = input<unknown>(undefined, { alias: 'angLayoutContentData' });
  /** Whether the content renders in place when no slot is enabled. */
  readonly inline = input(true, { alias: 'angLayoutContentInline', transform: booleanAttribute });

  /** Template to render. */
  readonly #templateRef = inject<TemplateRef<unknown>>(TemplateRef);
  /** Registers the content, selects its slot, and renders it in place. */
  readonly #placement = new ContentPlacement(
    this.name,
    this.inline,
    'angLayoutContent',
    (slot) => new LayoutContentRef(this.#templateRef, this.data, slot),
  );

  /** The content registered with the region, with this directive's data. */
  readonly content = this.#placement.content;
  /** The content's own position, the lowest-priority slot, disabled while `inline` is `false`. */
  readonly position = this.#placement.position;
}
