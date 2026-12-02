import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the table of contents. */
export interface TableOfContentsMessages {
  /** Text displayed above the navigation entries, which labels the navigation landmark. Defaults to "On this page". */
  tagline: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the table of contents' messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-table-of-contents`. */
    tableOfContents: TableOfContentsMessages;
  }
}

/** Messages of every table of contents below the injector. */
export const TABLE_OF_CONTENTS_MESSAGES = createMessageToken({
  name: 'TABLE_OF_CONTENTS_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'tableOfContents',
  defaults: { tagline: 'On this page' },
});

/**
 * Provides the messages of every table of contents below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideTableOfContentsMessages({ tagline: 'Sur cette page' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideTableOfContentsMessages(messages: MessageSource<Partial<TableOfContentsMessages>>): Provider {
  return TABLE_OF_CONTENTS_MESSAGES.provide(messages);
}
