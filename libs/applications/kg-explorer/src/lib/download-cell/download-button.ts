import { booleanAttribute, Component, computed, input, output, ViewEncapsulation } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { injectMessages, injectUnresolvedMessages } from '@atlasng/core';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import {
  injectSortedFileFormats,
  type VersionControlFileFormat,
  type VersionControlFormats,
  type VersionControlFormatsSort,
} from '@atlasng/design-system/version-control';
import { KG_EXPLORER_DOWNLOAD_CELL_MESSAGES, type KgExplorerDownloadCellMessages } from './config';

/**
 * Download icon button of one row. One format downloads directly, several formats open a menu of them
 * grouped with dividers, and no formats render nothing.
 */
@Component({
  selector: 'ang-kg-explorer-download-button',
  imports: [
    MatDivider,
    MatIcon,
    MatIconButton,
    MatMenu,
    MatMenuContent,
    MatMenuItem,
    MatMenuTrigger,
    MatTooltip,
    ScrollArea,
  ],
  templateUrl: './download-button.html',
  styleUrl: './download-cell.scss',
  encapsulation: ViewEncapsulation.None,
})
export class KgExplorerDownloadButton<TFormat extends VersionControlFileFormat = VersionControlFileFormat> {
  /** File formats offered: one list, or a list of groups shown with a divider between them. */
  readonly formats = input.required<VersionControlFormats<TFormat>>();

  /** Order of the formats within their group. Defaults to `'label'`. */
  readonly sort = input<VersionControlFormatsSort<TFormat> | undefined>('label');

  /** Hides the supporting text of the formats in the menu. Defaults to `false`. */
  readonly disableDescriptions = input(false, { transform: booleanAttribute });

  /** Name of the row, used in the accessible names of the button. */
  readonly name = input.required<string>();

  /** Text of this button. Takes precedence over provided messages. */
  readonly messages = input<Partial<KgExplorerDownloadCellMessages>>();

  /** Emits the file format the user picked. */
  readonly download = output<TFormat>();

  /** Non-empty format groups in menu order. */
  protected readonly formatGroups = injectSortedFileFormats({ formats: this.formats, sort: this.sort });

  /** Resolved text, except the per-row and per-format labels. */
  protected readonly resolvedMessages = injectMessages(KG_EXPLORER_DOWNLOAD_CELL_MESSAGES, {
    overrides: this.messages,
    exclude: ['downloadTooltip', 'downloadLabel', 'chooseFormatLabel'],
  });

  /** Accessible label of the button that opens the format menu. */
  protected readonly chooseFormatLabel = computed(() => this.#messageFns().chooseFormatLabel({ name: this.name() }));

  /** Message functions for the per-row and per-format labels. */
  readonly #messageFns = injectUnresolvedMessages(KG_EXPLORER_DOWNLOAD_CELL_MESSAGES, {
    overrides: this.messages,
    include: ['downloadTooltip', 'downloadLabel', 'chooseFormatLabel'],
  });

  /**
   * Builds the tooltip of the button when there is one format.
   *
   * @param format The only format.
   * @returns The tooltip.
   */
  protected downloadTooltip(format: TFormat): string {
    return this.#messageFns().downloadTooltip({ format: format.label });
  }

  /**
   * Builds the accessible label of the button when there is one format.
   *
   * @param format The only format.
   * @returns The label.
   */
  protected downloadLabel(format: TFormat): string {
    return this.#messageFns().downloadLabel({ format: format.label, name: this.name() });
  }
}
