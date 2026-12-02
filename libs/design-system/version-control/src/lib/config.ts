import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the version control. */
export interface VersionControlMessages {
  /** Label of the version selector. Defaults to "Version". */
  versionLabel: LocalizedText;
  /** Hint below the version selector when there is only one version. Defaults to "Only one version available". */
  singleVersionHint: LocalizedText;
  /** Heading displayed above the download options. Defaults to "Download options". */
  downloadTagline: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the version control's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-version-control`. */
    versionControl: VersionControlMessages;
  }
}

/** Messages of every version control below the injector. */
export const VERSION_CONTROL_MESSAGES = createMessageToken({
  name: 'VERSION_CONTROL_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'versionControl',
  defaults: {
    versionLabel: 'Version',
    singleVersionHint: 'Only one version available',
    downloadTagline: 'Download options',
  },
});

/**
 * Provides the messages of every version control below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideVersionControlMessages({ versionLabel: 'Ausgabe', downloadTagline: 'Downloads' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideVersionControlMessages(messages: MessageSource<Partial<VersionControlMessages>>): Provider {
  return VERSION_CONTROL_MESSAGES.provide(messages);
}
