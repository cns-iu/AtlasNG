import { Directive, effect, EmbeddedViewRef, inject, input, untracked, ViewContainerRef } from '@angular/core';
import { LayoutRegionFill } from './layout-region-host';

/** Keeps the views of a view container in sync with a list of fills, moving views instead of recreating them. */
export class LayoutRegionViews {
  /** Views this container rendered last. */
  #views: readonly EmbeddedViewRef<unknown>[] = [];

  /** Container the fills render in. */
  readonly #viewContainerRef: ViewContainerRef;

  /** @param viewContainerRef Container to render the fills in. */
  constructor(viewContainerRef: ViewContainerRef) {
    this.#viewContainerRef = viewContainerRef;
  }

  /**
   * Renders the fills in order. Views of fills that left the list are detached, not destroyed, so another container
   * can insert them; inserting a view attached elsewhere moves it.
   *
   * @param fills Fills to render.
   */
  render(fills: readonly LayoutRegionFill[]): void {
    const container = this.#viewContainerRef;
    const views = fills.map((fill) => fill.view());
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
 * Renders layout region fills in order, for layout hosts. Each fill's view is created once and moved between slots,
 * so it keeps its state. A view stays in a slot until another slot or outlet takes it or its fill is destroyed.
 *
 * @example
 * <aside aria-label="Side panel"><ng-container [angLayoutRegionSlot]="sidePanel.hostFills()" /></aside>
 */
@Directive({ selector: '[angLayoutRegionSlot]' })
export class LayoutRegionSlot {
  /** Fill or fills to render. */
  readonly fills = input<readonly LayoutRegionFill[] | LayoutRegionFill | null | undefined>(undefined, {
    alias: 'angLayoutRegionSlot',
  });

  /** Renders the fills into the slot's view container. */
  readonly #views = new LayoutRegionViews(inject(ViewContainerRef));

  constructor() {
    effect(() => {
      const fills = this.fills() ?? [];
      untracked(() => this.#views.render(fills instanceof LayoutRegionFill ? [fills] : fills));
    });
  }
}
