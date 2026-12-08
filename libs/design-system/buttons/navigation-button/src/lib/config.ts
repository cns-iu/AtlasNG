import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the navigation button. */
export interface NavigationButtonMessages {
  /**
   * Hint announcing that the link opens in a new tab. Empty by default, which uses the `angNewTabHint` hint from
   * `@atlasng/cdk/a11y`.
   *
   * @deprecated Localize the hint with `provideNewTabHintMessages` or `provideCdkMessages` from `@atlasng/cdk`.
   */
  newTabHint: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the navigation button's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-navigation-button`. */
    navigationButton: NavigationButtonMessages;
  }
}

/** Messages of every navigation button below the injector. */
export const NAVIGATION_BUTTON_MESSAGES = createMessageToken({
  name: 'NAVIGATION_BUTTON_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'navigationButton',
  defaults: { newTabHint: '' },
});

/**
 * Provides the messages of every navigation button below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideNavigationButtonMessages({ newTabHint: 'Ouvre un nouvel onglet' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideNavigationButtonMessages(messages: MessageSource<Partial<NavigationButtonMessages>>): Provider {
  return NAVIGATION_BUTTON_MESSAGES.provide(messages);
}
