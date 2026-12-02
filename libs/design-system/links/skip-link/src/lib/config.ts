import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the skip link. */
export interface SkipLinkMessages {
  /** Label for the link. Defaults to "Skip to main content". */
  label: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the skip link's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-skip-link`. */
    skipLink: SkipLinkMessages;
  }
}

/** Messages of every skip link below the injector. */
export const SKIP_LINK_MESSAGES = createMessageToken({
  name: 'SKIP_LINK_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'skipLink',
  defaults: { label: 'Skip to main content' },
});

/**
 * Provides the messages of every skip link below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideSkipLinkMessages({ label: 'Aller au contenu principal' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideSkipLinkMessages(messages: MessageSource<Partial<SkipLinkMessages>>): Provider {
  return SKIP_LINK_MESSAGES.provide(messages);
}
