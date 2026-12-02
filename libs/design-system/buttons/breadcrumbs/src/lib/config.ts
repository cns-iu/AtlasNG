import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** User-facing text of the breadcrumbs. */
export interface BreadcrumbsMessages {
  /** Accessible label of the navigation landmark when the `aria-label` input is not set. Defaults to "Breadcrumb". */
  label: LocalizedText;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the breadcrumbs' messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-breadcrumbs`. */
    breadcrumbs: BreadcrumbsMessages;
  }
}

/** Messages of every breadcrumbs component below the injector. */
export const BREADCRUMBS_MESSAGES = createMessageToken({
  name: 'BREADCRUMBS_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'breadcrumbs',
  defaults: { label: 'Breadcrumb' },
});

/**
 * Provides the messages of every breadcrumbs component below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideBreadcrumbsMessages({ label: "Fil d'Ariane" });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideBreadcrumbsMessages(messages: MessageSource<Partial<BreadcrumbsMessages>>): Provider {
  return BREADCRUMBS_MESSAGES.provide(messages);
}
