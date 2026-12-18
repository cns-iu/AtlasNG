import { inject, Provider } from '@angular/core';
import { AngError } from '@atlasng/core';
import { DesignSystemErrorCode } from '@atlasng/design-system/errors';
import { LayoutRegion } from './layout-region';

/**
 * A layout component that owns named regions. Provide it with {@link provideLayoutHost}. Hosts nest: a region name
 * resolves to the nearest host up the injector tree that owns it, so a page-level host can sit inside an app-level
 * host.
 */
export class LayoutHost {
  /** Nearest host above this one, or `null`. */
  readonly parent = inject(LayoutHost, { optional: true, skipSelf: true });

  /** Regions this host owns, by name. */
  readonly #regions: ReadonlyMap<string, LayoutRegion>;

  /**
   * Must be created in an injection context.
   *
   * @param names Names of the regions the host owns.
   */
  constructor(names: readonly string[]) {
    this.#regions = new Map(names.map((name) => [name, new LayoutRegion(name)]));
  }

  /**
   * Returns a region this host owns.
   *
   * @param name Region name.
   * @returns The region.
   * @throws AngError when the host does not own the region.
   */
  region(name: string): LayoutRegion {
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
  resolve(name: string): LayoutRegion | undefined {
    return this.#regions.get(name) ?? this.parent?.resolve(name);
  }
}

/**
 * Provides a {@link LayoutHost} that owns the given regions. Add it to a layout component's `providers`.
 *
 * @example
 * providers: [provideLayoutHost('header', 'side-panel')]
 * @param names Names of the regions the host owns.
 * @returns The provider.
 */
export function provideLayoutHost(...names: string[]): Provider {
  return { provide: LayoutHost, useFactory: () => new LayoutHost(names) };
}
