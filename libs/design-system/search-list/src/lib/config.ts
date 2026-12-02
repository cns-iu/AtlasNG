import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedMessage, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** Values passed to the {@link SearchListMessages.noResults} message. */
export interface SearchListNoResultsParams {
  /** Search term without surrounding whitespace. */
  term: string;
}

/** User-facing text of the search list. */
export interface SearchListMessages {
  /** Label of the search field when the `searchLabel` input is not set. Defaults to "Search". */
  searchLabel: LocalizedText;
  /** Accessible name of the option list when the `aria-label` input is not set. Defaults to "Options". */
  listLabel: LocalizedText;
  /** Message shown and announced when the search term matches no options. Defaults to "No options match “[term]”". */
  noResults: LocalizedMessage<SearchListNoResultsParams>;
  /** Label of the button that empties the search field when the term matches no options. Defaults to "Clear search". */
  clearSearchLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the search list's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-search-list`. */
    searchList: SearchListMessages;
  }
}

/** Messages of every search list below the injector. */
export const SEARCH_LIST_MESSAGES = createMessageToken({
  name: 'SEARCH_LIST_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'searchList',
  defaults: {
    searchLabel: 'Search',
    listLabel: 'Options',
    noResults: ({ term }) => `No options match “${term}”`,
    clearSearchLabel: 'Clear search',
  },
});

/**
 * Provides the messages of every search list below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideSearchListMessages({
 *   noResults: ({ term }) => `Aucune option ne correspond à « ${term} »`,
 *   clearSearchLabel: 'Effacer la recherche',
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideSearchListMessages(messages: MessageSource<Partial<SearchListMessages>>): Provider {
  return SEARCH_LIST_MESSAGES.provide(messages);
}
