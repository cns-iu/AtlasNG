import { Directive, effect, inject, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/** SVG icon registered with `MatIconRegistry`, such as `{ svgIcon: 'ang:heart' }`. */
export interface AngSvgIcon {
  /** SVG icon name, optionally prefixed with its namespace (`<namespace>:<name>`). */
  readonly svgIcon: string;
}

/** Font icon, such as `{ fontIcon: 'home' }` or `{ fontIcon: 'heart', fontSet: 'ang-icons' }`. */
export interface AngFontIcon {
  /** Ligature or class name of the icon within its font set. */
  readonly fontIcon: string;
  /** Font set alias or class. Defaults to the `MatIconRegistry` default font set. */
  readonly fontSet?: string;
}

/**
 * Any icon accepted by design-system components.
 *
 * A string is shorthand for an SVG icon, so `'ang:heart'` is the same as `{ svgIcon: 'ang:heart' }`.
 * Pass an {@link AngFontIcon} for font icons.
 */
export type AngIcon = string | AngSvgIcon | AngFontIcon;

/** An icon split into the `MatIcon` inputs. Only the inputs of one icon kind are set. */
export interface ResolvedAngIcon {
  /** SVG icon name, set for SVG icons. */
  readonly svgIcon?: string;
  /** Font icon name, set for font icons. */
  readonly fontIcon?: string;
  /** Font set, optionally set for font icons. */
  readonly fontSet?: string;
}

/**
 * Splits an icon into the `MatIcon` inputs.
 *
 * Resolving an already resolved icon returns an equivalent value, so values may be resolved more than once.
 *
 * @param icon Icon to resolve.
 * @returns The `MatIcon` inputs, or `undefined` when there is no icon.
 */
export function resolveAngIcon(icon: AngIcon | ResolvedAngIcon | null | undefined): ResolvedAngIcon | undefined {
  if (icon === null || icon === undefined || icon === '') {
    return undefined;
  }
  if (typeof icon === 'string') {
    return { svgIcon: icon };
  }
  const { svgIcon, fontIcon, fontSet }: ResolvedAngIcon = icon;
  if (svgIcon) {
    return { svgIcon };
  }
  if (fontIcon) {
    return fontSet ? { fontIcon, fontSet } : { fontIcon };
  }

  return undefined;
}

/**
 * Input transform for icon inputs, in the style of `booleanAttribute`.
 *
 * @example
 * readonly icon = input(undefined, { transform: angIconAttribute });
 *
 * @param icon Icon to resolve.
 * @returns The `MatIcon` inputs, or `undefined` when there is no icon.
 */
export function angIconAttribute(icon: AngIcon | ResolvedAngIcon | null | undefined): ResolvedAngIcon | undefined {
  return resolveAngIcon(icon);
}

/**
 * Renders any {@link AngIcon} in a `mat-icon`, as an SVG icon or a font icon.
 *
 * Switching an icon from a font icon to an SVG icon leaves the font set class on the element, because `MatIcon`
 * only updates font classes while it renders a font icon. Ligature fonts draw nothing from that class.
 *
 * @example
 * <mat-icon [angIcon]="item.icon" />
 */
@Directive({
  selector: 'mat-icon[angIcon]',
})
export class AngIconDirective {
  /** Icon to render. A string is an SVG icon name. */
  readonly icon = input(undefined, { alias: 'angIcon', transform: angIconAttribute });

  /** Icon whose inputs this directive sets. */
  readonly #matIcon = inject(MatIcon, { self: true });

  constructor() {
    effect(() => {
      const icon = this.icon();
      // MatIcon's inputs are setters, so assigning them here behaves like template bindings. `svgIcon` goes first:
      // MatIcon skips font class updates while an SVG icon is set.
      this.#matIcon.svgIcon = icon?.svgIcon as string;
      this.#matIcon.fontSet = icon?.fontSet as string;
      this.#matIcon.fontIcon = icon?.fontIcon as string;
    });
  }
}
