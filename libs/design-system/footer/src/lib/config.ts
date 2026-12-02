import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedMessage, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** Values passed to the {@link FooterMessages.logoLabel} message. */
export interface FooterLogoParams {
  /** Name of the organization. */
  organization: string;
}

/** Values passed to the {@link FooterMessages.copyright} message. */
export interface FooterCopyrightParams {
  /** Year used for copyright purposes. */
  year: number;
  /** Name of the organization. */
  organization: string;
}

/** User-facing text of the footer. */
export interface FooterMessages {
  /** Accessible name of the default logo link when the `logoLabel` input is not set. Defaults to "Visit [organization]". */
  logoLabel: LocalizedMessage<FooterLogoParams>;
  /** Alternative text of the default logo image. Defaults to "Logo". */
  logoAlt: LocalizedText;
  /** Tooltip of the default logo link when the `logoTooltip` input is not set. Defaults to "Homepage". */
  logoTooltip: LocalizedText;
  /** Accessible name of the social media button group. Defaults to "Social media". */
  socialsLabel: LocalizedText;
  /** Label of the default privacy preferences button. Defaults to "Privacy Preferences". */
  privacyPreferencesLabel: LocalizedText;
  /** Label of the default privacy policy button. Defaults to "Privacy Policy". */
  privacyPolicyLabel: LocalizedText;
  /** Copyright notice. Defaults to "© [year] Copyright [organization]. All rights reserved.". */
  copyright: LocalizedMessage<FooterCopyrightParams>;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the footer's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-footer`. */
    footer: FooterMessages;
  }
}

/** Messages of every footer below the injector. */
export const FOOTER_MESSAGES = createMessageToken({
  name: 'FOOTER_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'footer',
  defaults: {
    logoLabel: ({ organization }) => `Visit ${organization}`,
    logoAlt: 'Logo',
    logoTooltip: 'Homepage',
    socialsLabel: 'Social media',
    privacyPreferencesLabel: 'Privacy Preferences',
    privacyPolicyLabel: 'Privacy Policy',
    copyright: ({ year, organization }) => `© ${year} Copyright ${organization}. All rights reserved.`,
  },
});

/**
 * Provides the messages of every footer below the injector. They take precedence over `provideDesignSystemMessages`,
 * and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideFooterMessages({
 *   privacyPolicyLabel: 'Datenschutzerklärung',
 *   copyright: ({ year, organization }) => `© ${year} ${organization}. Alle Rechte vorbehalten.`,
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideFooterMessages(messages: MessageSource<Partial<FooterMessages>>): Provider {
  return FOOTER_MESSAGES.provide(messages);
}
