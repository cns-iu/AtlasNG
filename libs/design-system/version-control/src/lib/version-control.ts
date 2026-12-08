import { booleanAttribute, Component, computed, inject, input, model, output, ViewEncapsulation } from '@angular/core';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatSelect } from '@angular/material/select';
import { provideEventScope, TrackChange } from '@atlasng/analytics';
import { type Comparator, injectSortedGroups } from '@atlasng/cdk';
import { IdGenerator } from '@atlasng/common';
import { injectMessages } from '@atlasng/core';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import type { ConditionalKeys } from 'type-fest';
import { VERSION_CONTROL_MESSAGES, type VersionControlMessages } from './config';
import { VersionControlDownloadOptions } from './download-options/version-control-download-options';

/**
 * File formats as one list, or as a list of groups. Groups keep their order, and an
 * empty group is left out.
 */
export type VersionControlFormats<T extends VersionControlFileFormat = VersionControlFileFormat> =
  readonly T[] | readonly (readonly T[])[];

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
   * between them. Formats are ordered by the `sort` input within their group.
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
 * Order of a list of file formats: the name of a string property sorts them alphabetically by
 * that property, a compare function sorts them with it, `undefined` sorts them by `'label'`,
 * and `null` keeps the given order.
 */
export type VersionControlFormatsSort<T extends VersionControlFileFormat = VersionControlFileFormat> =
  ConditionalKeys<T, string> | Comparator<T> | null | undefined;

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
    MatFormField,
    MatHint,
    MatLabel,
    MatOption,
    MatSelect,
    ScrollArea,
    TrackChange,
    VersionControlDownloadOptions,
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

  /** File formats of the selected version; empty when no version is selected. */
  readonly formats = computed(() => this.selectedVersion()?.formats ?? []);

  /** Selected version. No download options are shown until a version is selected. */
  readonly selectedVersion = model<VersionControlItem<T> | undefined>();

  /**
   * Order of the download options: unset sorts them by label, and `null` keeps the given order.
   * Other values are read only when the component is created, before inputs are set, so they have no effect.
   */
  readonly sort = input<VersionControlFormatsSort<T>>();

  /**
   * Hides the supporting text of every format, for example when the built-in format
   * descriptions do not fit the files. Defaults to `false`.
   */
  readonly disableDescriptions = input(false, { transform: booleanAttribute });

  /** Text of this version control. Takes precedence over provided messages. */
  readonly messages = input<Partial<VersionControlMessages>>({});

  /** Emits the version and file format whenever a download option is chosen. */
  readonly download = output<VersionDownload<T>>();

  /** Id of the tagline, labelling the version selector group. */
  protected readonly taglineId = inject(IdGenerator).getId('ang-version-control--tagline');

  /** Id of the download options heading, labelling the download list. */
  protected readonly downloadHeadingId = inject(IdGenerator).getId('ang-version-control--download-heading');

  /** Non-empty format groups of the selected version in their given order; one list of formats is a single group. */
  readonly #groupedFormats = computed(() => {
    const formats = this.formats();
    const groups = (Array.isArray(formats[0]) ? formats : [formats]) as readonly (readonly T[])[];
    return groups.filter((group) => group.length > 0);
  });

  /** Non-empty format groups of the selected version, each in display order. */
  protected readonly formatGroups = injectSortedGroups<T>({
    groups: this.#groupedFormats,
    ...this.#getSorter(),
    disabled: () => this.sort() === null,
  });

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(VERSION_CONTROL_MESSAGES, {
    overrides: this.messages,
  });

  /**
   * Creates the item sort options of {@link injectSortedGroups} for the `sort` input: a compare function is
   * used as `compare`, and a property name, `'label'` when the input is unset, becomes a `key`. The input is
   * read once, when the component is created, so later changes to it only take effect through `disabled`.
   *
   * @returns Either `compare` or `key` for {@link injectSortedGroups}.
   */
  #getSorter(): { compare: Comparator<T> } | { key: (format: T) => string } {
    const sort = this.sort();
    if (typeof sort === 'function') {
      return { compare: sort };
    } else if (sort === null) {
      return { compare: () => 0 };
    }

    const key = (sort ?? 'label') as keyof T;
    return { key: (format: T) => String(format[key] ?? '') };
  }
}
