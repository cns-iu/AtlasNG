import { Component, computed, ViewEncapsulation } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { injectLocalizationContext, injectMessages } from '@atlasng/core';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import { CellDefinition, CellTemplateContext, type Row } from '@atlasng/design-system/table';
import {
  groupFileFormats,
  type VersionControlFileFormat,
  type VersionControlFormats,
} from '@atlasng/design-system/version-control';
import type { RequireExactlyOne, Simplify } from 'type-fest';
import { pickDefined } from '../utils/pick-defined';
import { KG_EXPLORER_DOWNLOAD_CELL_MESSAGES, type KgExplorerDownloadCellMessages } from './config';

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
      /** Hides the supporting text of the formats in the menu. Defaults to `false`. */
      disableDescriptions?: boolean;
      /** Text of the cells of this column. Takes precedence over provided messages. */
      messages?: Partial<KgExplorerDownloadCellMessages>;
    },
    'labelFn' | 'labelProp'
  >
>;

/**
 * Reusable body cell with a download icon button. A row with several formats
 * opens a menu of them, a row with one format downloads it directly, and a
 * row without formats renders nothing.
 *
 * Localize the button labels and tooltips with `provideKgExplorerDownloadCellMessages`,
 * `provideKgExplorerMessages`, or the `messages` of the cell config.
 */
@Component({
  selector: 'ang-kg-explorer-download-cell-definition',
  imports: [
    CellTemplateContext,
    MatIcon,
    MatDivider,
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
  /** Resolves the non-empty format groups offered for a row, in their configured order. */
  protected readonly getFormatGroups = this.#createFormatGroupsAccessor();

  /** Resolves the name of a row, used in the accessible names of its download button. */
  protected readonly getName = this.#createNameAccessor();

  /** Resolved text, except the per-row and per-format labels. */
  protected readonly resolvedMessages = injectMessages(KG_EXPLORER_DOWNLOAD_CELL_MESSAGES, {
    overrides: () => this.config.messages,
    exclude: ['downloadTooltip', 'downloadLabel', 'chooseFormatLabel'],
  });

  /** Localization context passed to the per-row and per-format labels. */
  readonly #context = injectLocalizationContext();

  /** Messages provided for every download cell, read to build the per-row and per-format labels. */
  readonly #providedMessages = KG_EXPLORER_DOWNLOAD_CELL_MESSAGES.inject();

  /** Provided messages with the `messages` of the cell config merged over them. */
  readonly #messages = computed(() => ({ ...this.#providedMessages(), ...pickDefined(this.config.messages ?? {}) }));

  /**
   * Builds the tooltip of the button of a row with one format.
   *
   * @param format The only format of the row.
   * @returns The tooltip.
   */
  protected downloadTooltip(format: TFormat): string {
    return this.#messages().downloadTooltip({ format: format.label }, this.#context);
  }

  /**
   * Builds the accessible label of the button of a row with one format.
   *
   * @param format The only format of the row.
   * @param row Row of the button.
   * @returns The label.
   */
  protected downloadLabel(format: TFormat, row: TRow): string {
    return this.#messages().downloadLabel({ format: format.label, name: this.getName(row) }, this.#context);
  }

  /**
   * Builds the accessible label of the button that opens the format menu of a row.
   *
   * @param row Row of the button.
   * @returns The label.
   */
  protected chooseFormatLabel(row: TRow): string {
    return this.#messages().chooseFormatLabel({ name: this.getName(row) }, this.#context);
  }

  /**
   * Creates the accessor for the format groups of a row from the configured formats.
   *
   * @returns A function returning the non-empty format groups of a row.
   */
  #createFormatGroupsAccessor(): (row: TRow) => readonly (readonly TFormat[])[] {
    const { formats } = this.config;
    if (typeof formats === 'function') {
      return (row) => groupFileFormats(formats(row), 'none');
    }

    const groups = groupFileFormats(formats, 'none');
    return () => groups;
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
