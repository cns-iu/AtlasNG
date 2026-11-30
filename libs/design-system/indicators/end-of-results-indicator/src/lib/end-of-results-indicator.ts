import { Component, computed, input } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { injectMessages } from '@atlasng/core';
import { END_OF_RESULTS_INDICATOR_MESSAGES, type EndOfResultsIndicatorMessages } from './config';

/**
 * Marks the end of a list of results with a divider, the formatted results count,
 * and a closing message. Localize the text with `provideEndOfResultsIndicatorMessages`,
 * `provideDesignSystemMessages`, or the `messages` input; the count is formatted for the active Angular locale.
 */
@Component({
  selector: 'ang-end-of-results-indicator',
  imports: [MatDividerModule],
  templateUrl: './end-of-results-indicator.html',
  styleUrl: './end-of-results-indicator.scss',
  host: { class: 'ang-end-of-results-indicator' },
})
export class EndOfResultsIndicator {
  /**
   * Text placed before the results count. While set, the count text is "[prefix] [count]" and the `resultsCount`
   * message is ignored.
   *
   * @deprecated Use the `messages` input or `provideEndOfResultsIndicatorMessages`, whose `resultsCount` can place
   *   the count anywhere in the text.
   */
  readonly prefix = input<string>();

  /**
   * Description placed after the results count in its own text box. Takes precedence over the `description` message
   * while set.
   *
   * @deprecated Use the `messages` input or `provideEndOfResultsIndicatorMessages`.
   */
  readonly description = input<string>();

  /** Number of results */
  readonly count = input.required<number>();

  /** Text of this indicator. Takes precedence over provided messages. */
  readonly messages = input<Partial<EndOfResultsIndicatorMessages>>({});

  /** Resolved text. The deprecated `prefix` and `description` inputs take precedence over all messages while set. */
  protected readonly resolvedMessages = injectMessages(END_OF_RESULTS_INDICATOR_MESSAGES, {
    overrides: () => ({
      ...this.messages(),
      ...this.#prefixMessages(),
      description: this.description() ?? this.messages().description,
    }),
    params: { resultsCount: () => ({ count: this.count() }) },
  });

  /** Messages built from the deprecated `prefix` input, or none while it is not set. */
  readonly #prefixMessages = computed((): Partial<EndOfResultsIndicatorMessages> => {
    const prefix = this.prefix();
    return prefix === undefined ? {} : { resultsCount: ({ count }, { number }) => `${prefix} ${number(count)}` };
  });
}
