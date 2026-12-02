import type { Provider } from '@angular/core';
import { createMessageBundle, type MessageSource, type BundleMessages } from '@atlasng/core';

/**
 * Messages of every localized knowledge graph explorer component, keyed by component. Empty here: each component
 * adds its key with declaration merging, so this module does not import component code.
 *
 * @example
 * ```ts
 * declare module '../i18n' {
 *   interface KgExplorerMessages {
 *     tableView: KgExplorerTableViewMessages;
 *   }
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-interface, @typescript-eslint/no-empty-object-type -- augmented by components
export interface KgExplorerMessages {}

/** Messages of every knowledge graph explorer component below the injector, for example a locale pack. */
export const KG_EXPLORER_MESSAGES = createMessageBundle<KgExplorerMessages>({ name: 'KG_EXPLORER_MESSAGES' });

/**
 * Provides the messages of every knowledge graph explorer component below the injector. Each component's messages
 * are merged over the ones provided by a parent injector. Component providers, such as
 * `provideKgExplorerTableViewMessages`, and `messages` inputs take precedence.
 *
 * Text of the design-system components inside the explorer, such as the no-results indicator, comes from
 * `provideDesignSystemMessages`.
 *
 * @example
 * ```ts
 * provideKgExplorerMessages({
 *   tableView: { filtersLabel: 'Filtres', clearFiltersLabel: 'Effacer les filtres' },
 *   metadataView: { versionControlTagline: "Version de l'objet numérique" },
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideKgExplorerMessages(messages: MessageSource<BundleMessages<KgExplorerMessages>>): Provider {
  return KG_EXPLORER_MESSAGES.provide(messages);
}
