import { Component, computed, inject, input } from '@angular/core';
import { IdGenerator } from '@atlasng/common';
import { MatIconModule } from '@angular/material/icon';
import { VisuallyHidden } from '@atlasng/cdk/a11y';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { NOTICE_MESSAGES, type NoticeMessages } from './config';

/** Visual and semantic tone of a notice. */
export type NoticeVariant = 'info' | 'success' | 'warning' | 'critical' | 'unavailable';

/** Icon shown for a notice variant and the message that names it for screen readers. */
interface NoticeVariantConfig {
  /** Material icon name. */
  readonly icon: string;
  /** Message with the visually hidden text that announces the variant to screen readers. */
  readonly label: keyof NoticeMessages;
}

/** Icon and screen-reader label message for each notice variant. */
const VARIANT_CONFIGS: Record<NoticeVariant, NoticeVariantConfig> = {
  info: { icon: 'info', label: 'infoLabel' },
  success: { icon: 'check_circle', label: 'successLabel' },
  warning: { icon: 'warning', label: 'warningLabel' },
  critical: { icon: 'dangerous', label: 'criticalLabel' },
  unavailable: { icon: 'warning', label: 'unavailableLabel' },
};

/**
 * Static message box that highlights information within page content.
 *
 * Each variant pairs a color treatment with a decorative icon, and a visually hidden
 * variant name (for example "Warning:") precedes the tagline or body so screen readers
 * convey the tone without relying on color. The host has the ARIA `note` role and is labelled
 * by the tagline when one is set. The notice
 * does not announce itself, so it suits content that is present when the page loads rather
 * than feedback to an action. Localize the variant names with `provideNoticeMessages`,
 * `provideDesignSystemMessages`, or the `messages` input.
 */
@Component({
  selector: 'ang-notice',
  imports: [MatIconModule, VisuallyHidden],
  templateUrl: './notice.html',
  styleUrl: './notice.scss',
  host: {
    class: 'ang-notice',
    role: 'note',
    '[class]': '"ang-notice--variant-" + variant()',
    '[attr.aria-labelledby]': 'tagline() ? taglineId : null',
  },
})
export class Notice {
  /** Tone of the notice, which sets its colors, icon, and screen-reader label. */
  readonly variant = input<NoticeVariant>('info');

  /** Optional title shown above the body. */
  readonly tagline = input<string>();

  /** Text of this notice. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<NoticeMessages>>({});

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(NOTICE_MESSAGES, { overrides: this.messages });

  /** Id of the tagline, referenced by the host's `aria-labelledby`. */
  protected readonly taglineId = inject(IdGenerator).getId('ang-notice--tagline');

  /** Icon and screen-reader label for the current variant. */
  protected readonly config = computed(() => {
    const { icon, label } = VARIANT_CONFIGS[this.variant()];
    const messages = this.resolvedMessages();
    return { icon, label: messages[label] + messages.labelSeparator };
  });
}
