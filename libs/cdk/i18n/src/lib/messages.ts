import type { Provider } from '@angular/core';
import { createMessageBundle, type MessageSource, type BundleMessages } from '@atlasng/core';

/**
 * Messages of every localized cdk directive, keyed by directive. Empty here: each entry point adds its key with
 * declaration merging, so this entry point does not import directive code.
 *
 * @example
 * ```ts
 * declare module '@atlasng/cdk/i18n' {
 *   interface CdkMessages {
 *     newTabHint: NewTabHintMessages;
 *   }
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-interface, @typescript-eslint/no-empty-object-type -- augmented by entry points
export interface CdkMessages {}

/** Messages of every cdk directive below the injector, for example a locale pack. */
export const CDK_MESSAGES = createMessageBundle<CdkMessages>({ name: 'CDK_MESSAGES' });

/**
 * Provides the messages of every cdk directive below the injector. Each directive's messages are merged over the ones
 * provided by a parent injector. Directive providers, such as `provideNewTabHintMessages`, and message inputs take
 * precedence.
 *
 * @example
 * ```ts
 * provideCdkMessages({
 *   newTabHint: { hint: 'Öffnet in einem neuen Tab' },
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideCdkMessages(messages: MessageSource<BundleMessages<CdkMessages>>): Provider {
  return CDK_MESSAGES.provide(messages);
}
