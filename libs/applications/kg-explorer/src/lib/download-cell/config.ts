import type { Provider } from '@angular/core';
import { createMessageToken, type LocalizedMessage, type LocalizedText, type MessageSource } from '@atlasng/core';
import { KG_EXPLORER_MESSAGES } from '../i18n';

/** Values passed to the {@link KgExplorerDownloadCellMessages.downloadTooltip} message. */
export interface KgExplorerDownloadFormatParams {
  /** Label of the file format, such as "CSV". */
  format: string;
}

/** Values passed to the {@link KgExplorerDownloadCellMessages.chooseFormatLabel} message. */
export interface KgExplorerDownloadRowParams {
  /** Name of the row, from the `labelProp` or `labelFn` of the cell config. */
  name: string;
}

/** Values passed to the {@link KgExplorerDownloadCellMessages.downloadLabel} message. */
export interface KgExplorerDownloadParams extends KgExplorerDownloadFormatParams, KgExplorerDownloadRowParams {}

/** User-facing text of the download cell. */
export interface KgExplorerDownloadCellMessages {
  /** Tooltip of the button of a row with one format. Defaults to "Download [format]". */
  downloadTooltip: LocalizedMessage<KgExplorerDownloadFormatParams>;
  /** Accessible label of the button of a row with one format. Defaults to "Download [format] for [name]". */
  downloadLabel: LocalizedMessage<KgExplorerDownloadParams>;
  /** Tooltip of the button that opens the format menu. Defaults to "Choose download format". */
  chooseFormatTooltip: LocalizedText;
  /** Accessible label of the button that opens the format menu. Defaults to "Choose download format for [name]". */
  chooseFormatLabel: LocalizedMessage<KgExplorerDownloadRowParams>;
}

declare module '../i18n' {
  /** Adds the download cell's messages to the knowledge graph explorer bundle. */
  interface KgExplorerMessages {
    /** Messages of the download cell of the table view. */
    downloadCell: KgExplorerDownloadCellMessages;
  }
}

/** Messages of every download cell below the injector. */
export const KG_EXPLORER_DOWNLOAD_CELL_MESSAGES = createMessageToken({
  name: 'KG_EXPLORER_DOWNLOAD_CELL_MESSAGES',
  bundle: KG_EXPLORER_MESSAGES,
  key: 'downloadCell',
  defaults: {
    downloadTooltip: ({ format }) => `Download ${format}`,
    downloadLabel: ({ format, name }) => `Download ${format} for ${name}`,
    chooseFormatTooltip: 'Choose download format',
    chooseFormatLabel: ({ name }) => `Choose download format for ${name}`,
  },
});

/**
 * Provides the messages of every download cell below the injector. They take precedence over
 * `provideKgExplorerMessages`, and nested providers are merged over their parent's.
 *
 * @example
 * ```ts
 * provideKgExplorerDownloadCellMessages({
 *   downloadTooltip: ({ format }) => `Télécharger ${format}`,
 *   downloadLabel: ({ format, name }) => `Télécharger ${format} pour ${name}`,
 * });
 * ```
 *
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @returns Provider for the messages.
 */
export function provideKgExplorerDownloadCellMessages(
  messages: MessageSource<Partial<KgExplorerDownloadCellMessages>>,
): Provider {
  return KG_EXPLORER_DOWNLOAD_CELL_MESSAGES.provide(messages);
}
