import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedMessage, type LocalizedText, type MessageSource } from '@atlasng/core';
import { LABS_MESSAGES } from '@atlasng/labs/i18n';

/** Values passed to the category toggle messages of the {@link CookieModalMessages}. */
export interface CookieCategoryParams {
  /** Title of the category, such as "Statistics". */
  title: string;
}

/** User-facing text of the cookie modal, including its category list and provider links. */
export interface CookieModalMessages {
  /** Visually hidden dialog title, used as the dialog's accessible name. Defaults to "Manage your privacy preferences". */
  title: LocalizedText;
  /** Accessible name of the tab list. Defaults to "Cookie settings". */
  tabsLabel: LocalizedText;
  /** Alternative text of the logo when the `logoLabel` data is not set. Defaults to "Logo". */
  logoAlt: LocalizedText;
  /** Accessible name of the close button. Defaults to "Close cookie consent modal". */
  closeLabel: LocalizedText;
  /** Label of the consent tab. Defaults to "Consent". */
  consentTabLabel: LocalizedText;
  /** Label of the details tab. Defaults to "Details". */
  detailsTabLabel: LocalizedText;
  /** First paragraph of the consent tab. Defaults to "This website uses cookies and similar technologies.". */
  consentSummary: LocalizedText;
  /** Second paragraph of the consent tab, explaining how cookies are used. Hidden when empty. */
  consentDetails: LocalizedText;
  /** Label of the button that allows only necessary cookies. Defaults to "Allow necessary only". */
  allowNecessaryLabel: LocalizedText;
  /** Label of the button that opens the details tab. Defaults to "Customize". */
  customizeLabel: LocalizedText;
  /** Label of the button that allows the selected categories. Defaults to "Allow selection". */
  allowSelectionLabel: LocalizedText;
  /** Label of the button that allows every category. Defaults to "Allow all". */
  allowAllLabel: LocalizedText;
  /** Title of the necessary category. Defaults to "Necessary". */
  necessaryTitle: LocalizedText;
  /** Description of the necessary category. */
  necessaryDescription: LocalizedText;
  /** Title of the preferences category. Defaults to "Preferences". */
  preferencesTitle: LocalizedText;
  /** Description of the preferences category. */
  preferencesDescription: LocalizedText;
  /** Title of the statistics category. Defaults to "Statistics". */
  statisticsTitle: LocalizedText;
  /** Description of the statistics category. */
  statisticsDescription: LocalizedText;
  /** Title of the marketing category. Defaults to "Marketing". */
  marketingTitle: LocalizedText;
  /** Description of the marketing category. */
  marketingDescription: LocalizedText;
  /** Accessible name of a category toggle while the category is off. Defaults to "Allow [title] cookies". */
  allowCategoryLabel: LocalizedMessage<CookieCategoryParams>;
  /** Accessible name of a category toggle while the category is on. Defaults to "Disallow [title] cookies". */
  disallowCategoryLabel: LocalizedMessage<CookieCategoryParams>;
  /** Text of the link to a provider's privacy information. Defaults to "Learn more about this provider". */
  providerLinkLabel: LocalizedText;
  /** Text shown for a category without providers. Defaults to "We do not use cookies or technology of this type". */
  noProvidersText: LocalizedText;
}

declare module '@atlasng/labs/i18n' {
  /** Adds the cookie modal's messages to the labs bundle. */
  interface LabsMessages {
    /** Messages of the cookie modal. */
    cookieModal: CookieModalMessages;
  }
}

/** Messages of every cookie modal below the injector. */
export const COOKIE_MODAL_MESSAGES = createMessageToken({
  name: 'COOKIE_MODAL_MESSAGES',
  bundle: LABS_MESSAGES,
  key: 'cookieModal',
  defaults: {
    title: 'Manage your privacy preferences',
    tabsLabel: 'Cookie settings',
    logoAlt: 'Logo',
    closeLabel: 'Close cookie consent modal',
    consentTabLabel: 'Consent',
    detailsTabLabel: 'Details',
    consentSummary: 'This website uses cookies and similar technologies.',
    consentDetails:
      'We use anonymized statistics data insights to improve our website. ' +
      'Marketing cookies are needed to watch videos on this website.',
    allowNecessaryLabel: 'Allow necessary only',
    customizeLabel: 'Customize',
    allowSelectionLabel: 'Allow selection',
    allowAllLabel: 'Allow all',
    necessaryTitle: 'Necessary',
    necessaryDescription:
      'Necessary cookies and similar technologies make websites usable by enabling basic functions like page ' +
      'navigation. The website cannot function properly without this feature.',
    preferencesTitle: 'Preferences',
    preferencesDescription:
      'Preference cookies remember your choices, like your preferred language or display settings. ' +
      'They help the site behave in a way that matches your preferences.',
    statisticsTitle: 'Statistics',
    statisticsDescription:
      'We use statistics cookies and similar technologies to collect aggregated, anonymous data that help us ' +
      'understand traffic patterns, popular pages, and overall performance. ' +
      'This information supports continuous improvements to our website.',
    marketingTitle: 'Marketing',
    marketingDescription:
      'These cookies are used by third-party services, such as YouTube, to enable embedded video playback. ' +
      'If these cookies are disabled, embedded videos will not play on this site.',
    allowCategoryLabel: ({ title }) => `Allow ${title.toLowerCase()} cookies`,
    disallowCategoryLabel: ({ title }) => `Disallow ${title.toLowerCase()} cookies`,
    providerLinkLabel: 'Learn more about this provider',
    noProvidersText: 'We do not use cookies or technology of this type',
  },
});

/**
 * Provides the messages of every cookie modal below the injector, for example at the application root. They take
 * precedence over `provideLabsMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideCookieModalMessages({
 *   allowAllLabel: 'Tout autoriser',
 *   allowCategoryLabel: ({ title }) => `Autoriser les cookies ${title.toLowerCase()}`,
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideCookieModalMessages(messages: MessageSource<Partial<CookieModalMessages>>): Provider {
  return COOKIE_MODAL_MESSAGES.provide(messages);
}
