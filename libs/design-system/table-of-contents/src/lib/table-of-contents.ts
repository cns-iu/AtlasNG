import { booleanAttribute, Component, Directive, inject, input, model } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { AnyLink, IdGenerator } from '@atlasng/common';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { TABLE_OF_CONTENTS_MESSAGES, type TableOfContentsMessages } from './config';

/** Information used to render one page item in the table of contents. */
export interface TableOfContentsItem {
  /** Text displayed for the item. */
  tagline: string;
  /** Heading level of the corresponding page item. */
  level: number;
  /** Anchor used to identify and navigate to the corresponding item. */
  anchor: string;
}

/**
 * Marks the active item with `aria-current="location"`, the current section within the page. `MatListItem` binds
 * `aria-current="page"` on activated anchors; as a component, its host bindings run before this directive's, so this
 * value wins. Items set the activated styles through the `mdc-list-item--activated` class instead of `activated`,
 * which would rewrite the attribute when it changes.
 */
@Directive({
  selector: '[angTableOfContentsCurrent]',
  host: { '[attr.aria-current]': 'current() ? "location" : null' },
})
export class TableOfContentsCurrent {
  /** Whether the item is the active one. */
  readonly current = input(false, { alias: 'angTableOfContentsCurrent', transform: booleanAttribute });
}

/**
 * Responsive navigation list for page items.
 *
 * The navigation landmark is labelled by the visible tagline. Activating an item
 * updates the two-way `activeItem` model, and the active item is marked with
 * `aria-current="location"`. Localize the tagline with `provideTableOfContentsMessages`, `provideDesignSystemMessages`, or the
 * `messages` input.
 */
@Component({
  selector: 'ang-table-of-contents',
  imports: [AnyLink, MatListModule, TableOfContentsCurrent, TrackClick],
  templateUrl: './table-of-contents.html',
  styleUrl: './table-of-contents.scss',
  providers: [provideEventScope('table-of-contents')],
  host: { class: 'ang-table-of-contents' },
})
export class TableOfContents {
  /** Page items displayed in the navigation list. */
  readonly items = input.required<TableOfContentsItem[]>();

  /**
   * Item currently highlighted in the navigation list.
   * Updated when the user activates an item, and matched by `anchor`.
   */
  readonly activeItem = model<TableOfContentsItem | undefined>(undefined);

  /** Text of this table of contents. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<TableOfContentsMessages>>({});

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(TABLE_OF_CONTENTS_MESSAGES, {
    overrides: this.messages,
  });

  /** Id of the tagline element that labels the navigation landmark. */
  protected readonly taglineId = inject(IdGenerator).getId('ang-table-of-contents--tagline');

  /**
   * Checks whether an item is the active item
   * @param item Item to check
   * @returns True when the item has the same anchor as the active item
   */
  protected isActive(item: TableOfContentsItem): boolean {
    return this.activeItem()?.anchor === item.anchor;
  }
}
