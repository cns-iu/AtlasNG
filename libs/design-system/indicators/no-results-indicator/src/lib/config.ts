import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the no results indicator. */
export interface NoResultsIndicatorMessages {
  /** Message shown above the action button. Defaults to "No results. Adjust filters or search again.". */
  description: LocalizedText;
  /** Label of the clear button. Defaults to "Clear filters". */
  clearLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the no results indicator's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-no-results-indicator`. */
    noResultsIndicator: NoResultsIndicatorMessages;
  }
}

/** Messages of every no results indicator below the injector. */
export const NO_RESULTS_INDICATOR_MESSAGES = createMessageToken({
  name: 'NO_RESULTS_INDICATOR_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'noResultsIndicator',
  defaults: { description: 'No results. Adjust filters or search again.', clearLabel: 'Clear filters' },
});

/**
 * Provides the messages of every no results indicator below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideNoResultsIndicatorMessages({ description: 'Aucun résultat.', clearLabel: 'Effacer les filtres' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideNoResultsIndicatorMessages(
  messages: MessageSource<Partial<NoResultsIndicatorMessages>>,
): Provider {
  return NO_RESULTS_INDICATOR_MESSAGES.provide(messages);
}
