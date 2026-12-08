import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the social media button. */
export interface SocialMediaButtonMessages {
  /** Accessible name of the disabled button shown in production when a `social` id is unknown. Defaults to "Not available". */
  unavailableLabel: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the social media button's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-social-media-button`. */
    socialMediaButton: SocialMediaButtonMessages;
  }
}

/** Messages of every social media button below the injector. */
export const SOCIAL_MEDIA_BUTTON_MESSAGES = createMessageToken({
  name: 'SOCIAL_MEDIA_BUTTON_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'socialMediaButton',
  defaults: { unavailableLabel: 'Not available' },
});

/**
 * Provides the messages of every social media button below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideSocialMediaButtonMessages({ unavailableLabel: 'Non disponible' });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideSocialMediaButtonMessages(
  messages: MessageSource<Partial<SocialMediaButtonMessages>>,
): Provider {
  return SOCIAL_MEDIA_BUTTON_MESSAGES.provide(messages);
}
