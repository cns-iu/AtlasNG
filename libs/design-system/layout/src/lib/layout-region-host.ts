import { computed, EmbeddedViewRef, inject, Provider, Signal, signal, TemplateRef } from '@angular/core';
import { AngError } from '@atlasng/core';
import { DesignSystemErrorCode } from '@atlasng/design-system/errors';
import type { LayoutRegionOutlet } from './layout-region-outlet';

/** Metadata a fill carries for its host, such as a drawer panel's name, label, and icon. */
export interface LayoutRegionFillMetadata {
  /** Name of the panel the fill provides, used to find and toggle it. */
  readonly panel: Signal<string | undefined>;
  /** Accessible label of the fill, for example a drawer panel's title. */
  readonly label: Signal<string | undefined>;
  /** Name of an icon that represents the fill. */
  readonly icon: Signal<string | undefined>;
}

/**
 * Content a view adds to a layout region. A fill creates its view once, on first use, and the view keeps its state
 * while hosts move it between view containers with `ViewContainerRef.insert`.
 */
export class LayoutRegionFill implements LayoutRegionFillMetadata {
  /** Name of the panel the fill provides, used to find and toggle it. */
  readonly panel: Signal<string | undefined>;
  /** Accessible label of the fill, for example a drawer panel's title. */
  readonly label: Signal<string | undefined>;
  /** Name of an icon that represents the fill. */
  readonly icon: Signal<string | undefined>;

  /** View of the template, created on first use. */
  #view: EmbeddedViewRef<unknown> | undefined;

  /**
   * @param templateRef Template the fill renders.
   * @param metadata Metadata for the host.
   */
  constructor(
    readonly templateRef: TemplateRef<unknown>,
    metadata: LayoutRegionFillMetadata,
  ) {
    this.panel = metadata.panel;
    this.label = metadata.label;
    this.icon = metadata.icon;
  }

  /**
   * Returns the fill's view, creating it on first use. A view destroyed along with the container it was inserted in
   * is created again, so keep containers alive (hide them with CSS) to preserve the fill's state.
   *
   * @returns The view, detached or inserted in a view container.
   */
  view(): EmbeddedViewRef<unknown> {
    if (!this.#view || this.#view.destroyed) {
      this.#view = this.templateRef.createEmbeddedView({});
    }
    return this.#view;
  }

  /** Destroys the fill's view, removing it from its view container. */
  destroy(): void {
    this.#view?.destroy();
    this.#view = undefined;
  }
}

/**
 * State of one region a {@link LayoutRegionHost} owns: its fills in registration order, and the outlets content placed
 * for it.
 */
export class LayoutRegionRef {
  /** Fills in registration order. */
  readonly #fills = signal<readonly LayoutRegionFill[]>([]);
  /** Outlets in registration order. */
  readonly #outlets = signal<readonly LayoutRegionOutlet[]>([]);

  /** Fills in registration order. */
  readonly fills = this.#fills.asReadonly();
  /** The first registered outlet, where the region renders while {@link useOutlet} is set. */
  readonly outlet = computed<LayoutRegionOutlet | undefined>(() => this.#outlets()[0]);
  /** Set by the host to render the fills in {@link outlet} instead of its own slot, for example at small widths. */
  readonly useOutlet = signal(false);
  /** Whether the fills render in {@link outlet}: {@link useOutlet} is set and an outlet exists. */
  readonly inOutlet = computed(() => this.useOutlet() && this.outlet() !== undefined);
  /** Fills the host renders in its own slot: all fills, or none while they render in {@link outlet}. */
  readonly hostFills = computed(() => (this.inOutlet() ? [] : this.fills()));

  /** @param name Region name. */
  constructor(readonly name: string) {}

  /**
   * Adds a fill after the existing ones.
   *
   * @param fill Fill to add.
   */
  add(fill: LayoutRegionFill): void {
    this.#fills.update((fills) => [...fills, fill]);
  }

  /**
   * Removes a fill by identity.
   *
   * @param fill Fill to remove.
   */
  remove(fill: LayoutRegionFill): void {
    this.#fills.update((fills) => fills.filter((candidate) => candidate !== fill));
  }

  /**
   * Finds a fill by its template or panel name, for example to toggle a drawer panel from a button in the view.
   *
   * @param key Template of the fill, or its `panel` name.
   * @returns The first matching fill, or `undefined`.
   */
  find(key: TemplateRef<unknown> | string): LayoutRegionFill | undefined {
    // TemplateRef instances differ per injection, so compare the template's anchor node instead.
    return this.#fills().find((fill) =>
      typeof key === 'string'
        ? fill.panel() === key
        : fill.templateRef.elementRef.nativeElement === key.elementRef.nativeElement,
    );
  }

  /**
   * Adds an outlet after the existing ones.
   *
   * @param outlet Outlet to add.
   */
  addOutlet(outlet: LayoutRegionOutlet): void {
    this.#outlets.update((outlets) => [...outlets, outlet]);
  }

  /**
   * Removes an outlet by identity.
   *
   * @param outlet Outlet to remove.
   */
  removeOutlet(outlet: LayoutRegionOutlet): void {
    this.#outlets.update((outlets) => outlets.filter((candidate) => candidate !== outlet));
  }
}

/**
 * A layout component that owns named regions. Provide it with {@link provideLayoutRegionHost}. Hosts nest: a region
 * name resolves to the nearest host up the injector tree that owns it, so a page-level host can sit inside an
 * app-level host.
 */
export class LayoutRegionHost {
  /** Nearest host above this one, or `null`. */
  readonly parent = inject(LayoutRegionHost, { optional: true, skipSelf: true });

  /** Regions this host owns, by name. */
  readonly #regions: ReadonlyMap<string, LayoutRegionRef>;

  /**
   * Must be created in an injection context.
   *
   * @param names Names of the regions the host owns.
   */
  constructor(names: readonly string[]) {
    this.#regions = new Map(names.map((name) => [name, new LayoutRegionRef(name)]));
  }

  /**
   * Returns a region this host owns.
   *
   * @param name Region name.
   * @returns The region.
   * @throws AngError when the host does not own the region.
   */
  region(name: string): LayoutRegionRef {
    const region = this.#regions.get(name);
    if (!region) {
      throw new AngError(
        DesignSystemErrorCode.UnknownLayoutRegion,
        (typeof ngDevMode === 'undefined' || ngDevMode) && `The layout host does not own the region "${name}".`,
      );
    }
    return region;
  }

  /**
   * Finds the region in this host or the nearest host above it that owns the name.
   *
   * @param name Region name.
   * @returns The region, or `undefined` when no host owns it.
   */
  resolve(name: string): LayoutRegionRef | undefined {
    return this.#regions.get(name) ?? this.parent?.resolve(name);
  }
}

/**
 * Provides a {@link LayoutRegionHost} that owns the given regions. Add it to a layout component's `providers`.
 *
 * @example
 * providers: [provideLayoutRegionHost('header', 'side-panel')]
 * @param names Names of the regions the host owns.
 * @returns The provider.
 */
export function provideLayoutRegionHost(...names: string[]): Provider {
  return { provide: LayoutRegionHost, useFactory: () => new LayoutRegionHost(names) };
}

/**
 * Resolves a region for a directive, warning in dev mode when a host chain exists but no host owns the name.
 *
 * @param host Nearest host, or `null`.
 * @param name Region name.
 * @param directive Directive name used in the warning.
 * @param fallback What happens without a region, used in the warning.
 * @returns The region, or `undefined`.
 */
export function resolveLayoutRegion(
  host: LayoutRegionHost | null,
  name: string,
  directive: string,
  fallback: string,
): LayoutRegionRef | undefined {
  const region = host?.resolve(name);
  if (host && !region && (typeof ngDevMode === 'undefined' || ngDevMode)) {
    // eslint-disable-next-line no-console
    console.warn(`${directive}: no layout host owns the region "${name}"; ${fallback}.`);
  }
  return region;
}
