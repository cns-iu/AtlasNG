import { Component, computed, input, model, output, viewChild, ViewEncapsulation } from '@angular/core';
import { injectSearch } from '@atlasng/cdk/search';
import { injectMessages } from '@atlasng/core';
import { EndOfResultsIndicator } from '@atlasng/design-system/indicators/end-of-results-indicator';
import {
  NoResultsIndicator,
  type NoResultsIndicatorMessages,
} from '@atlasng/design-system/indicators/no-results-indicator';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import { Table, type Row, type SortPropDir, type TableColumn } from '@atlasng/design-system/table';
import {
  KG_EXPLORER_TABLE_VIEW_MESSAGES,
  type KgExplorerTableViewConfig,
  type KgExplorerTableViewMessages,
} from '../table-view/config';
import { KgExplorerTableToolbar } from '../table-toolbar/table-toolbar';

/**
 * Searchable, sortable results table of the knowledge graph explorer with a
 * search bar, results counter, and end-of-results indicator. It fills its
 * container's height; the table, indicator, and table end content scroll
 * below the search bar.
 *
 * Rows are searched with the injected `SearchEngine` and `SEARCH_CONFIG`, so
 * consumers can swap the engine or change the suggestion limit with `provideSearch`.
 * Matching rows keep the order of `rows`. `rowFilter` is applied by the search, so
 * changing it does not rebuild the search index and suggestions only come from
 * rows that pass it.
 *
 * Projected content, such as a footer, is rendered at the end of the table.
 */
@Component({
  selector: 'ang-kg-explorer-table-panel',
  imports: [EndOfResultsIndicator, KgExplorerTableToolbar, NoResultsIndicator, ScrollArea, Table],
  templateUrl: './table-panel.html',
  styleUrl: './table-panel.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-kg-explorer-table-panel',
  },
})
export class KgExplorerTablePanel<TRow extends Row = Row> {
  /** All rows available to the table before searching. */
  readonly rows = input.required<TRow[]>();

  /** Column definitions displayed by the table. Reuse the array between changes. */
  readonly columns = input.required<TableColumn<TRow>[]>();

  /** Current search term. */
  readonly search = model('');

  /** Currently applied column sorts. */
  readonly sorts = model<SortPropDir[]>([]);

  /** Resolved table view configuration: search fields, suggestions, and which parts are shown; the download sort is not used. */
  readonly config = input.required<Omit<KgExplorerTableViewConfig<TRow>, 'downloadFormatsSort'>>();

  /** Decides which rows can be shown, for example from filter selections. Reuse the function while it is unchanged. */
  readonly rowFilter = input<(row: TRow) => boolean>();

  /** Text of the table view this panel belongs to. Takes precedence over provided messages. */
  readonly messages = input<Partial<KgExplorerTableViewMessages>>({});

  /** Emits when the user clears the results from the no-results indicator. */
  readonly clearClick = output<void>();

  /** Resolved text, with the `tableLabel` option taking precedence over the `tableLabel` message. */
  protected readonly resolvedMessages = injectMessages(KG_EXPLORER_TABLE_VIEW_MESSAGES, {
    overrides: [this.messages, () => ({ tableLabel: this.config().tableLabel })],
    include: ['tableLabel'],
  });

  /** Text of the no-results indicator from the `noResultsDescription` and `noResultsClearLabel` options. */
  protected readonly noResultsMessages = computed((): Partial<NoResultsIndicatorMessages> => {
    const { noResultsDescription, noResultsClearLabel } = this.config();
    return {
      ...(noResultsDescription !== undefined && { description: noResultsDescription }),
      ...(noResultsClearLabel !== undefined && { clearLabel: noResultsClearLabel }),
    };
  });

  /** Search over the rows, in their original order. */
  readonly #search = injectSearch<TRow>({
    items: this.rows,
    term: this.search,
    fields: () => this.config().searchFields,
    filter: this.rowFilter,
    suggestionField: () => {
      const { searchSuggestionField, disableSearchSuggestions } = this.config();
      return disableSearchSuggestions ? undefined : searchSuggestionField;
    },
    order: 'source',
  });

  /** Rows matching the current search term and row filter; empty if an asynchronous engine fails. */
  protected readonly results = computed(() => [...this.#search.items()]);

  /** Autocomplete suggestions for the current search term; empty if an asynchronous engine fails. */
  protected readonly suggestions = computed(() => {
    const { suggestions } = this.#search;
    return suggestions.hasValue() ? suggestions.value() : [];
  });

  /** Toolbar above the table; unset when both the search and the results counter are disabled. */
  private readonly toolbar = viewChild(KgExplorerTableToolbar);

  /**
   * Clears the search term, notifies listeners, and moves focus to the search field, since the clear button is
   * removed with the no-results indicator.
   */
  protected clear(): void {
    this.search.set('');
    this.clearClick.emit();
    this.toolbar()?.focusSearch();
  }
}
