import { booleanAttribute, Directive, inject, input, Signal, ViewContainerRef } from '@angular/core';
import type { LayoutContentRef } from './layout-content';
import { LayoutSlotPriority, type LayoutSlotRef } from './layout-slot';
import { RegionSlotRegistration } from './layout-views';

/**
 * Marks where page content renders a region when the layout host's own slot is disabled, for example the side panel
 * at small widths. It registers with the nearest layout host up the injector tree that owns the region, with a
 * priority between the host's slots and the content's own position. Its template is only an anchor, as with
 * `*ngTemplateOutlet`. Without an owning host it renders nothing.
 *
 * @example
 * <ng-container *angLayoutInlineSlot="'side-panel'; disabled: wide()" />
 */
@Directive({ selector: '[angLayoutInlineSlot]', exportAs: 'angLayoutInlineSlot' })
export class LayoutInlineSlot implements LayoutSlotRef {
  /** Name of the region to render. */
  readonly name = input.required<string>({ alias: 'angLayoutInlineSlot' });
  /** Whether the slot is disabled, so the region's contents render in a slot with a lower priority. */
  readonly disabled = input(false, { alias: 'angLayoutInlineSlotDisabled', transform: booleanAttribute });

  /** Priority of the slot. */
  readonly priority = LayoutSlotPriority.InlineSlot;
  /** Container the slot renders its contents in. */
  readonly viewContainerRef = inject(ViewContainerRef);

  /** Registers the slot and renders its contents. */
  readonly #registration: RegionSlotRegistration = new RegionSlotRegistration(this, this.name, 'angLayoutInlineSlot');

  /** Contents the slot renders, in registration order. */
  readonly contents: Signal<readonly LayoutContentRef[]> = this.#registration.contents;
}
