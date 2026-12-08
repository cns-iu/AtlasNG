import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the link snippet. */
export interface LinkSnippetMessages {
  /**
   * Hint announcing that the link opens in a new tab. Empty by default, which uses the `angNewTabHint` hint from
   * `@atlasng/cdk/a11y`.
   *
   * @deprecated Localize the hint with `provideNewTabHintMessages` or `provideCdkMessages` from `@atlasng/cdk`.
   */
  newTabHint: LocalizedText;
  /** Label of the copy button. Defaults to "Copy". */
  copyLabel: LocalizedText;
  /** Notification shown after the link is copied. Defaults to "Link copied". */
  copiedNotification: LocalizedText;
  /** Notification shown when the browser refuses the copy. Defaults to "Could not copy link". */
  copyFailedNotification: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the link snippet's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-link-snippet`. */
    linkSnippet: LinkSnippetMessages;
  }
}

/** Messages of every link snippet below the injector. */
export const LINK_SNIPPET_MESSAGES = createMessageToken({
  name: 'LINK_SNIPPET_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'linkSnippet',
  defaults: {
    newTabHint: '',
    copyLabel: 'Copy',
    copiedNotification: 'Link copied',
    copyFailedNotification: 'Could not copy link',
  },
});

/**
 * Provides the messages of every link snippet below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideLinkSnippetMessages({ copyLabel: 'Copier', copiedNotification: 'Lien copié' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideLinkSnippetMessages(messages: MessageSource<Partial<LinkSnippetMessages>>): Provider {
  return LINK_SNIPPET_MESSAGES.provide(messages);
}
