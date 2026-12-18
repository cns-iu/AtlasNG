import { booleanAttribute, Directive, inject, input, Signal, ViewContainerRef } from '@angular/core';
import type { LayoutContentRef } from './layout-content';
import { RegionSlotRegistration } from './layout-views';

/** Priorities of the places content can render in. Content renders in the enabled slot with the highest priority. */
export enum LayoutSlotPriority {
  /** The content's own position, used only by that content and only while its `inline` input is `true`. */
  Content = 0,
  /** A `*angLayoutInlineSlot` in page content. */
  InlineSlot = 1,
  /** A `*angLayoutSlot` in a layout host's template. */
  Slot = 2,
}

/**
 * A place that can render a region's contents. Each content renders in the enabled slot with the highest
 * {@link priority} available to it: the region's slots plus its own position. Within a priority, the first one
 * registered wins. Region slots are shared by all of the region's contents.
 */
export interface LayoutSlotRef {
  /** Container the slot renders its contents in. */
  readonly viewContainerRef: ViewContainerRef;
  /** Priority of the slot. */
  readonly priority: LayoutSlotPriority;
  /** Whether the slot is disabled, so contents fall through to a slot with a lower priority. */
  readonly disabled: Signal<boolean>;
  /** Contents the slot renders, in registration order. */
  readonly contents: Signal<readonly LayoutContentRef[]>;
}

/**
 * Renders a region's contents in a layout host's template. It registers with the nearest layout host up the injector
 * tree that owns the region and has the highest priority. Its template is only an anchor: the contents render in the
 * slot's view container, as with `*ngTemplateOutlet`. Without an owning host it renders nothing.
 *
 * @example
 * <aside><ng-container *angLayoutSlot="'side-panel'; disabled: !wide()" /></aside>
 */
@Directive({ selector: '[angLayoutSlot]', exportAs: 'angLayoutSlot' })
export class LayoutSlot implements LayoutSlotRef {
  /** Name of the region to render. */
  readonly name = input.required<string>({ alias: 'angLayoutSlot' });
  /** Whether the slot is disabled, so the region's contents render in a slot with a lower priority. */
  readonly disabled = input(false, { alias: 'angLayoutSlotDisabled', transform: booleanAttribute });

  /** Priority of the slot. */
  readonly priority = LayoutSlotPriority.Slot;
  /** Container the slot renders its contents in. */
  readonly viewContainerRef = inject(ViewContainerRef);

  /** Registers the slot and renders its contents. */
  readonly #registration: RegionSlotRegistration = new RegionSlotRegistration(this, this.name, 'angLayoutSlot');

  /** Contents the slot renders, in registration order. */
  readonly contents: Signal<readonly LayoutContentRef[]> = this.#registration.contents;
}
