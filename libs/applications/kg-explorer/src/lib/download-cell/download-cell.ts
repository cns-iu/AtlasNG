import { Component } from '@angular/core';
import { CellDefinition, CellTemplateContext, type Row } from '@atlasng/design-system/table';
import type {
  VersionControlFileFormat,
  VersionControlFormats,
  VersionControlFormatsSort,
} from '@atlasng/design-system/version-control';
import type { RequireExactlyOne, Simplify } from 'type-fest';
import type { KgExplorerDownloadCellMessages } from './config';
import { KgExplorerDownloadButton } from './download-button';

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
      /** Order of the formats within their group in the menu. Defaults to `'label'`. */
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
 * Reusable body cell with a {@link KgExplorerDownloadButton} per row. A row with
 * several formats opens a menu of them, a row with one format downloads it
 * directly, and a row without formats renders nothing.
 *
 * Localize the button labels and tooltips with `provideKgExplorerDownloadCellMessages`,
 * `provideKgExplorerMessages`, or the `messages` of the cell config.
 */
@Component({
  selector: 'ang-kg-explorer-download-cell-definition',
  imports: [CellTemplateContext, KgExplorerDownloadButton],
  templateUrl: './download-cell.html',
})
export class KgExplorerDownloadCellDefinition<
  TRow extends Row = Row,
  TFormat extends VersionControlFileFormat = VersionControlFileFormat,
> extends CellDefinition<TRow, KgExplorerDownloadCellConfig<TRow, TFormat>> {
  /** Resolves the file formats offered for a row. */
  protected readonly getFormats = this.#createFormatsAccessor();

  /** Resolves the name of a row, used in the accessible names of its download button. */
  protected readonly getName = this.#createNameAccessor();

  /**
   * Creates the accessor for the formats of a row from the configured formats.
   *
   * @returns The configured function, or a function returning the configured formats for every row.
   */
  #createFormatsAccessor(): (row: TRow) => VersionControlFormats<TFormat> {
    const { formats } = this.config;
    if (typeof formats === 'function') {
      return formats;
    }

    return () => formats;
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
