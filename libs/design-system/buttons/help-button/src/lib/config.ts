import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the help button. */
export interface HelpButtonMessages {
  /** Tooltip of the button. Defaults to "Help & documentation". */
  tooltip: LocalizedText;
  /** Accessible label of the button when it opens a menu. Defaults to "Open help menu". */
  menuLabel: LocalizedText;
  /** Accessible label of the button when it opens a link. Defaults to "Open help page in a new tab". */
  linkLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the help button's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-help-button`. */
    helpButton: HelpButtonMessages;
  }
}

/** Messages of every help button below the injector. */
export const HELP_BUTTON_MESSAGES = createMessageToken({
  name: 'HELP_BUTTON_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'helpButton',
  defaults: {
    tooltip: 'Help & documentation',
    menuLabel: 'Open help menu',
    linkLabel: 'Open help page in a new tab',
  },
});

/**
 * Provides the messages of every help button below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideHelpButtonMessages({ tooltip: 'Aide', menuLabel: "Ouvrir le menu d'aide" });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideHelpButtonMessages(messages: MessageSource<Partial<HelpButtonMessages>>): Provider {
  return HELP_BUTTON_MESSAGES.provide(messages);
}
