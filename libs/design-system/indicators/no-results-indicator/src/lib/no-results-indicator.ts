import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { injectMessages } from '@atlasng/core';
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
  /**
   * Message shown above the action button. Takes precedence over the `description` message while set.
   *
   * @deprecated Use the `messages` input or `provideNoResultsIndicatorMessages`.
   */
  readonly description = input<string>();

  /**
   * Button label used for the clear action. Takes precedence over the `clearLabel` message while set.
   *
   * @deprecated Use the `messages` input or `provideNoResultsIndicatorMessages`.
   */
  readonly label = input<string>();

  /** Text of this indicator. Takes precedence over provided messages. */
  readonly messages = input<Partial<NoResultsIndicatorMessages>>({});

  /** Emitted when the action button is clicked. */
  readonly clearClick = output<void>();

  /** Resolved text. The deprecated `description` and `label` inputs take precedence over all messages while set. */
  protected readonly resolvedMessages = injectMessages(NO_RESULTS_INDICATOR_MESSAGES, {
    overrides: () => ({
      ...this.messages(),
      description: this.description() ?? this.messages().description,
      clearLabel: this.label() ?? this.messages().clearLabel,
    }),
  });
}
