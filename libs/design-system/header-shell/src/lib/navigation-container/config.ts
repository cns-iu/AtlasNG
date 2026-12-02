import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the navigation container. */
export interface NavigationContainerMessages {
  /** Accessible name of the left navigation drawer. Defaults to "Local navigation". */
  leftMenuLabel: LocalizedText;
  /** Accessible name of the right navigation drawer. Defaults to "Apps". */
  rightMenuLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the navigation container's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-navigation-container`. */
    navigationContainer: NavigationContainerMessages;
  }
}

/** Messages of every navigation container below the injector. */
export const NAVIGATION_CONTAINER_MESSAGES = createMessageToken({
  name: 'NAVIGATION_CONTAINER_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'navigationContainer',
  defaults: { leftMenuLabel: 'Local navigation', rightMenuLabel: 'Apps' },
});

/**
 * Provides the messages of every navigation container below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideNavigationContainerMessages({ leftMenuLabel: 'Navigation locale', rightMenuLabel: 'Applications' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideNavigationContainerMessages(
  messages: MessageSource<Partial<NavigationContainerMessages>>,
): Provider {
  return NAVIGATION_CONTAINER_MESSAGES.provide(messages);
}
