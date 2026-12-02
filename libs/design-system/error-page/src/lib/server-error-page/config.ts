import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the server error page. */
export interface ServerErrorPageMessages {
  /** Title of the page. Defaults to "Oops! We’re having a moment.". */
  title: LocalizedText;
  /** Description below the title. Defaults to "Try refreshing the page or report the issue if it continues.". */
  description: LocalizedText;
  /** Label of the link to report the issue. Defaults to "Report issue". */
  reportIssueLabel: LocalizedText;
  /** Label of the link to the homepage. Defaults to "Go to homepage". */
  homeLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the server error page's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-server-error-page`. */
    serverErrorPage: ServerErrorPageMessages;
  }
}

/** Messages of every server error page below the injector. */
export const SERVER_ERROR_PAGE_MESSAGES = createMessageToken({
  name: 'SERVER_ERROR_PAGE_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'serverErrorPage',
  defaults: {
    title: 'Oops! We’re having a moment.',
    description: 'Try refreshing the page or report the issue if it continues.',
    reportIssueLabel: 'Report issue',
    homeLabel: 'Go to homepage',
  },
});

/**
 * Provides the messages of every server error page below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideServerErrorPageMessages({ title: 'Oups ! Un problème est survenu.', reportIssueLabel: 'Signaler' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideServerErrorPageMessages(messages: MessageSource<Partial<ServerErrorPageMessages>>): Provider {
  return SERVER_ERROR_PAGE_MESSAGES.provide(messages);
}
