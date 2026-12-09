import { booleanAttribute, Component, input, output, ViewEncapsulation } from '@angular/core';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatActionList, MatListModule } from '@angular/material/list';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import type { VersionControlFileFormat } from '../version-control';

/**
 * Lists file formats as download options, with a divider between groups.
 *
 * Used by `VersionControl` for the formats of the displayed version. Choosing an option emits
 * {@link VersionControlDownloadOptions.download}; the component does not download files itself.
 */
@Component({
  selector: 'ang-version-control-download-options',
  imports: [MatActionList, MatDivider, MatIcon, MatListModule, TrackClick],
  templateUrl: './version-control-download-options.html',
  styleUrl: './version-control-download-options.scss',
  providers: [provideEventScope('download-options')],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-version-control-download-options', '[attr.aria-labelledby]': 'null' },
})
export class VersionControlDownloadOptions<T extends VersionControlFileFormat = VersionControlFileFormat> {
  /** Non-empty format groups, each in display order. */
  readonly groups = input.required<readonly (readonly T[])[]>();

  /** Hides the supporting text of every format. Defaults to `false`. */
  readonly disableDescriptions = input(false, { transform: booleanAttribute });

  /** Space-separated ids of elements labelling the list of options. */
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });

  /** Emits the file format whenever a download option is chosen. */
  readonly download = output<T>();
}
