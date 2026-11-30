import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/**
 * User-facing text of the YouTube player. The default enable-request area reads "[enableRequestPrefix]
 * [enableRequestButton] [enableRequestSuffix]", so translations can place the button anywhere in the sentence.
 */
export interface YouTubePlayerMessages {
  /** Accessible label of the play control shown in either placeholder. Defaults to "Play video". */
  placeholderButtonLabel: LocalizedText;
  /** Text before the default enable-request button. Defaults to "". */
  enableRequestPrefix: LocalizedText;
  /** Label of the default enable-request button. Defaults to "Enable cookies". */
  enableRequestButton: LocalizedText;
  /** Text after the default enable-request button. Defaults to "to watch videos". */
  enableRequestSuffix: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the YouTube player's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-youtube-player`. */
    youTubePlayer: YouTubePlayerMessages;
  }
}

/** Messages of every YouTube player below the injector. */
export const YOUTUBE_PLAYER_MESSAGES = createMessageToken({
  name: 'YOUTUBE_PLAYER_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'youTubePlayer',
  defaults: {
    placeholderButtonLabel: 'Play video',
    enableRequestPrefix: '',
    enableRequestButton: 'Enable cookies',
    enableRequestSuffix: 'to watch videos',
  },
});

/**
 * Provides the messages of every YouTube player below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideYouTubePlayerMessages({
 *   enableRequestPrefix: 'Pour regarder les vidéos,',
 *   enableRequestButton: 'activez les cookies',
 *   enableRequestSuffix: '',
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideYouTubePlayerMessages(messages: MessageSource<Partial<YouTubePlayerMessages>>): Provider {
  return YOUTUBE_PLAYER_MESSAGES.provide(messages);
}
