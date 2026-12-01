import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedMessage, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** Values passed to the {@link ResultsIndicatorMessages.summary} message. */
export interface ResultsIndicatorParams {
  /** Current value. */
  value: number;
  /** Total value. */
  total: number;
}

/** User-facing text of the results indicator. */
export interface ResultsIndicatorMessages {
  /** Text of the indicator. Defaults to "[value] of [total]". */
  summary: LocalizedMessage<ResultsIndicatorParams>;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the results indicator's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-results-indicator`. */
    resultsIndicator: ResultsIndicatorMessages;
  }
}

/** Messages of every results indicator below the injector. */
export const RESULTS_INDICATOR_MESSAGES = createMessageToken({
  name: 'RESULTS_INDICATOR_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'resultsIndicator',
  defaults: { summary: ({ value, total }, { number }) => `${number(value)} of ${number(total)}` },
});

/**
 * Provides the messages of every results indicator below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideResultsIndicatorMessages({
 *   summary: ({ value, total }, { number, plural }) =>
 *     `${number(value)} sur ${number(total)} ${plural(total, { one: 'résultat', other: 'résultats' })}`,
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideResultsIndicatorMessages(messages: MessageSource<Partial<ResultsIndicatorMessages>>): Provider {
  return RESULTS_INDICATOR_MESSAGES.provide(messages);
}
