import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedMessage, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** Values passed to the messages that name the filter. */
export interface MultiSelectFilterLabelParams {
  /** Name of the filter, from the `label` input. */
  label: string;
}

/** Values passed to the {@link MultiSelectFilterMessages.removeFilterLabel} message. */
export interface MultiSelectFilterOptionParams {
  /** Label of the option the chip removes. */
  option: string;
}

/** Values passed to the {@link MultiSelectFilterMessages.selectedCount} message. */
export interface MultiSelectFilterCountParams {
  /** Number of selected options. */
  count: number;
}

/** User-facing text of the multi-select filter. */
export interface MultiSelectFilterMessages {
  /** Plain tooltip text of the info button. Defaults to "Info". */
  infoTooltip: LocalizedText;
  /** Accessible label of the info button when the `infoButtonLabel` input is not set. Defaults to "[label] info". */
  infoButtonLabel: LocalizedMessage<MultiSelectFilterLabelParams>;
  /** Plain tooltip text of the unique item counter. Defaults to "Number of unique items per filter category". */
  countTooltip: LocalizedText;
  /** Accessible label of the chip set with the selected options. Defaults to "Active filters". */
  selectedFiltersLabel: LocalizedText;
  /** Accessible label of each chip's remove button. Defaults to "Remove [option]". */
  removeFilterLabel: LocalizedMessage<MultiSelectFilterOptionParams>;
  /** Text announced to screen readers when the user changes the selection. Defaults to "[count] selected". */
  selectedCount: LocalizedMessage<MultiSelectFilterCountParams>;
  /** Text of the button that closes the full-screen search list on small screens. Defaults to "Done". */
  doneLabel: LocalizedText;
  /** Title of the full-screen search list when the `dialogTitle` input is not set. Defaults to "[label] filters". */
  dialogTitle: LocalizedMessage<MultiSelectFilterLabelParams>;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the multi-select filter's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `ang-multi-select-filter`. */
    multiSelectFilter: MultiSelectFilterMessages;
  }
}

/** Messages of every multi-select filter below the injector. */
export const MULTI_SELECT_FILTER_MESSAGES = createMessageToken({
  name: 'MULTI_SELECT_FILTER_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'multiSelectFilter',
  defaults: {
    infoTooltip: 'Info',
    infoButtonLabel: ({ label }) => `${label} info`,
    countTooltip: 'Number of unique items per filter category',
    selectedFiltersLabel: 'Active filters',
    removeFilterLabel: ({ option }) => `Remove ${option}`,
    selectedCount: ({ count }, { number }) => `${number(count)} selected`,
    doneLabel: 'Done',
    dialogTitle: ({ label }) => `${label} filters`,
  },
});

/**
 * Provides the messages of every multi-select filter below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's. The search list inside the
 * filter reads `provideSearchListMessages`.
 *
 * @example
 * ```ts
 * provideMultiSelectFilterMessages({
 *   removeFilterLabel: ({ option }) => `Retirer ${option}`,
 *   selectedCount: ({ count }, { number, plural }) =>
 *     `${number(count)} ${plural(count, { one: 'sélectionné', other: 'sélectionnés' })}`,
 *   doneLabel: 'Terminé',
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideMultiSelectFilterMessages(
  messages: MessageSource<Partial<MultiSelectFilterMessages>>,
): Provider {
  return MULTI_SELECT_FILTER_MESSAGES.provide(messages);
}
