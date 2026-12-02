import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the last modified date. */
export interface LastModifiedMessages {
  /** Text placed before the date. Defaults to "Last updated on". */
  label: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the last modified date's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-last-modified`. */
    lastModified: LastModifiedMessages;
  }
}

/** Messages of every last modified date below the injector. */
export const LAST_MODIFIED_MESSAGES = createMessageToken({
  name: 'LAST_MODIFIED_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'lastModified',
  defaults: { label: 'Last updated on' },
});

/**
 * Provides the messages of every last modified date below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideLastModifiedMessages({ label: 'Mis à jour le' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideLastModifiedMessages(messages: MessageSource<Partial<LastModifiedMessages>>): Provider {
  return LAST_MODIFIED_MESSAGES.provide(messages);
}
