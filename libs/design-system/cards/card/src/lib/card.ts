import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, Directive, inject, input } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { NewTabHint } from '@atlasng/cdk/a11y';
import { AnyLink, AnyLinkCommand, IdGenerator } from '@atlasng/common';
import { Overline } from '@atlasng/design-system/content/overline';

/** Layout of a {@link Card}. */
export type CardVariant = 'elevated' | 'flat' | 'outlined';

/**
 * Content of a {@link Card} given as one object, such as an item from a list of cards. The card's inputs and its
 * projected content override the matching fields.
 */
export interface CardData {
  /** Title of the card. Overridden by the `label` input. */
  label?: string;
  /** Description shown when the card has no projected content. */
  description?: string;
  /** Destination that makes the whole card a link. Overridden by the `link` input. */
  link?: AnyLinkCommand;
  /** Name of a decorative SVG icon registered with `MatIconRegistry`. Overridden by the `icon` input. */
  icon?: string;
  /** URL of a decorative image. Overridden by the `image` input. */
  image?: string;
}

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
 * Marks content for projection into the bottom of a card, after the action row.
 *
 * On cards with a `link`, the content is part of the link, so it must not hold links, buttons, or other controls.
 */
@Directive({
  selector: 'ang-card-free-content, [angCardFreeContent]',
  host: { class: 'ang-card--free-content-item' },
})
export class CardFreeContent {}

/**
 * Card with an image, a label, projected content, and either a row of actions or, with `link`, a link around the
 * whole card.
 *
 * The card shows the `icon` before the label or, without an `icon`, the `image` on top, and the `eyebrow` above the
 * label.
 *
 * Pass the label, description, link, icon, and image as one `data` object, for example when rendering a list of
 * cards. The matching inputs override its fields, and projected content overrides its description.
 *
 * Without a `link`, mark actions with `angCardAction`; they are placed at the start of the action row, or at its end
 * with `alignment="end"`. With a `link`, the card is a single link named by its label and described by its content,
 * and actions are not shown, so the projected content must not hold links, buttons, or other controls.
 *
 * Mark content with `angCardFreeContent` to show it at the bottom of the card, after the action row.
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
    '[class.ang-card--linked]': 'resolvedLink() !== undefined',
    '[class.ang-card--with-icon]': 'resolvedIcon() !== undefined',
  },
})
export class Card {
  /** Layout of the card. */
  readonly variant = input.required<CardVariant>();

  /** Short text above the label, such as the kind of resource. */
  readonly eyebrow = input<string>();

  /**
   * Content of the card as one object. The `label`, `link`, `icon`, and `image` inputs override its fields, and
   * projected content overrides its `description`.
   */
  readonly data = input<CardData>();

  /**
   * Title of the card, which also names the link of cards with a `link`. Set it here or through `data`; every card
   * needs one.
   */
  readonly label = input<string>();

  /** URL of a decorative image shown on top. Not shown when the card has an `icon`. */
  readonly image = input<string>();

  /**
   * Name of a decorative SVG icon registered with `MatIconRegistry`, e.g. `ang:data`, shown before the label in
   * place of the `image`.
   */
  readonly icon = input<string>();

  /**
   * Destination that makes the whole card a link, e.g. `"/apps"`, `["/apps", 42]`, or `"https://example.com"`.
   * Cards with a link don't show actions.
   */
  readonly link = input<AnyLinkCommand>();

  /** Whether the card's `link` opens in a new tab. */
  readonly external = input(false, { transform: booleanAttribute });

  /** Label from the `label` input, or else from `data`. */
  protected readonly resolvedLabel = computed(() => this.label() ?? this.data()?.label);

  /** Image from the `image` input, or else from `data`. */
  protected readonly resolvedImage = computed(() => this.image() ?? this.data()?.image);

  /** Icon from the `icon` input, or else from `data`. */
  protected readonly resolvedIcon = computed(() => this.icon() ?? this.data()?.icon);

  /** Link from the `link` input, or else from `data`. */
  protected readonly resolvedLink = computed(() => this.link() ?? this.data()?.link);

  /** Prefix of the ids of the label and description. */
  readonly #id = inject(IdGenerator).getId('ang-card');

  /** Id of the label, which names the link. */
  protected readonly labelId = `${this.#id}-label`;

  /** Id of the projected content, which describes the link. */
  protected readonly descriptionId = `${this.#id}-description`;
}
