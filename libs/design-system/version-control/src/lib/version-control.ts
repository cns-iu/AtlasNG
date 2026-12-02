import { booleanAttribute, Component, computed, inject, input, model, output, ViewEncapsulation } from '@angular/core';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatActionList, MatListModule } from '@angular/material/list';
import { MatSelect } from '@angular/material/select';
import { provideEventScope, TrackChange, TrackClick } from '@atlasng/analytics';
import { IdGenerator } from '@atlasng/common';
import { injectMessages } from '@atlasng/core';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import { VERSION_CONTROL_MESSAGES, type VersionControlMessages } from './config';

/**
 * A version and the file formats available for it.
 *
 * `T` is the format type, so consumers can attach extra data such as a download URL to each
 * format and get it back unchanged in the {@link VersionDownload} event.
 */
export interface VersionControlItem<T extends VersionControlFileFormat> {
  /** Displayed version identifier. */
  label: string;
  /**
   * File formats available for this version: one list, or a list of groups shown with a divider
   * between them. Formats are ordered by the `formatsSort` input within their group.
   */
  formats: VersionControlFormats<T>;
}

/** A file format offered for download. */
export interface VersionControlFileFormat {
  /** Displayed file format. */
  label: string;
  /** Supporting text displayed under the file format. Nothing is shown when it is empty. */
  description: string;
}

/**
 * File formats as one list, or as a list of groups. Groups keep their order, and an
 * empty group is left out.
 */
export type VersionControlFormats<T extends VersionControlFileFormat = VersionControlFileFormat> =
  readonly T[] | readonly (readonly T[])[];

/**
 * Order of a list of file formats: `'label'` sorts them alphabetically by label,
 * `'none'` keeps the given order, and a compare function sorts them with it.
 */
export type VersionControlFormatsSort<T extends VersionControlFileFormat = VersionControlFileFormat> =
  'label' | 'none' | ((a: T, b: T) => number);

/**
 * Orders file formats without changing the given list.
 *
 * @param formats Formats to order.
 * @param sort How to order them.
 * @returns The formats in order: the given list for `'none'`, otherwise a sorted copy.
 */
export function sortFileFormats<T extends VersionControlFileFormat>(
  formats: readonly T[],
  sort: VersionControlFormatsSort<T>,
): readonly T[] {
  if (sort === 'none') {
    return formats;
  }

  const compare = sort === 'label' ? (a: T, b: T) => a.label.localeCompare(b.label) : sort;
  return [...formats].sort(compare);
}

/**
 * Splits file formats into their groups and orders each group, without changing the given lists.
 *
 * @param formats One list of formats, or a list of groups.
 * @param sort How to order the formats within each group.
 * @returns The non-empty groups in their given order; one list of formats is a single group.
 */
export function groupFileFormats<T extends VersionControlFileFormat>(
  formats: VersionControlFormats<T>,
  sort: VersionControlFormatsSort<T>,
): readonly (readonly T[])[] {
  const groups = isGrouped(formats) ? formats : [formats];
  return groups.filter((group) => group.length > 0).map((group) => sortFileFormats(group, sort));
}

/**
 * Whether formats are given as a list of groups rather than one list.
 *
 * @param formats One list of formats, or a list of groups.
 * @returns `true` for a list of groups.
 */
function isGrouped<T extends VersionControlFileFormat>(
  formats: VersionControlFormats<T>,
): formats is readonly (readonly T[])[] {
  return Array.isArray(formats[0]);
}

/** Emitted when a file format is chosen for download. */
export interface VersionDownload<T extends VersionControlFileFormat> {
  /** Version the format belongs to. */
  item: VersionControlItem<T>;
  /** File format to download. */
  format: T;
}

/**
 * Selects a version and requests a download of one of its file formats.
 *
 * The component does not download files itself. Choosing a format emits {@link VersionControl.download},
 * and the consumer performs the download.
 *
 * Localize the version selector and download labels with `provideVersionControlMessages`,
 * `provideDesignSystemMessages`, or the `messages` input.
 */
@Component({
  selector: 'ang-version-control',
  imports: [
    MatActionList,
    MatDivider,
    MatFormField,
    MatIcon,
    MatLabel,
    MatListModule,
    MatOption,
    MatSelect,
    ScrollArea,
    TrackChange,
    TrackClick,
    MatHint,
  ],
  templateUrl: './version-control.html',
  styleUrl: './version-control.scss',
  providers: [provideEventScope('version-control')],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-version-control' },
})
export class VersionControl<T extends VersionControlFileFormat = VersionControlFileFormat> {
  /** Heading displayed beside the version selector. */
  readonly tagline = input.required<string>();

  /** Versions and their available file formats. */
  readonly versions = input.required<readonly VersionControlItem<T>[]>();

  /** Selected version. Defaults to the first version. */
  readonly selectedVersion = model<VersionControlItem<T> | undefined>();

  /** Order of the download options. Defaults to `'label'`, alphabetical by label. */
  readonly formatsSort = input<VersionControlFormatsSort<T>>('label');

  /**
   * Hides the supporting text of every format, for example when the built-in format
   * descriptions do not fit the files. Defaults to `false`.
   */
  readonly disableDescriptions = input(false, { transform: booleanAttribute });

  /** Text of this version control. Takes precedence over provided messages. */
  readonly messages = input<Partial<VersionControlMessages>>({});

  /** Emits the version and file format whenever a download option is chosen. */
  readonly download = output<VersionDownload<T>>();

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(VERSION_CONTROL_MESSAGES, {
    overrides: this.messages,
  });

  /** Displayed version: the selected version, or the first version. */
  protected readonly displayedVersion = computed(() => this.selectedVersion() ?? this.versions()[0]);

  /** Non-empty format groups of the displayed version, each in display order. */
  protected readonly formatGroups = computed(() =>
    groupFileFormats(this.displayedVersion()?.formats ?? [], this.formatsSort()),
  );

  /** Id of the tagline, labelling the version selector group. */
  protected readonly taglineId = inject(IdGenerator).getId('ang-version-control--tagline');

  /** Id of the download options heading, labelling the download list. */
  protected readonly downloadHeadingId = inject(IdGenerator).getId('ang-version-control--download-heading');
}
