import { Component, ViewEncapsulation } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import { CellDefinition, CellTemplateContext, type Row } from '@atlasng/design-system/table';
import type { VersionControlFileFormat } from '@atlasng/design-system/version-control';
import type { RequireExactlyOne, Simplify } from 'type-fest';

/**
 * File formats a row can be downloaded in: the same formats for every row, or
 * a function returning the formats of a row.
 */
export type KgExplorerDownloadFormats<
  TRow extends Row = Row,
  TFormat extends VersionControlFileFormat = VersionControlFileFormat,
> = readonly TFormat[] | ((row: TRow) => readonly TFormat[]);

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
    },
    'labelFn' | 'labelProp'
  >
>;

/**
 * Reusable body cell with a download icon button. A row with several formats
 * opens a menu of them, a row with one format downloads it directly, and a
 * row without formats renders nothing.
 */
@Component({
  selector: 'ang-kg-explorer-download-cell-definition',
  imports: [
    CellTemplateContext,
    MatIcon,
    MatIconButton,
    MatMenu,
    MatMenuContent,
    MatMenuItem,
    MatMenuTrigger,
    MatTooltip,
    ScrollArea,
  ],
  templateUrl: './download-cell.html',
  styleUrl: './download-cell.scss',
  encapsulation: ViewEncapsulation.None,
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
   * @returns The configured function, or a function returning the configured list for every row.
   */
  #createFormatsAccessor(): (row: TRow) => readonly TFormat[] {
    if (typeof this.config.formats === 'function') {
      return this.config.formats;
    }

    const formats = this.config.formats;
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
