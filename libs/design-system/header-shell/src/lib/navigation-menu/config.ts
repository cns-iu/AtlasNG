import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the navigation menu. */
export interface NavigationMenuMessages {
  /** Accessible name of the social media link group. Defaults to "Social media links". */
  socialsLabel: LocalizedText;
  /** Label of the email button shown when an `email` is set. Defaults to "Email". */
  emailLabel: LocalizedText;
  /**
   * Hint announcing that external links open in a new tab. Empty by default, which uses the `angNewTabHint` hint from
   * `@atlasng/cdk/a11y`.
   *
   * @deprecated Localize the hint with `provideNewTabHintMessages` or `provideCdkMessages` from `@atlasng/cdk`.
   */
  newTabHint: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the navigation menu's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-navigation-menu`. */
    navigationMenu: NavigationMenuMessages;
  }
}

/** Messages of every navigation menu below the injector. */
export const NAVIGATION_MENU_MESSAGES = createMessageToken({
  name: 'NAVIGATION_MENU_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'navigationMenu',
  defaults: { socialsLabel: 'Social media links', emailLabel: 'Email', newTabHint: '' },
});

/**
 * Provides the messages of every navigation menu below the injector. They take precedence over `provideDesignSystemMessages`,
 * and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideNavigationMenuMessages({ socialsLabel: 'Réseaux sociaux', emailLabel: 'E-mail' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideNavigationMenuMessages(messages: MessageSource<Partial<NavigationMenuMessages>>): Provider {
  return NAVIGATION_MENU_MESSAGES.provide(messages);
}
