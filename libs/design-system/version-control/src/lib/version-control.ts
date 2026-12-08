import { Component, computed, inject, input, model, output, ViewEncapsulation } from '@angular/core';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSelect } from '@angular/material/select';
import { provideEventScope, TrackChange, TrackClick } from '@atlasng/analytics';
import { IdGenerator } from '@atlasng/common';
import { injectMessages } from '@atlasng/core';
import { Heading } from '@atlasng/design-system/content/heading';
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
  /** File formats available for this version, in display order. */
  formats: T[];
}

/** A file format offered for download. */
export interface VersionControlFileFormat {
  /** Displayed file format. */
  label: string;
  /** Supporting text displayed under the file format. Nothing is shown when it is empty. */
  description: string;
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
    Heading,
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

  /** Heading level of the tagline. Defaults to 2. */
  readonly headingLevel = input(2);

  /** Selected version. Defaults to the first version, and is ignored when it is not one of {@link versions}. */
  readonly selectedVersion = model<VersionControlItem<T> | undefined>();

  /** Text of this version control. Takes precedence over provided messages. */
  readonly messages = input<Partial<VersionControlMessages>>({});

  /** Emits the version and file format whenever a download option is chosen. */
  readonly download = output<VersionDownload<T>>();

  /**
   * Version shown and used for downloads: {@link selectedVersion} while it is one of {@link versions}, otherwise the
   * first version, so a stale selection never outlives a change to `versions`.
   */
  protected readonly activeVersion = computed(() => {
    const versions = this.versions();
    const selected = this.selectedVersion();
    return selected && versions.includes(selected) ? selected : versions[0];
  });

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(VERSION_CONTROL_MESSAGES, {
    overrides: this.messages,
  });

  /** Id of the tagline, labelling the version selector group. */
  protected readonly taglineId = inject(IdGenerator).getId('ang-version-control--tagline');

  /** Id of the download options heading, labelling the download list. */
  protected readonly downloadHeadingId = inject(IdGenerator).getId('ang-version-control--download-heading');
}
