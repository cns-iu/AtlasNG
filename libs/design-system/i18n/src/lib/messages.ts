import type { Provider } from '@angular/core';
import { createMessagesBundle, type MessagesSource, type PartialMessagesBundle } from '@atlasng/core';

/**
 * Messages of every localized design-system component, keyed by component. Empty here: each component entry point adds
 * its key with declaration merging, so this entry point does not import component code.
 *
 * @example
 * ```ts
 * declare module '@atlasng/design-system/i18n' {
 *   interface DesignSystemMessages {
 *     searchField: SearchFieldMessages;
 *   }
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-interface, @typescript-eslint/no-empty-object-type -- augmented by component entry points
export interface DesignSystemMessages {}

/** Messages of every design-system component below the injector, for example a locale pack. */
export const DESIGN_SYSTEM_MESSAGES = createMessagesBundle<DesignSystemMessages>({ name: 'DESIGN_SYSTEM_MESSAGES' });

/**
 * Provides the messages of every design-system component below the injector. Each component's messages are merged over
 * the ones provided by a parent injector. Component providers, such as `provideSearchFieldMessages`, and `messages`
 * inputs take precedence.
 *
 * @example
 * ```ts
 * provideDesignSystemMessages({
 *   searchField: { label: 'Suchen', clearLabel: 'Suche löschen' },
 *   resultsIndicator: { text: ({ value, total }, { number }) => `${number(value)} von ${number(total)}` },
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideDesignSystemMessages(
  messages: MessagesSource<PartialMessagesBundle<DesignSystemMessages>>,
): Provider {
  return DESIGN_SYSTEM_MESSAGES.provide(messages);
}
