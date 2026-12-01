import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Announce } from '@atlasng/cdk/a11y';
import { injectMessages } from '@atlasng/core';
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
  template: `<span [angAnnounce]="fullText()" [angAnnounceDisabled]="disableAnnouncements()">{{ fullText() }}</span>`,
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
  readonly messages = input<Partial<ResultsIndicatorMessages>>({});

  /**
   * Word or separator symbol between value and total. While set, the text is "[value] [separator] [total]" and the
   * `summary` message is ignored.
   *
   * @deprecated Use the `text` message, which can place the values anywhere in the text.
   */
  readonly separator = input<string>();

  /**
   * Optional text shown before the message.
   *
   * @deprecated Use the `text` message, which can place the values anywhere in the text.
   */
  readonly prefix = input('');

  /**
   * Optional text shown after the message.
   *
   * @deprecated Use the `text` message, which can place the values anywhere in the text.
   */
  readonly suffix = input('');

  /** Stops announcing changes to screen readers, for consumers that announce them another way. */
  readonly disableAnnouncements = input(false, { transform: booleanAttribute });

  /** Resolved text. The deprecated `separator` input takes precedence over all messages while set. */
  protected readonly resolvedMessages = injectMessages(RESULTS_INDICATOR_MESSAGES, {
    overrides: () => ({ ...this.messages(), ...this.#separatorMessages() }),
    params: { summary: () => ({ value: this.value(), total: this.total() }) },
  });

  /** Displayed text, including the deprecated prefix and suffix. */
  protected readonly fullText = computed(() =>
    [this.prefix(), this.resolvedMessages().summary, this.suffix()].join(' ').trim(),
  );

  /** Messages built from the deprecated `separator` input, or none while it is not set. */
  readonly #separatorMessages = computed((): Partial<ResultsIndicatorMessages> => {
    const separator = this.separator();
    return separator === undefined
      ? {}
      : { summary: ({ value, total }, { number }) => `${number(value)} ${separator} ${number(total)}` };
  });
}
