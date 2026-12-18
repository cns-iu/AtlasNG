import { computed, signal, TemplateRef } from '@angular/core';
import type { LayoutContentRef } from './layout-content';
import { LayoutSlotPriority, type LayoutSlotRef } from './layout-slot';

/**
 * One region a {@link LayoutHost} owns: the contents views add to it and the slots that can render them, both in
 * registration order. Each content renders in the enabled slot with the highest priority; see {@link LayoutSlotRef}.
 */
export class LayoutRegion {
  /** Contents in registration order. */
  readonly #contents = signal<readonly LayoutContentRef[]>([]);
  /** Slots in registration order. */
  readonly #slots = signal<readonly LayoutSlotRef[]>([]);

  /** Contents in registration order. */
  readonly contents = this.#contents.asReadonly();
  /** Slots in registration order, enabled or not. */
  readonly slots = this.#slots.asReadonly();
  /** Whether no content was added to the region. */
  readonly isEmpty = computed(() => this.#contents().length === 0);
  /** Whether a `*angLayoutInlineSlot` is registered for the region, enabled or not. */
  readonly hasInlineSlot = computed(() =>
    this.#slots().some((slot) => slot.priority === LayoutSlotPriority.InlineSlot),
  );

  /** @param name Region name. */
  constructor(readonly name: string) {}

  /**
   * Adds content after the existing contents.
   *
   * @param content Content to add.
   */
  add(content: LayoutContentRef): void {
    this.#contents.update((contents) => [...contents, content]);
  }

  /**
   * Removes content by identity.
   *
   * @param content Content to remove.
   */
  remove(content: LayoutContentRef): void {
    this.#contents.update((contents) => contents.filter((candidate) => candidate !== content));
  }

  /**
   * Adds a slot after the existing slots.
   *
   * @param slot Slot to add.
   */
  addSlot(slot: LayoutSlotRef): void {
    this.#slots.update((slots) => [...slots, slot]);
  }

  /**
   * Removes a slot by identity.
   *
   * @param slot Slot to remove.
   */
  removeSlot(slot: LayoutSlotRef): void {
    this.#slots.update((slots) => slots.filter((candidate) => candidate !== slot));
  }

  /**
   * Finds content by its template or a predicate, for example to toggle a drawer panel from a button in the view.
   *
   * @param key Template of the content, or a predicate such as `(content) => content.data()?.panel === 'filters'`.
   * @returns The first matching content, or `undefined`.
   */
  find(key: TemplateRef<unknown> | ((content: LayoutContentRef) => boolean)): LayoutContentRef | undefined {
    // TemplateRef instances differ per injection, so compare the template's anchor node instead.
    return this.#contents().find((content) =>
      typeof key === 'function'
        ? key(content)
        : content.templateRef.elementRef.nativeElement === key.elementRef.nativeElement,
    );
  }
}
