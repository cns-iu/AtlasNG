import { booleanAttribute, Component, input, output, viewChild, ViewEncapsulation } from '@angular/core';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuContent, MatMenuItem } from '@angular/material/menu';
import { injectCollator, injectSortedGroups } from '@atlasng/cdk';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import type { VersionControlFileFormat, VersionControlFormatsSort } from '@atlasng/design-system/version-control';

/**
 * Menu of the file formats of one row, grouped with dividers and sorted within each group. Open it with
 * `matMenuTriggerFor` bound to its exported {@link KgExplorerDownloadMenu.menu}.
 */
@Component({
  selector: 'ang-kg-explorer-download-menu',
  imports: [MatDivider, MatIcon, MatMenu, MatMenuContent, MatMenuItem, ScrollArea],
  templateUrl: './download-menu.html',
  styleUrl: './download-menu.scss',
  encapsulation: ViewEncapsulation.None,
  exportAs: 'angKgExplorerDownloadMenu',
})
export class KgExplorerDownloadMenu<TFormat extends VersionControlFileFormat = VersionControlFileFormat> {
  /** Non-empty format groups, shown in their given order with a divider between them. */
  readonly groups = input.required<readonly (readonly TFormat[])[]>();

  /** Order of the formats within their group. Sorts them by label when unset; `null` keeps the given order. */
  readonly sort = input<VersionControlFormatsSort<TFormat>>();

  /** Hides the supporting text of the formats. Defaults to `false`. */
  readonly disableDescriptions = input(false, { transform: booleanAttribute });

  /** Emits the file format the user picked. */
  readonly download = output<TFormat>();

  /** Menu to open with `matMenuTriggerFor`. */
  readonly menu = viewChild.required(MatMenu);

  /** Collator that compares the formats by property. */
  readonly #collator = injectCollator();

  /** Format groups, each sorted by the current sort. */
  protected readonly sortedGroups = injectSortedGroups({
    groups: this.groups,
    compare: (a, b) => this.#compare(a, b),
    disabled: () => this.sort() === null,
  });

  /**
   * Compares two formats with the current sort: a compare function is used as is, and a property name,
   * `'label'` when the sort is unset, compares that property with the application collator.
   *
   * @param a First format.
   * @param b Second format.
   * @returns Negative when `a` comes first, positive when `b` comes first, and `0` when they are equal.
   */
  #compare(a: TFormat, b: TFormat): number {
    const sort = this.sort();
    if (typeof sort === 'function') {
      return sort(a, b);
    } else if (sort === null) {
      return 0;
    }

    const key = (sort ?? 'label') as keyof TFormat;
    return this.#collator.compare(String(a[key] ?? ''), String(b[key] ?? ''));
  }
}
