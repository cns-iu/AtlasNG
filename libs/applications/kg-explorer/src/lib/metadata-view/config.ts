import type { Provider } from '@angular/core';
import {
  createConfigurationToken,
  createMessageToken,
  type,
  type LocalizedText,
  type MessageSource,
} from '@atlasng/core';
import { KG_EXPLORER_MESSAGES } from '../i18n';

/**
 * Setup of the knowledge graph explorer metadata view. Every option is
 * optional; omitted options fall back to {@link KG_EXPLORER_METADATA_VIEW_CONFIG}
 * and then to the built-in defaults.
 */
export interface KgExplorerMetadataViewConfig {
  /**
   * Heading of the version control panel. Takes precedence over the `versionControlTagline` message while set.
   *
   * @deprecated Use the `messages` input or `provideKgExplorerMetadataViewMessages`.
   */
  versionControlTagline?: string;
  /** Heading level of the section titles. Defaults to `2`. */
  sectionHeadingLevel?: number;
  /** Hides the divider beneath each section title. Defaults to `false`. */
  sectionDividersDisabled?: boolean;
}

/**
 * Configuration token for {@link KgExplorerMetadataViewConfig}, provided by
 * {@link provideKgExplorerMetadataView}. A provided configuration is merged
 * over the configuration of its parent injector, and the `config` input of a
 * metadata view is merged over both.
 */
export const KG_EXPLORER_METADATA_VIEW_CONFIG = createConfigurationToken({
  name: 'KG_EXPLORER_METADATA_VIEW_CONFIG',
  config: type<KgExplorerMetadataViewConfig>(),
  defaults: () => ({
    sectionHeadingLevel: 2,
    sectionDividersDisabled: false,
  }),
  inherit: true,
});

/**
 * Provides defaults for every knowledge graph explorer metadata view below
 * the injector, for example in the application or route providers.
 *
 * @param config Options to set; omitted options keep the value of the parent injector or the built-in default.
 * @returns A provider for {@link KG_EXPLORER_METADATA_VIEW_CONFIG}.
 */
export function provideKgExplorerMetadataView(config: KgExplorerMetadataViewConfig): Provider {
  return KG_EXPLORER_METADATA_VIEW_CONFIG.provide(config);
}

/**
 * User-facing text of the knowledge graph explorer metadata view. Text of the design-system components inside it,
 * such as the version control, comes from their own messages.
 */
export interface KgExplorerMetadataViewMessages {
  /** Heading of the version control panel. Defaults to "Digital object version". */
  versionControlTagline: LocalizedText;
}

declare module '../i18n' {
  /** Adds the metadata view's messages to the knowledge graph explorer bundle. */
  interface KgExplorerMessages {
    /** Messages of `ang-kg-explorer-metadata-view`. */
    metadataView: KgExplorerMetadataViewMessages;
  }
}

/** Messages of every knowledge graph explorer metadata view below the injector. */
export const KG_EXPLORER_METADATA_VIEW_MESSAGES = createMessageToken({
  name: 'KG_EXPLORER_METADATA_VIEW_MESSAGES',
  bundle: KG_EXPLORER_MESSAGES,
  key: 'metadataView',
  defaults: { versionControlTagline: 'Digital object version' },
});

/**
 * Provides the messages of every knowledge graph explorer metadata view below the injector. They take precedence
 * over `provideKgExplorerMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideKgExplorerMetadataViewMessages({ versionControlTagline: "Version de l'objet numérique" });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideKgExplorerMetadataViewMessages(
  messages: MessageSource<Partial<KgExplorerMetadataViewMessages>>,
): Provider {
  return KG_EXPLORER_METADATA_VIEW_MESSAGES.provide(messages);
}
