import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedMessage, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** Values passed to the {@link EndOfResultsIndicatorMessages.resultsCount} message. */
export interface EndOfResultsIndicatorParams {
  /** Number of results. */
  count: number;
}

/** User-facing text of the end of results indicator. */
export interface EndOfResultsIndicatorMessages {
  /** Results count. Defaults to "Results: [count]". */
  resultsCount: LocalizedMessage<EndOfResultsIndicatorParams>;
  /** Closing message below the results count. Defaults to "End of results". */
  description: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the end of results indicator's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-end-of-results-indicator`. */
    endOfResultsIndicator: EndOfResultsIndicatorMessages;
  }
}

/** Messages of every end of results indicator below the injector. */
export const END_OF_RESULTS_INDICATOR_MESSAGES = createMessageToken({
  name: 'END_OF_RESULTS_INDICATOR_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'endOfResultsIndicator',
  defaults: {
    resultsCount: ({ count }, { number }) => `Results: ${number(count)}`,
    description: 'End of results',
  },
});

/**
 * Provides the messages of every end of results indicator below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideEndOfResultsIndicatorMessages({
 *   resultsCount: ({ count }, { number, plural }) => `${number(count)} ${plural(count, { one: 'résultat', other: 'résultats' })}`,
 *   description: 'Fin des résultats',
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideEndOfResultsIndicatorMessages(
  messages: MessageSource<Partial<EndOfResultsIndicatorMessages>>,
): Provider {
  return END_OF_RESULTS_INDICATOR_MESSAGES.provide(messages);
}
