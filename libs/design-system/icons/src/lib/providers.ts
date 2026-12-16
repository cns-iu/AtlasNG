import {
  type EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

/** Font set alias used with `<mat-icon fontSet="ang-icons">`. */
export const ICONS_FONT_SET = 'ang-icons';

/** CSS class defined by `@atlasng/icons` that applies the icon font. */
export const ICONS_FONT_CLASS = 'ang-icon';

/** Default namespace for SVG icons, used as `<mat-icon svgIcon="ang:<name>">`. */
export const ICONS_NAMESPACE = 'ang';

/** Prefix of the SVG literal exports in `@atlasng/icons/literals`, e.g. `angIconHeart`. */
export const ICONS_LITERAL_PREFIX = 'angIcon';

/** Options for {@link provideIcons}. */
export interface IconsOptions {
  /**
   * URL of `sprite.svg` from `@atlasng/icons`, copied into the application's assets.
   * When set, every icon in the sprite is available as `svgIcon="<namespace>:<name>"`.
   * The sprite is fetched lazily with `HttpClient` the first time an icon is requested.
   * With server-side rendering, the server fetches it as well, resolving a relative URL against the request URL;
   * use an absolute URL when the server cannot reach the sprite there.
   */
  spriteUrl?: string;
  /**
   * SVG string literals from `@atlasng/icons/literals`, keyed either by icon name
   * (`{ heart: angIconHeart }`) or by export name (`import * as icons from '@atlasng/icons/literals'`).
   * Export names are converted with {@link toIconName}.
   */
  literals?: Readonly<Record<string, string>>;
  /** Namespace for the sprite and literals. Defaults to {@link ICONS_NAMESPACE}. */
  namespace?: string;
}

/**
 * Converts an `@atlasng/icons/literals` export name to its icon name, e.g. `angIconLeftKidney` to `left-kidney`.
 * Keys without the {@link ICONS_LITERAL_PREFIX} prefix are treated as icon names and returned unchanged.
 *
 * Uppercase letters start a new segment and digits stay in the preceding segment, so a name with a
 * segment that starts with a digit (e.g. `organ-2`) cannot be recovered from its export name and must be
 * registered by icon name instead.
 *
 * @param key Icon name or literal export name.
 * @returns The kebab-case icon name.
 */
export function toIconName(key: string): string {
  if (!key.startsWith(ICONS_LITERAL_PREFIX) || key.length === ICONS_LITERAL_PREFIX.length) {
    return key;
  }

  const pascal = key.slice(ICONS_LITERAL_PREFIX.length);
  return pascal.replace(/(?!^)([A-Z])/g, '-$1').toLowerCase();
}

/**
 * Registers the `@atlasng/icons` icon font, SVG sprite, and SVG literals with `MatIconRegistry`.
 *
 * The icon assets come from `@atlasng/icons`: import its CSS (`@atlasng/icons` or `@atlasng/icons/font-face.css`)
 * for the font, copy its `sprite.svg` into the application's assets for `spriteUrl`, and import
 * `@atlasng/icons/literals` for `literals`. The font set alias is always registered, so
 * `<mat-icon fontSet="ang-icons">heart</mat-icon>` and `<mat-icon fontSet="ang-icons" fontIcon="heart" />` work once the CSS is loaded.
 *
 * May be provided several times, for example with different namespaces.
 *
 * @param options Sprite URL, literals, and namespace to register.
 * @returns Providers to include in the application or route providers.
 */
export function provideIcons(options: IconsOptions = {}): EnvironmentProviders {
  const { spriteUrl, literals = {}, namespace = ICONS_NAMESPACE } = options;

  return makeEnvironmentProviders([
    provideEnvironmentInitializer(() => {
      const registry = inject(MatIconRegistry);
      const sanitizer = inject(DomSanitizer);

      // `mat-ligature-font` makes `fontIcon="<name>"` render the name as ligature text instead of adding it as a class.
      registry.registerFontClassAlias(ICONS_FONT_SET, `${ICONS_FONT_CLASS} mat-ligature-font`);

      if (spriteUrl) {
        registry.addSvgIconSetInNamespace(namespace, sanitizer.bypassSecurityTrustResourceUrl(spriteUrl));
      }

      for (const [key, svg] of Object.entries(literals)) {
        registry.addSvgIconLiteralInNamespace(namespace, toIconName(key), sanitizer.bypassSecurityTrustHtml(svg));
      }
    }),
  ]);
}
