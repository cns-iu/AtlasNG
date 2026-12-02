import type { Provider } from '@angular/core';
import type { BreakpointExpression } from '@atlasng/cdk';
import type { SearchFieldDefinition, SearchFieldSpec } from '@atlasng/cdk/search';
import {
  createConfigurationToken,
  createMessageToken,
  type,
  type LocalizedMessage,
  type LocalizedText,
  type MessageSource,
} from '@atlasng/core';
import type { BreadcrumbItem } from '@atlasng/design-system/buttons/breadcrumbs';
import type { Row } from '@atlasng/design-system/table';
import type { VersionControlFileFormat } from '@atlasng/design-system/version-control';
import type { KgExplorerDownloadFormats } from '../download-cell/download-cell';
import { KG_EXPLORER_MESSAGES } from '../i18n';
import type { KgExplorerViewOption, KgExplorerViewSetting } from '../models';

/** Content and labels of the filter drawer of the knowledge graph explorer table view. */
export interface KgExplorerFilterDrawerConfig {
  /** Breadcrumb trail shown at the top of the filter drawer. Hidden when empty. */
  breadcrumbs?: BreadcrumbItem[];
  /** Heading shown at the top of the filter drawer, below the breadcrumbs. */
  filtersHeading?: string;
  /** Supporting text shown below the filter drawer heading. */
  filtersDescription?: string;
  /**
   * Options of the view button toggle in the "Customize view" section of the filter drawer. The section is shown
   * only when this or {@link viewSettings} has entries.
   */
  viewToggleOptions?: KgExplorerViewOption[];
  /** Selects shown in the "Customize view" section, such as "View as", "Sort by" or "Group by". */
  viewSettings?: KgExplorerViewSetting[];
  /**
   * Heading of the filters section of the filter drawer. Takes precedence over the `filtersLabel` message while set.
   *
   * @deprecated Use the `messages` input or `provideKgExplorerTableViewMessages`.
   */
  filtersLabel?: string;
  /**
   * Label of the button that clears every filter selection. Takes precedence over the `clearFiltersLabel` message
   * while set.
   *
   * @deprecated Use the `messages` input or `provideKgExplorerTableViewMessages`.
   */
  clearFiltersLabel?: string;
  /**
   * Heading of the view customization section of the filter drawer. Takes precedence over the `customizeViewLabel`
   * message while set.
   *
   * @deprecated Use the `messages` input or `provideKgExplorerTableViewMessages`.
   */
  customizeViewLabel?: string;
  /**
   * Label of the button that resets the view customizations. Takes precedence over the `resetViewLabel` message while
   * set.
   *
   * @deprecated Use the `messages` input or `provideKgExplorerTableViewMessages`.
   */
  resetViewLabel?: string;
  /**
   * Accessible name of the view options button toggle group. Takes precedence over the `viewOptionsLabel` message
   * while set.
   *
   * @deprecated Use the `messages` input or `provideKgExplorerTableViewMessages`.
   */
  viewOptionsLabel?: string;
}

/**
 * Setup of the knowledge graph explorer table view. Every option is optional;
 * omitted options fall back to {@link KG_EXPLORER_TABLE_VIEW_CONFIG} and then
 * to the built-in defaults.
 */
export interface KgExplorerTableViewConfig<
  TRow extends Row = Row,
  TFormat extends VersionControlFileFormat = VersionControlFileFormat,
> {
  /**
   * Page heading, rendered as a visually hidden h1 at the top of the table panel, so it names the page for screen
   * readers and search engines without changing the visual design. No heading is rendered when unset.
   */
  pageHeading?: string;
  /** Fields to search. Defaults to every string, number, and array of strings or numbers of a row. */
  searchFields?: readonly SearchFieldSpec<TRow>[];
  /** Field whose values are suggested below the search field. Defaults to the row's `title`. */
  searchSuggestionField?: SearchFieldSpec<TRow>;
  /** Disables the autocomplete suggestions of the search field. Defaults to `false`. */
  disableSearchSuggestions?: boolean;
  /** Hides the search field. Defaults to `false`. */
  disableSearch?: boolean;
  /**
   * Label describing what is searched, such as "Search datasets". Defaults to the search field's `label` message
   * ("Search").
   */
  searchLabel?: string;
  /**
   * Accessible name of the results table, such as "Datasets". Takes precedence over the `tableLabel` message
   * ("Results").
   */
  tableLabel?: string;
  /** Hides the "Viewing X of Y" results counter. Defaults to `false`. */
  disableResultsCounter?: boolean;
  /**
   * Text before the numbers of the results counter. While set, the counter text is "[prefix] [count] of [total]" and
   * the `resultsCounter` message is ignored.
   *
   * @deprecated Use the `messages` input or `provideKgExplorerTableViewMessages`, whose `resultsCounter` can place the
   *   numbers anywhere in the text.
   */
  resultsCounterPrefix?: string;
  /** Hides the end-of-results indicator below the table. Defaults to `false`. */
  disableEndOfResults?: boolean;
  /**
   * File formats each row can be downloaded in: the same formats for every
   * row, or a function returning the formats of a row. The download column is
   * only shown when this is set. The design shows a download button in every
   * row or in none, so set this only when every row has at least one format;
   * a row without formats gets an empty cell.
   */
  downloadFormats?: KgExplorerDownloadFormats<TRow, TFormat>;
  /**
   * Accessible name of the download column's header, which is visually empty. Takes precedence over the
   * `downloadColumnLabel` message while set.
   *
   * @deprecated Use the `messages` input or `provideKgExplorerTableViewMessages`.
   */
  downloadColumnLabel?: string;
  /**
   * Names the row of each download button: a row key or a function returning
   * the name, announced as "Download CSV for <name>" or "Choose download format
   * for <name>" by default (see `provideKgExplorerDownloadCellMessages`). Defaults to the row's `title`.
   */
  downloadLabel?: (keyof TRow & string) | ((row: TRow) => string);
  /**
   * Breakpoint expression, as accepted by `watchBreakpoint` from `@atlasng/cdk`,
   * from which the filter menu is docked beside the table instead of opening as
   * a drawer. Defaults to `'large'` (1280px).
   */
  filtersDockBreakpoint?: BreakpointExpression;
  /** Content and labels of the filter drawer. Merged over the provided `filterOptions`. */
  filterOptions?: KgExplorerFilterDrawerConfig;
}

/** Suggests the `title` of each row when it is a string. */
const TITLE_SUGGESTION_FIELD: SearchFieldDefinition<Row> = {
  name: 'title',
  get: (row) => {
    const title: unknown = row['title'];
    return typeof title === 'string' ? title : undefined;
  },
};

/**
 * Configuration token for {@link KgExplorerTableViewConfig}, provided by
 * {@link provideKgExplorerTableView}. A provided configuration is merged over
 * the configuration of its parent injector, and the `config` input of a table
 * view is merged over both.
 */
export const KG_EXPLORER_TABLE_VIEW_CONFIG = createConfigurationToken({
  name: 'KG_EXPLORER_TABLE_VIEW_CONFIG',
  config: type<KgExplorerTableViewConfig>(),
  defaults: () => ({
    searchSuggestionField: TITLE_SUGGESTION_FIELD,
    disableSearchSuggestions: false,
    disableSearch: false,
    disableResultsCounter: false,
    disableEndOfResults: false,
    filtersDockBreakpoint: 'large',
    downloadLabel: 'title',
  }),
  inherit: true,
});

/**
 * Provides defaults for every knowledge graph explorer table view below the
 * injector, for example in the application or route providers.
 *
 * @param config Options to set; omitted options keep the value of the parent injector or the built-in default.
 * @returns A provider for {@link KG_EXPLORER_TABLE_VIEW_CONFIG}.
 */
export function provideKgExplorerTableView(config: KgExplorerTableViewConfig): Provider {
  return KG_EXPLORER_TABLE_VIEW_CONFIG.provide(config);
}

/** Values passed to the {@link KgExplorerTableViewMessages.resultsCounter} message. */
export interface KgExplorerResultsCounterParams {
  /** Number of rows shown. */
  value: number;
  /** Number of rows before searching and filtering. */
  total: number;
}

/**
 * User-facing text of the knowledge graph explorer table view and its filter drawer. Text of the design-system
 * components inside it, such as the search field and the no-results indicator, comes from their own messages.
 */
export interface KgExplorerTableViewMessages {
  /** Accessible name of the results table when the `tableLabel` option is not set. Defaults to "Results". */
  tableLabel: LocalizedText;
  /** Text of the results counter. Defaults to "Viewing [value] of [total]". */
  resultsCounter: LocalizedMessage<KgExplorerResultsCounterParams>;
  /** Accessible name of the download column's header, which is visually empty. Defaults to "Download". */
  downloadColumnLabel: LocalizedText;
  /** Heading of the filters section of the filter drawer. Defaults to "Filters". */
  filtersLabel: LocalizedText;
  /** Label of the button that clears every filter selection. Defaults to "Clear filters". */
  clearFiltersLabel: LocalizedText;
  /** Heading of the view customization section of the filter drawer. Defaults to "Customize view". */
  customizeViewLabel: LocalizedText;
  /** Label of the button that resets the view customizations. Defaults to "Reset". */
  resetViewLabel: LocalizedText;
  /** Accessible name of the view options button toggle group. Defaults to "View". */
  viewOptionsLabel: LocalizedText;
}

declare module '../i18n' {
  /** Adds the table view's messages to the knowledge graph explorer bundle. */
  interface KgExplorerMessages {
    /** Messages of `ang-kg-explorer-table-view`. */
    tableView: KgExplorerTableViewMessages;
  }
}

/** Messages of every knowledge graph explorer table view below the injector. */
export const KG_EXPLORER_TABLE_VIEW_MESSAGES = createMessageToken({
  name: 'KG_EXPLORER_TABLE_VIEW_MESSAGES',
  bundle: KG_EXPLORER_MESSAGES,
  key: 'tableView',
  defaults: {
    tableLabel: 'Results',
    resultsCounter: ({ value, total }, { number }) => `Viewing ${number(value)} of ${number(total)}`,
    downloadColumnLabel: 'Download',
    filtersLabel: 'Filters',
    clearFiltersLabel: 'Clear filters',
    customizeViewLabel: 'Customize view',
    resetViewLabel: 'Reset',
    viewOptionsLabel: 'View',
  },
});

/**
 * Provides the messages of every knowledge graph explorer table view below the injector. They take precedence over
 * `provideKgExplorerMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideKgExplorerTableViewMessages({
 *   resultsCounter: ({ value, total }, { number }) => `${number(value)} sur ${number(total)}`,
 *   filtersLabel: 'Filtres',
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideKgExplorerTableViewMessages(
  messages: MessageSource<Partial<KgExplorerTableViewMessages>>,
): Provider {
  return KG_EXPLORER_TABLE_VIEW_MESSAGES.provide(messages);
}
