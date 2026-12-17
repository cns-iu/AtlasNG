import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { NO_RESULTS_INDICATOR_MESSAGES, type NoResultsIndicatorMessages } from './config';

/**
 * Empty-state indicator shown when a results list has no matches.
 *
 * The component renders a short message and a clear action that
 * consumers can wire to reset search or filter state. Localize the text with `provideNoResultsIndicatorMessages`,
 * `provideDesignSystemMessages`, or the `messages` input.
 */
@Component({
  selector: 'ang-no-results-indicator',
  imports: [MatButtonModule, TrackClick],
  templateUrl: './no-results-indicator.html',
  styleUrl: './no-results-indicator.scss',
  providers: [provideEventScope('no-results-indicator')],
  host: { class: 'ang-no-results-indicator' },
})
export class NoResultsIndicator {
  /** Text of this indicator. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<NoResultsIndicatorMessages>>({});

  /** Emitted when the action button is clicked. */
  readonly clearClick = output<void>();

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(NO_RESULTS_INDICATOR_MESSAGES, {
    overrides: this.messages,
  });
}
