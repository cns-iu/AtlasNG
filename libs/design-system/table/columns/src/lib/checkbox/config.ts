import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedMessage, type LocalizedText, type MessageSource } from '@atlasng/core';
import { DESIGN_SYSTEM_MESSAGES } from '@atlasng/design-system/i18n';

/** Values passed to the {@link CheckboxColumnMessages.selectLabel} message. */
export interface CheckboxColumnLabelParams {
  /** Row label from the cell's `labelFn` or `labelProp` configuration. */
  label: string;
}

/** Values passed to the {@link CheckboxColumnMessages.selectRowLabel} message. */
export interface CheckboxColumnRowParams {
  /** One-based row number, or `undefined` when the row index is unknown. */
  rowNumber: number | undefined;
}

/** User-facing text of the checkbox header and body cells. */
export interface CheckboxColumnMessages {
  /** Accessible name of the select-all checkbox when its config has no `label`. Defaults to "Select all rows". */
  selectAllLabel: LocalizedText;
  /** Accessible name of a row checkbox with a configured row label. Defaults to "Select [label]". */
  selectLabel: LocalizedMessage<CheckboxColumnLabelParams>;
  /** Accessible name of a row checkbox without a configured row label. Defaults to "Select row [rowNumber]". */
  selectRowLabel: LocalizedMessage<CheckboxColumnRowParams>;
}

declare module '@atlasng/design-system/i18n' {
  /** Adds the checkbox column's messages to the design-system bundle. */
  interface DesignSystemMessages {
    /** Messages of `CheckboxHeaderCellDefinition` and `CheckboxCellDefinition`. */
    checkboxColumn: CheckboxColumnMessages;
  }
}

/** Messages of every checkbox header and body cell below the injector. */
export const CHECKBOX_COLUMN_MESSAGES = createMessageToken({
  name: 'CHECKBOX_COLUMN_MESSAGES',
  bundle: DESIGN_SYSTEM_MESSAGES,
  key: 'checkboxColumn',
  defaults: {
    selectAllLabel: 'Select all rows',
    selectLabel: ({ label }) => `Select ${label}`,
    selectRowLabel: ({ rowNumber }) => (rowNumber === undefined ? 'Select row' : `Select row ${rowNumber}`),
  },
});

/**
 * Provides the messages of every checkbox header and body cell below the injector. They take precedence over
 * `provideDesignSystemMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideCheckboxColumnMessages({
 *   selectAllLabel: 'Tout sélectionner',
 *   selectLabel: ({ label }) => `Sélectionner ${label}`,
 *   selectRowLabel: ({ rowNumber }, { number }) =>
 *     rowNumber === undefined ? 'Sélectionner la ligne' : `Sélectionner la ligne ${number(rowNumber)}`,
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideCheckboxColumnMessages(messages: MessageSource<Partial<CheckboxColumnMessages>>): Provider {
  return CHECKBOX_COLUMN_MESSAGES.provide(messages);
}
