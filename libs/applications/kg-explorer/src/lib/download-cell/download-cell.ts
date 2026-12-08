import { Component, ViewEncapsulation } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { injectMessages, injectUnresolvedMessages } from '@atlasng/core';
import { CellDefinition, CellTemplateContext, type Row } from '@atlasng/design-system/table';
import {
  type VersionControlFileFormat,
  type VersionControlFormats,
  type VersionControlFormatsSort,
} from '@atlasng/design-system/version-control';
import type { RequireExactlyOne, Simplify } from 'type-fest';
import { KG_EXPLORER_DOWNLOAD_CELL_MESSAGES, type KgExplorerDownloadCellMessages } from './config';
import { KgExplorerDownloadMenu } from './download-menu';

/**
 * File formats a row can be downloaded in: the same formats for every row, or
 * a function returning the formats of a row. Formats are one list or a list of
 * groups, shown with a divider between them.
 */
export type KgExplorerDownloadFormats<
  TRow extends Row = Row,
  TFormat extends VersionControlFileFormat = VersionControlFileFormat,
> = VersionControlFormats<TFormat> | ((row: TRow) => VersionControlFormats<TFormat>);

/** Configuration for the download cell definition. */
export type KgExplorerDownloadCellConfig<
  TRow extends Row = Row,
  TFormat extends VersionControlFileFormat = VersionControlFileFormat,
> = Simplify<
  RequireExactlyOne<
    {
      /** Row property whose string value names the row in the button labels. */
      labelProp: keyof TRow;
      /** Function that derives the row name announced in the button labels. */
      labelFn: (row: TRow) => string;
      /**
       * File formats offered for a row. A function is called while rendering, so
       * it should be cheap and return the same array for an unchanged row.
       */
      formats: KgExplorerDownloadFormats<TRow, TFormat>;
      /**
       * Invoked when a user picks a file format for a row.
       *
       * @param row Row the user chose to download.
       * @param format File format the user picked.
       */
      download: (row: TRow, format: TFormat) => void;
      /** Order of the formats within their group in the menu. Defaults to `'label'`; `null` keeps the given order. */
      sort?: VersionControlFormatsSort<TFormat>;
      /** Hides the supporting text of the formats in the menu. Defaults to `false`. */
      disableDescriptions?: boolean;
      /** Text of the cells of this column. Takes precedence over provided messages. */
      messages?: Partial<KgExplorerDownloadCellMessages>;
    },
    'labelFn' | 'labelProp'
  >
>;

/**
 * Reusable body cell with a download button per row. A row with several formats opens a
 * {@link KgExplorerDownloadMenu} of them, a row with one format downloads it directly, and a row
 * without formats renders nothing.
 *
 * Localize the button labels and tooltips with `provideKgExplorerDownloadCellMessages`,
 * `provideKgExplorerMessages`, or the `messages` of the cell config.
 */
@Component({
  selector: 'ang-kg-explorer-download-cell-definition',
  imports: [CellTemplateContext, KgExplorerDownloadMenu, MatIcon, MatIconButton, MatMenuTrigger, MatTooltip],
  templateUrl: './download-cell.html',
  styleUrl: './download-cell.scss',
  encapsulation: ViewEncapsulation.None,
})
export class KgExplorerDownloadCellDefinition<
  TRow extends Row = Row,
  TFormat extends VersionControlFileFormat = VersionControlFileFormat,
> extends CellDefinition<TRow, KgExplorerDownloadCellConfig<TRow, TFormat>> {
  /** Resolves the file formats offered for a row: one list, or a list of groups. */
  protected readonly getFormats = this.#createFormatsAccessor();

  /** Resolves the name of a row, used in the accessible names of its download button. */
  protected readonly getName = this.#createNameAccessor();

  /** Resolved text, except the per-row and per-format labels. */
  protected readonly resolvedMessages = injectMessages(KG_EXPLORER_DOWNLOAD_CELL_MESSAGES, {
    overrides: () => this.config.messages,
    exclude: ['downloadTooltip', 'downloadLabel', 'chooseFormatLabel'],
  });

  /** Message functions for the per-row and per-format labels. */
  readonly #messageFns = injectUnresolvedMessages(KG_EXPLORER_DOWNLOAD_CELL_MESSAGES, {
    overrides: () => this.config.messages,
    include: ['downloadTooltip', 'downloadLabel', 'chooseFormatLabel'],
  });

  /**
   * Builds the tooltip of the button of a row with one format.
   *
   * @param format The only format of the row.
   * @returns The tooltip.
   */
  protected downloadTooltip(format: TFormat): string {
    return this.#messageFns().downloadTooltip({ format: format.label });
  }

  /**
   * Builds the accessible label of the button of a row with one format.
   *
   * @param format The only format of the row.
   * @param row Row of the button.
   * @returns The label.
   */
  protected downloadLabel(format: TFormat, row: TRow): string {
    return this.#messageFns().downloadLabel({ format: format.label, name: this.getName(row) });
  }

  /**
   * Builds the accessible label of the button that opens the format menu of a row.
   *
   * @param row Row of the button.
   * @returns The label.
   */
  protected chooseFormatLabel(row: TRow): string {
    return this.#messageFns().chooseFormatLabel({ name: this.getName(row) });
  }

  /**
   * Counts the file formats of every group.
   *
   * @param formats One list of formats, or a list of groups.
   * @returns The number of formats.
   */
  protected formatCount(formats: VersionControlFormats<TFormat>): number {
    return formats.reduce((count, item) => count + (Array.isArray(item) ? item.length : 1), 0);
  }

  /**
   * Finds the first file format of the first non-empty group.
   *
   * @param formats One list of formats, or a list of groups with at least one format.
   * @returns The first format.
   */
  protected firstFormat(formats: VersionControlFormats<TFormat>): TFormat {
    const groups = (Array.isArray(formats[0]) ? formats : [formats]) as readonly (readonly TFormat[])[];
    return groups.find((group) => group.length > 0)?.[0] as TFormat;
  }

  /**
   * Creates the accessor for the file formats of a row from the configured formats.
   *
   * @returns The configured function, or a function returning the configured formats.
   */
  #createFormatsAccessor(): (row: TRow) => VersionControlFormats<TFormat> {
    const { formats } = this.config;
    return typeof formats === 'function' ? formats : () => formats;
  }

  /**
   * Creates the accessor for the name of a row from the configured label strategy.
   *
   * @returns The configured function, or a function reading the configured row property.
   */
  #createNameAccessor(): (row: TRow) => string {
    const { config } = this;
    if (config.labelFn !== undefined) {
      return config.labelFn;
    }

    const { labelProp } = config;
    return (row: TRow) => String(row[labelProp] ?? '');
  }
}
