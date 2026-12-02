import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the not found page. */
export interface NotFoundPageMessages {
  /** Title of the page. Defaults to "This page isn't available". */
  title: LocalizedText;
  /** Description below the title. Defaults to "Check the URL or start fresh from the homepage:". */
  description: LocalizedText;
  /** Label of the link to the homepage. Defaults to "Go to homepage". */
  homeLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the not found page's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-not-found-page`. */
    notFoundPage: NotFoundPageMessages;
  }
}

/** Messages of every not found page below the injector. */
export const NOT_FOUND_PAGE_MESSAGES = createMessageToken({
  name: 'NOT_FOUND_PAGE_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'notFoundPage',
  defaults: {
    title: "This page isn't available",
    description: 'Check the URL or start fresh from the homepage:',
    homeLabel: 'Go to homepage',
  },
});

/**
 * Provides the messages of every not found page below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideNotFoundPageMessages({ title: "Cette page n'est pas disponible", homeLabel: "Aller à l'accueil" });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideNotFoundPageMessages(messages: MessageSource<Partial<NotFoundPageMessages>>): Provider {
  return NOT_FOUND_PAGE_MESSAGES.provide(messages);
}
