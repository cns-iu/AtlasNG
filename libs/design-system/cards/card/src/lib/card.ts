import { coerceArray } from '@angular/cdk/coercion';
import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, Directive, inject, input } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { NewTabHint } from '@atlasng/cdk/a11y';
import { AnyLink, AnyLinkCommand, IdGenerator } from '@atlasng/common';
import { Overline } from '@atlasng/design-system/content/overline';

/** Layout of a {@link Card}. */
export type CardVariant = 'elevated' | 'flat' | 'outlined' | 'outlined-with-icons';

/** Side of a card's action row that a {@link CardAction} is placed on. */
export type CardActionAlignment = 'start' | 'end';

/**
 * Marks an element, such as a button or link, for projection into a card's action row.
 *
 * Actions go at the start of the row unless they have the static attribute `alignment="end"`. Projection reads the
 * attribute when the template is compiled, so a bound `[alignment]` does not move the action.
 * Cards with a `link` don't show actions, because the whole card is already a link.
 */
@Directive({
  selector: 'ang-card-action, [angCardAction]',
  host: { class: 'ang-card--action' },
})
export class CardAction {
  /** Side of the action row the action is placed on. Set it as a static attribute. */
  readonly alignment = input<CardActionAlignment>('start');
}

/**
 * Card with an image, a tagline, projected content, and either a row of actions or, with `link`, a link around the
 * whole card.
 *
 * Every variant except `outlined-with-icons` shows the `image` on top, and `outlined-with-icons` shows `icons` before
 * the tagline instead. Only `outlined` cards show the `eyebrow`, and only `elevated` cards show the `subtagline`.
 *
 * Without a `link`, mark actions with `angCardAction`; they are placed at the start of the action row, or at its end
 * with `alignment="end"`. With a `link`, the card is a single link named by its tagline and described by its content,
 * and actions are not shown, so the projected content must not hold links, buttons, or other controls.
 */
@Component({
  selector: 'ang-card',
  imports: [
    NgOptimizedImage,
    NgTemplateOutlet,
    MatDividerModule,
    MatIconModule,
    AnyLink,
    NewTabHint,
    Overline,
    TrackClick,
  ],
  templateUrl: './card.html',
  styleUrl: './card.scss',
  providers: [provideEventScope('card')],
  host: {
    class: 'ang-card',
    '[class]': '"ang-card--" + variant()',
    '[class.ang-card--linked]': 'link() !== undefined',
  },
})
export class Card {
  /** Layout of the card. */
  readonly variant = input.required<CardVariant>();

  /** Short label above the tagline, such as the kind of resource. Shown by `outlined` cards only. */
  readonly eyebrow = input<string>();

  /** Title of the card, which also names the link of cards with a `link`. */
  readonly tagline = input.required<string>();

  /** Short label above the tagline. Shown by `elevated` cards only. */
  readonly subtagline = input<string>();

  /** URL of a decorative image shown on top. Not shown by `outlined-with-icons` cards. */
  readonly image = input<string>();

  /**
   * Names of decorative SVG icons registered with `MatIconRegistry`, e.g. `ang:data`, shown before the tagline.
   * Shown by `outlined-with-icons` cards only.
   */
  readonly icons = input<string[], string | string[] | undefined>([], {
    transform: (value) => coerceArray(value ?? []),
  });

  /**
   * Destination that makes the whole card a link, e.g. `"/apps"`, `["/apps", 42]`, or `"https://example.com"`.
   * Cards with a link don't show actions.
   */
  readonly link = input<AnyLinkCommand>();

  /** Whether the card's `link` opens in a new tab. */
  readonly external = input(false, { transform: booleanAttribute });

  /** Prefix of the ids of the tagline and description. */
  readonly #id = inject(IdGenerator).getId('ang-card');

  /** Id of the tagline, which names the link. */
  protected readonly taglineId = `${this.#id}-tagline`;

  /** Id of the projected content, which describes the link. */
  protected readonly descriptionId = `${this.#id}-description`;
}
