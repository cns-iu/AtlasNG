import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the header shell. */
export interface HeaderShellMessages {
  /** Accessible name of the logo link. Defaults to "Go to homepage". */
  logoLabel: LocalizedText;
  /** Tooltip of the logo link. Change it when the link does not lead to the homepage. Defaults to "Homepage". */
  logoTooltip: LocalizedText;
  /** Alternative text of the logo image. Defaults to "App Logo". */
  logoAlt: LocalizedText;
  /** Accessible name of the local navigation button. Defaults to "Local navigation". */
  localNavigationLabel: LocalizedText;
  /** Tooltip of the local navigation button while collapsed. Defaults to "Expand local navigation". */
  expandLocalNavigationTooltip: LocalizedText;
  /** Tooltip of the local navigation button while expanded. Defaults to "Collapse local navigation". */
  collapseLocalNavigationTooltip: LocalizedText;
  /** Accessible name of the apps button. Defaults to "App switcher". */
  appsMenuLabel: LocalizedText;
  /** Tooltip of the apps button. Defaults to "Apps". */
  appsMenuTooltip: LocalizedText;
  /** Accessible name of the primary navigation landmark. Defaults to "Primary navigation". */
  navigationLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the header shell's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-header-shell`. */
    headerShell: HeaderShellMessages;
  }
}

/** Messages of every header shell below the injector. */
export const HEADER_SHELL_MESSAGES = createMessageToken({
  name: 'HEADER_SHELL_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'headerShell',
  defaults: {
    logoLabel: 'Go to homepage',
    logoTooltip: 'Homepage',
    logoAlt: 'App Logo',
    localNavigationLabel: 'Local navigation',
    expandLocalNavigationTooltip: 'Expand local navigation',
    collapseLocalNavigationTooltip: 'Collapse local navigation',
    appsMenuLabel: 'App switcher',
    appsMenuTooltip: 'Apps',
    navigationLabel: 'Primary navigation',
  },
});

/**
 * Provides the messages of every header shell below the injector. They take precedence over `provideDesignSystemMessages`,
 * and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideHeaderShellMessages({ logoLabel: "Aller à l'accueil", appsMenuLabel: "Sélecteur d'applications" });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideHeaderShellMessages(messages: MessageSource<Partial<HeaderShellMessages>>): Provider {
  return HEADER_SHELL_MESSAGES.provide(messages);
}
