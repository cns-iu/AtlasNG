import { booleanAttribute, Component, computed, input, output, viewChild, ViewEncapsulation } from '@angular/core';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuContent, MatMenuItem } from '@angular/material/menu';
import { injectSortedGroups } from '@atlasng/cdk';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import type {
  VersionControlFileFormat,
  VersionControlFormats,
  VersionControlFormatsSort,
} from '@atlasng/design-system/version-control';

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
  /** File formats: one list, or a list of groups shown in their given order with a divider between them. */
  readonly formats = input.required<VersionControlFormats<TFormat>>();

  /** Order of the formats within their group. Sorts them by label when unset; `null` keeps the given order. */
  readonly sort = input<VersionControlFormatsSort<TFormat>>();

  /** Hides the supporting text of the formats. Defaults to `false`. */
  readonly disableDescriptions = input(false, { transform: booleanAttribute });

  /** Emits the file format the user picked. */
  readonly download = output<TFormat>();

  /** Menu to open with `matMenuTriggerFor`. */
  readonly menu = viewChild.required(MatMenu);

  /** Non-empty format groups in their given order; one list of formats is a single group. */
  readonly #groupedFormats = computed(() => {
    const formats = this.formats();
    const groups = (Array.isArray(formats[0]) ? formats : [formats]) as readonly (readonly TFormat[])[];
    return groups.filter((group) => group.length > 0);
  });

  /** Non-empty format groups, each sorted by the current sort. */
  protected readonly formatGroups = injectSortedGroups<TFormat>({
    groups: this.#groupedFormats,
    compare: (a, b) => this.#compare(a, b),
    disabled: () => this.sort() === null,
  });

  /**
   * Compares two formats with the current sort. The sort is read on each comparison, not when the menu is
   * created, so it works with inputs: a compare function is used as is, and a property name, `'label'` when
   * the sort is unset, compares the string values of that property.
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
    const x = String(a[key] ?? '');
    const y = String(b[key] ?? '');
    return x < y ? -1 : x > y ? 1 : 0;
  }
}
