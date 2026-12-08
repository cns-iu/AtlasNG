import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the snackbar. */
export interface SnackbarMessages {
  /** Accessible name of the close button when the `closeLabel` option is not set. Defaults to "Close snack bar". */
  closeLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the snackbar's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-snackbar`. */
    snackbar: SnackbarMessages;
  }
}

/** Messages of every snackbar opened from an injector below the provider. */
export const SNACKBAR_MESSAGES = createMessageToken({
  name: 'SNACKBAR_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'snackbar',
  defaults: { closeLabel: 'Close snack bar' },
});

/**
 * Provides the messages of every snackbar opened from an injector below the provider, such as the application
 * injector. They take precedence over `provideDesignSystemMessages`, and nested providers are merged over their
 * parent's. The `closeLabel` option of `createSnackbarConfig` takes precedence for one snackbar.
 *
 * @example
 * ```ts
 * provideSnackbarMessages({ closeLabel: 'Fermer la notification' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideSnackbarMessages(messages: MessageSource<Partial<SnackbarMessages>>): Provider {
  return SNACKBAR_MESSAGES.provide(messages);
}
