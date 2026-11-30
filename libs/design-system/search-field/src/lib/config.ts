import type { Provider } from '@angular/core';
import { createMessagesToken, type LocalizedText, type MessagesSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the search field. */
export interface SearchFieldMessages {
  /** Label of the search field when the `label` input is not set. Defaults to "Search". */
  label: LocalizedText;
  /** Accessible label of the clear button. Defaults to "Clear search". */
  clearLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the search field's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-search-field`. */
    searchField: SearchFieldMessages;
  }
}

/** Messages of every search field below the injector. */
export const SEARCH_FIELD_MESSAGES = createMessagesToken({
  name: 'SEARCH_FIELD_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'searchField',
  defaults: { label: 'Search', clearLabel: 'Clear search' },
});

/**
 * Provides the messages of every search field below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideSearchFieldMessages({ label: 'Rechercher', clearLabel: 'Effacer la recherche' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideSearchFieldMessages(messages: MessagesSource<Partial<SearchFieldMessages>>): Provider {
  return SEARCH_FIELD_MESSAGES.provide(messages);
}
