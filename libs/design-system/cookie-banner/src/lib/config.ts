import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the cookie banner's default content. Projected content replaces it. */
export interface CookieBannerMessages {
  /** Default title. Defaults to "Manage your privacy preferences". */
  title: LocalizedText;
  /** Default description. Defaults to "Cookies and similar technologies are used to play videos and to improve this website.". */
  description: LocalizedText;
  /** Label of the default allow all button. Defaults to "Allow all". */
  allowAllLabel: LocalizedText;
  /** Label of the default allow necessary only button. Defaults to "Allow necessary only". */
  allowNecessaryLabel: LocalizedText;
  /** Label of the default customize button. Defaults to "Customize". */
  customizeLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the cookie banner's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-cookie-banner`. */
    cookieBanner: CookieBannerMessages;
  }
}

/** Messages of every cookie banner below the injector. */
export const COOKIE_BANNER_MESSAGES = createMessageToken({
  name: 'COOKIE_BANNER_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'cookieBanner',
  defaults: {
    title: 'Manage your privacy preferences',
    description: 'Cookies and similar technologies are used to play videos and to improve this website.',
    allowAllLabel: 'Allow all',
    allowNecessaryLabel: 'Allow necessary only',
    customizeLabel: 'Customize',
  },
});

/**
 * Provides the messages of every cookie banner below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideCookieBannerMessages({ title: 'Gérer vos préférences', allowAllLabel: 'Tout accepter' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideCookieBannerMessages(messages: MessageSource<Partial<CookieBannerMessages>>): Provider {
  return COOKIE_BANNER_MESSAGES.provide(messages);
}
