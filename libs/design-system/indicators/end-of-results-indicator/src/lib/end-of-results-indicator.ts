import { Component, input } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { injectMessages, type PartialMessages } from '@atlasng/core';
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
  /** Number of results */
  readonly count = input.required<number>();

  /** Text of this indicator. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<EndOfResultsIndicatorMessages>>({});

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(END_OF_RESULTS_INDICATOR_MESSAGES, {
    overrides: this.messages,
    params: { resultsCount: () => ({ count: this.count() }) },
  });
}
