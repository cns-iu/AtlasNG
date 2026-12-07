import {
  computed,
  DestroyRef,
  Directive,
  effect,
  inject,
  input,
  TemplateRef,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import { LayoutRegionFill, LayoutRegionHost, resolveLayoutRegion } from './layout-region-host';

/**
 * Adds its template to a layout region, such as `drawer` or `header`, owned by the nearest layout host up the
 * injector tree that owns the name. Fills keep their registration order and are removed when the directive is
 * destroyed. Without an owning host the template renders in place, so views also work in Storybook and tests; in dev
 * mode it warns when hosts exist but none owns the name. The region name is read when the directive initializes and
 * whenever it changes.
 *
 * @example
 * <ng-template angLayoutRegion="drawer" panel="filters" label="Filters" icon="tune">…</ng-template>
 * <ang-breadcrumbs *angLayoutRegion="'header'" />
 */
@Directive({ selector: '[angLayoutRegion]', exportAs: 'angLayoutRegion' })
export class LayoutRegion {
  /** Name of the region to fill. */
  readonly name = input.required<string>({ alias: 'angLayoutRegion' });
  /** Name of the panel the fill provides, for example a drawer panel. */
  readonly panel = input<string>();
  /** Accessible label of the fill, for example a drawer panel's title. */
  readonly label = input<string>();
  /** Name of an icon that represents the fill. */
  readonly icon = input<string>();

  /** Template to render. */
  readonly #templateRef = inject<TemplateRef<unknown>>(TemplateRef);
  /** Container for the in-place fallback. */
  readonly #viewContainerRef = inject(ViewContainerRef);
  /** Nearest layout host. */
  readonly #host = inject(LayoutRegionHost, { optional: true });

  /** The fill registered with the region, with this directive's metadata. */
  readonly fill = new LayoutRegionFill(this.#templateRef, { panel: this.panel, label: this.label, icon: this.icon });

  /** Region the fill registers with, or `undefined` to render in place. */
  readonly #region = computed(() =>
    resolveLayoutRegion(this.#host, this.name(), 'angLayoutRegion', 'rendering it in place'),
  );

  constructor() {
    effect((onCleanup) => {
      const region = this.#region();
      untracked(() => {
        if (region) {
          region.add(this.fill);
          onCleanup(() => region.remove(this.fill));
        } else {
          this.#viewContainerRef.createEmbeddedView(this.#templateRef);
          onCleanup(() => this.#viewContainerRef.clear());
        }
      });
    });

    inject(DestroyRef).onDestroy(() => this.fill.destroy());
  }
}
