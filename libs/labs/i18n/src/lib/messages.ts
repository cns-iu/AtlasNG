import type { Provider } from '@angular/core';
import { createMessageBundle, type MessageSource, type BundleMessages } from '@atlasng/core';

/**
 * Messages of every localized labs component, keyed by component. Empty here: each component entry point adds its key
 * with declaration merging, so this entry point does not import component code.
 *
 * @example
 * ```ts
 * declare module '@atlasng/labs/i18n' {
 *   interface LabsMessages {
 *     cookieModal: CookieModalMessages;
 *   }
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-interface, @typescript-eslint/no-empty-object-type -- augmented by component entry points
export interface LabsMessages {}

/** Messages of every labs component below the injector, for example a locale pack. */
export const LABS_MESSAGES = createMessageBundle<LabsMessages>({ name: 'LABS_MESSAGES' });

/**
 * Provides the messages of every labs component below the injector. Each component's messages are merged over the ones
 * provided by a parent injector. Component providers, such as `provideCookieModalMessages`, and `messages` inputs take
 * precedence.
 *
 * @example
 * ```ts
 * provideLabsMessages({
 *   cookieModal: { allowCategoryLabel: ({ title }) => `${title}-Cookies erlauben` },
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideLabsMessages(messages: MessageSource<BundleMessages<LabsMessages>>): Provider {
  return LABS_MESSAGES.provide(messages);
}
