import { Component, computed, input, model, ViewEncapsulation } from '@angular/core';
import type { SearchSuggestion } from '@atlasng/cdk/search';
import { injectMessages } from '@atlasng/core';
import { ResultsIndicator, type ResultsIndicatorMessages } from '@atlasng/design-system/indicators/results-indicator';
import { SearchField } from '@atlasng/design-system/search-field';
import {
  KG_EXPLORER_TABLE_VIEW_MESSAGES,
  type KgExplorerTableViewConfig,
  type KgExplorerTableViewMessages,
} from '../table-view/config';

/**
 * Toolbar above the knowledge graph explorer table: an `ang-search-field`
 * with optional autocomplete suggestions and a "Viewing X of Y" results counter.
 *
 * It only displays state; the parent filters the rows and computes the suggestions. The counter text comes from the
 * `resultsCounter` table view message.
 */
@Component({
  selector: 'ang-kg-explorer-table-toolbar',
  imports: [ResultsIndicator, SearchField],
  templateUrl: './table-toolbar.html',
  styleUrl: './table-toolbar.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-kg-explorer-table-toolbar',
  },
})
export class KgExplorerTableToolbar {
  /** Current search term. */
  readonly search = model('');

  /** Autocomplete suggestions for the current search term; suggestions with ranges are highlighted. */
  readonly suggestions = input<readonly (string | SearchSuggestion)[]>([]);

  /** Number of results currently shown. */
  readonly count = input(0);

  /** Total number of results before searching. */
  readonly total = input(0);

  /**
   * Table view configuration; `disableSearch` and `disableResultsCounter` hide the parts of the toolbar,
   * `searchLabel` labels the search field, and the deprecated `resultsCounterPrefix` replaces the counter message.
   */
  readonly config = input<
    Pick<KgExplorerTableViewConfig, 'disableSearch' | 'searchLabel' | 'disableResultsCounter' | 'resultsCounterPrefix'>
  >({});

  /** Text of the table view this toolbar belongs to. Takes precedence over provided messages. */
  readonly messages = input<Partial<KgExplorerTableViewMessages>>({});

  /** Resolved text. The deprecated `resultsCounterPrefix` option takes precedence over all messages while set. */
  protected readonly resolvedMessages = injectMessages(KG_EXPLORER_TABLE_VIEW_MESSAGES, {
    overrides: () => ({ ...this.messages(), ...this.#prefixMessages() }),
    params: { resultsCounter: () => ({ value: this.count(), total: this.total() }) },
  });

  /** Messages of the results indicator, which shows the resolved counter text. */
  protected readonly counterMessages = computed((): Partial<ResultsIndicatorMessages> => {
    const counter = this.resolvedMessages().resultsCounter;
    return { summary: () => counter };
  });

  /** Messages built from the deprecated `resultsCounterPrefix` option, or none while it is not set. */
  readonly #prefixMessages = computed((): Partial<KgExplorerTableViewMessages> => {
    const prefix = this.config().resultsCounterPrefix;
    return prefix === undefined
      ? {}
      : { resultsCounter: ({ value, total }, { number }) => `${prefix} ${number(value)} of ${number(total)}` };
  });
}
