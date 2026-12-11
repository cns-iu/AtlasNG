import { booleanAttribute, Component, input } from '@angular/core';
import { Announce } from '@atlasng/cdk/a11y';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { RESULTS_INDICATOR_MESSAGES, type ResultsIndicatorMessages } from './config';

/**
 * Displays a localized "value of total" style indicator.
 *
 * Example output: "5 of 120". Localize or reword the text with `provideResultsIndicatorMessages`,
 * `provideDesignSystemMessages`, or the `messages` input; numbers are formatted for the active Angular locale.
 *
 * Changes to the text are announced to screen readers with the `angAnnounce` directive once the text stops
 * changing, so typing in a search field queues one announcement instead of one per keystroke. Configure the delay,
 * politeness, and duration with `provideAnnounceConfig` from `@atlasng/cdk/a11y`.
 */
@Component({
  selector: 'ang-results-indicator',
  imports: [Announce],
  template: `<span [angAnnounce]="resolvedMessages().summary" [angAnnounceDisabled]="disableAnnouncements()">{{
    resolvedMessages().summary
  }}</span>`,
  styleUrl: './results-indicator.scss',
  host: {
    class: 'ang-results-indicator',
  },
})
export class ResultsIndicator {
  /** Current value to display (for example, number of visible results). */
  readonly value = input.required<number>();

  /** Maximum or total value to display. */
  readonly total = input.required<number>();

  /** Text of this indicator. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<ResultsIndicatorMessages>>({});

  /** Stops announcing changes to screen readers, for consumers that announce them another way. */
  readonly disableAnnouncements = input(false, { transform: booleanAttribute });

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(RESULTS_INDICATOR_MESSAGES, {
    overrides: this.messages,
    params: { summary: () => ({ value: this.value(), total: this.total() }) },
  });
}
