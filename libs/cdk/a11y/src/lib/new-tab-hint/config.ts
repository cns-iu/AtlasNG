import type { Provider } from '@angular/core';
import { CDK_MESSAGES } from '@atlasng/cdk/i18n';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';

/** User-facing text of the new-tab hint. */
export interface NewTabHintMessages {
  /** Description announcing that the link opens in a new tab. Defaults to "Opens in a new tab". */
  hint: LocalizedText;
}

declare module '@atlasng/cdk/i18n' {
  /** Adds the new-tab hint's messages to the cdk bundle. */
  interface CdkMessages {
    /** Messages of `angNewTabHint`. */
    newTabHint: NewTabHintMessages;
  }
}

/** Messages of every new-tab hint below the injector. */
export const NEW_TAB_HINT_MESSAGES = createMessageToken({
  name: 'NEW_TAB_HINT_MESSAGES',
  bundle: CDK_MESSAGES,
  key: 'newTabHint',
  defaults: { hint: 'Opens in a new tab' },
});

/**
 * Provides the messages of every new-tab hint below the injector. They take precedence over `provideCdkMessages`, and
 * nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideNewTabHintMessages({ hint: 'Ouvre un nouvel onglet' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideNewTabHintMessages(messages: MessageSource<Partial<NewTabHintMessages>>): Provider {
  return NEW_TAB_HINT_MESSAGES.provide(messages);
}
