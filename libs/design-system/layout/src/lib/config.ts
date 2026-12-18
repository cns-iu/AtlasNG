import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the app layout. */
export interface AppLayoutMessages {
  /** Accessible name of the drawer when the shown panel has no `label`. Defaults to "Drawer". */
  drawerLabel: LocalizedText;
}

/** User-facing text of the page layout. */
export interface PageLayoutMessages {
  /** Accessible name of the side panel's `complementary` landmark. Defaults to "Side panel". */
  sidePanelLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the layouts' messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-app-layout`. */
    appLayout: AppLayoutMessages;
    /** Messages of `ang-page-layout`. */
    pageLayout: PageLayoutMessages;
  }
}

/** Messages of every app layout below the injector. */
export const APP_LAYOUT_MESSAGES = createMessageToken({
  name: 'APP_LAYOUT_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'appLayout',
  defaults: {
    drawerLabel: 'Drawer',
  },
});

/** Messages of every page layout below the injector. */
export const PAGE_LAYOUT_MESSAGES = createMessageToken({
  name: 'PAGE_LAYOUT_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'pageLayout',
  defaults: {
    sidePanelLabel: 'Side panel',
  },
});

/**
 * Provides the messages of every app layout below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideAppLayoutMessages({ drawerLabel: 'Tiroir' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideAppLayoutMessages(messages: MessageSource<Partial<AppLayoutMessages>>): Provider {
  return APP_LAYOUT_MESSAGES.provide(messages);
}

/**
 * Provides the messages of every page layout below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * providePageLayoutMessages({ sidePanelLabel: 'Panneau latéral' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function providePageLayoutMessages(messages: MessageSource<Partial<PageLayoutMessages>>): Provider {
  return PAGE_LAYOUT_MESSAGES.provide(messages);
}
