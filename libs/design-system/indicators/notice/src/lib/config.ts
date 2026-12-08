import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the notice: the visually hidden name of each variant, announced before the content. */
export interface NoticeMessages {
  /** Name of the `info` variant. Defaults to "Info". */
  infoLabel: LocalizedText;
  /** Name of the `success` variant. Defaults to "Success". */
  successLabel: LocalizedText;
  /** Name of the `warning` variant. Defaults to "Warning". */
  warningLabel: LocalizedText;
  /** Name of the `critical` variant. Defaults to "Critical". */
  criticalLabel: LocalizedText;
  /** Name of the `unavailable` variant. Defaults to "Unavailable". */
  unavailableLabel: LocalizedText;
  /** Text after the variant name, before the content. Defaults to ": "; French, for example, uses " : ". */
  labelSeparator: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the notice's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-notice`. */
    notice: NoticeMessages;
  }
}

/** Messages of every notice below the injector. */
export const NOTICE_MESSAGES = createMessageToken({
  name: 'NOTICE_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'notice',
  defaults: {
    infoLabel: 'Info',
    successLabel: 'Success',
    warningLabel: 'Warning',
    criticalLabel: 'Critical',
    unavailableLabel: 'Unavailable',
    labelSeparator: ': ',
  },
});

/**
 * Provides the messages of every notice below the injector. They take precedence over `provideDesignSystemMessages`,
 * and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideNoticeMessages({ warningLabel: 'Avertissement', criticalLabel: 'Critique' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideNoticeMessages(messages: MessageSource<Partial<NoticeMessages>>): Provider {
  return NOTICE_MESSAGES.provide(messages);
}
