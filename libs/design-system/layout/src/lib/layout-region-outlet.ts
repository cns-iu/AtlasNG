import { computed, Directive, effect, inject, input, untracked, ViewContainerRef } from '@angular/core';
import { LayoutRegionHost, resolveLayoutRegion } from './layout-region-host';
import { LayoutRegionViews } from './layout-region-slot';

/**
 * Marks where content wants a region's fills rendered when the host moves them out of its own slot, for example the
 * side panel below 960px. The outlet registers with the nearest host that owns the region and renders the fills while
 * it is the region's first outlet and the host sets `useOutlet`. Without an owning host it renders nothing.
 *
 * @example
 * <ng-container angLayoutRegionOutlet="side-panel" />
 */
@Directive({ selector: '[angLayoutRegionOutlet]' })
export class LayoutRegionOutlet {
  /** Name of the region to render. */
  readonly name = input.required<string>({ alias: 'angLayoutRegionOutlet' });

  /** Nearest layout host. */
  readonly #host = inject(LayoutRegionHost, { optional: true });
  /** Renders the fills into the outlet's view container. */
  readonly #views = new LayoutRegionViews(inject(ViewContainerRef));
  /** Region the outlet registers with. */
  readonly #region = computed(() =>
    resolveLayoutRegion(this.#host, this.name(), 'angLayoutRegionOutlet', 'the outlet stays empty'),
  );

  constructor() {
    effect((onCleanup) => {
      const region = this.#region();
      if (region) {
        untracked(() => region.addOutlet(this));
        onCleanup(() => region.removeOutlet(this));
      }
    });

    effect(() => {
      const region = this.#region();
      const fills = region?.inOutlet() && region.outlet() === this ? region.fills() : [];
      untracked(() => this.#views.render(fills));
    });
  }
}
