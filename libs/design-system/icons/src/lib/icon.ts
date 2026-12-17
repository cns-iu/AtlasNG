import { Directive, effect, inject, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { ExclusifyUnion } from 'type-fest';

/** SVG icon registered with `MatIconRegistry`, such as `{ svgIcon: 'ang:heart' }`. */
export interface SvgIcon {
  /** SVG icon name, optionally prefixed with its namespace (`<namespace>:<name>`). */
  readonly svgIcon: string;
}

/** Font icon, such as `{ fontIcon: 'home' }` or `{ fontIcon: 'heart', fontSet: 'ang-icons' }`. */
export interface FontIcon {
  /** Ligature or class name of the icon within its font set. */
  readonly fontIcon: string;
  /** Font set alias or class. Defaults to the `MatIconRegistry` default font set. */
  readonly fontSet?: string;
}

/**
 * Any icon accepted by design-system components.
 *
 * A string is shorthand for an SVG icon, so `'ang:heart'` is the same as `{ svgIcon: 'ang:heart' }`.
 * Pass an {@link FontIcon} for font icons.
 */
export type AnyIcon = string | ExclusifyUnion<SvgIcon | FontIcon>;

/** An icon split into the `MatIcon` inputs. Only the inputs of one icon kind are set. */
export type ResolvedIcon = Exclude<AnyIcon, string>;

/**
 * Splits an icon into the `MatIcon` inputs.
 *
 * Resolving an already resolved icon returns an equivalent value, so values may be resolved more than once.
 *
 * @param icon Icon to resolve.
 * @returns The `MatIcon` inputs, or `undefined` when there is no icon.
 */
export function resolveIcon(icon: AnyIcon | null | undefined): ResolvedIcon | undefined {
  if (!icon) {
    return undefined;
  } else if (typeof icon === 'string') {
    return { svgIcon: icon };
  }

  return icon;
}

/**
 * Input transform for icon inputs, in the style of `booleanAttribute`.
 *
 * @example
 * readonly icon = input(undefined, { transform: iconAttribute });
 *
 * @param icon Icon to resolve.
 * @returns The `MatIcon` inputs, or `undefined` when there is no icon.
 */
export function iconAttribute(icon: AnyIcon | null | undefined): ResolvedIcon | undefined {
  return resolveIcon(icon);
}

/**
 * Renders any {@link AnyIcon} in a `mat-icon`, as an SVG icon or a font icon.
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
export class Icon {
  /** Icon to render. A string is an SVG icon name. */
  readonly icon = input(undefined, { alias: 'angIcon', transform: iconAttribute });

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
