import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { ContentBlock } from '@atlasng/content-blocks';
import { provideDefinitions } from '@atlasng/content-blocks/definitions';
import { provideDesignSystemDefinitions } from '@atlasng/content-blocks/definitions/design-system';
import { CONTENT_DOCUMENT_VERSION, ContentDocument } from '@atlasng/content-blocks/types';
import { injectMessages } from '@atlasng/core';
import { BreadcrumbItem, Breadcrumbs } from '@atlasng/design-system/buttons/breadcrumbs';
import { ContentHeader } from '@atlasng/design-system/content/content-header';
import { ContentSection } from '@atlasng/design-system/content/content-section';
import { LinkSnippet } from '@atlasng/design-system/links/link-snippet';
import {
  VersionControl,
  VersionControlFileFormat,
  VersionControlItem,
  VersionDownload,
} from '@atlasng/design-system/version-control';
import { pickDefined } from '../utils/pick-defined';
import {
  KG_EXPLORER_METADATA_VIEW_CONFIG,
  KG_EXPLORER_METADATA_VIEW_MESSAGES,
  type KgExplorerMetadataViewConfig,
  type KgExplorerMetadataViewMessages,
} from './config';
import { KG_EXPLORER_METADATA_DEFINITIONS } from './definitions';

/**
 * A titled section of the metadata page.
 *
 * The content is rendered with content blocks. Besides the design-system definitions, e.g. `ContentParagraph`, it can
 * use the {@link KG_EXPLORER_METADATA_DEFINITIONS}: `MetadataImage` and `MetadataChips`.
 */
export interface KgExplorerMetadataSection {
  /** Section heading. */
  title: string;
  /** Section content nodes, in display order. */
  content: ContentDocument['content'];
}

/** A section prepared for rendering, with its content wrapped in a content document. */
interface KgExplorerMetadataSectionView {
  /** Section heading. */
  title: string;
  /** Content document rendered in the section body. */
  document: ContentDocument;
}

/**
 * An `@atlasng/icons` icon displayed above the page title, for example a product or organ icon.
 *
 * Icons are rendered with the `@atlasng/icons` icon font as `<mat-icon fontSet="ang-icons" fontIcon="<name>">`, so the
 * application must load the `@atlasng/icons` CSS and include `provideAngIcons()` from `@atlasng/design-system/icons`.
 */
export interface KgExplorerMetadataIcon {
  /** Name of the `@atlasng/icons` icon, e.g. `'heart'` or `'kg-explorer'`. */
  name: string;
  /** Accessible label describing the icon. */
  label: string;
  /** Type of icon, which is a circle behind the icon. */
  type: 'product' | 'organ';
}

/** The data entry displayed by the metadata view, such as a knowledge graph digital object. */
export interface KgExplorerMetadata<T extends VersionControlFileFormat = VersionControlFileFormat> {
  /** Page title. */
  title: string;
  /** Sections displayed below the title, in display order. */
  sections: readonly KgExplorerMetadataSection[];
  /** URL displayed in a copyable link snippet below the title. Nothing is shown when omitted. */
  url?: string;
  /** Icons displayed above the title. */
  icons?: readonly KgExplorerMetadataIcon[];
  /** Versions and their downloadable file formats. The version selector is disabled when there are none. */
  versions?: readonly VersionControlItem<T>[];
}

/** Versions of an entry without versions, shared so the version control keeps the same list. */
const NO_VERSIONS: readonly never[] = [];

/**
 * Page layout template that displays the metadata of a single data entry, such as a knowledge graph digital object.
 *
 * The page shows breadcrumbs, icons, a title, a copyable URL, a list of sections and an always-visible version control panel.
 * Section content is rendered with content blocks; the page registers the design-system and metadata page definitions.
 * On narrow screens the version control panel follows the first section; from the medium breakpoint up it is
 * displayed in a column beside the sections.
 *
 * Headings and section options are set through {@link KgExplorerMetadataView.config}, which is merged over the
 * defaults provided with `provideKgExplorerMetadataView`. Localize the version control heading with
 * `provideKgExplorerMetadataViewMessages`, `provideKgExplorerMessages`, or the `messages` input.
 *
 * The page does not download files itself. Choosing a download option emits {@link KgExplorerMetadataView.download},
 * and the consumer performs the download.
 */
@Component({
  selector: 'ang-kg-explorer-metadata-view',
  imports: [
    Breadcrumbs,
    ContentBlock,
    ContentSection,
    LinkSnippet,
    MatIcon,
    NgTemplateOutlet,
    VersionControl,
    ContentHeader,
  ],
  templateUrl: './metadata-view.html',
  styleUrl: './metadata-view.scss',
  providers: [provideDesignSystemDefinitions(), provideDefinitions(KG_EXPLORER_METADATA_DEFINITIONS)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ang-kg-explorer-metadata-view',
  },
})
export class KgExplorerMetadataView<T extends VersionControlFileFormat = VersionControlFileFormat> {
  /** Entry to display: its title, sections, and optional URL, icons, and versions. */
  readonly metadata = input.required<KgExplorerMetadata<T>>();
  /** Breadcrumb trail displayed above the icons and title. */
  readonly breadcrumbs = input<BreadcrumbItem[]>([]);

  /**
   * Headings and section options. Omitted options use the values provided
   * with `provideKgExplorerMetadataView` and then the built-in defaults.
   */
  readonly config = input<KgExplorerMetadataViewConfig>({});

  /** Text of this metadata view. Takes precedence over provided messages. */
  readonly messages = input<Partial<KgExplorerMetadataViewMessages>>({});

  /** Selected version. Defaults to the first version. */
  readonly selectedVersion = model<VersionControlItem<T> | undefined>();
  /** Emits the version and file format whenever a download option is chosen. */
  readonly download = output<VersionDownload<T>>();

  /** Defaults provided with `provideKgExplorerMetadataView`, with the built-in defaults applied. */
  private readonly defaults = KG_EXPLORER_METADATA_VIEW_CONFIG.inject();

  /** The {@link config} input merged over the provided defaults. */
  protected readonly resolvedConfig = computed(() => ({ ...this.defaults, ...pickDefined(this.config()) }));

  /** Resolved text. The deprecated `versionControlTagline` option takes precedence over all messages while set. */
  protected readonly resolvedMessages = injectMessages(KG_EXPLORER_METADATA_VIEW_MESSAGES, {
    overrides: () => ({
      ...this.messages(),
      versionControlTagline: this.resolvedConfig().versionControlTagline ?? this.messages().versionControlTagline,
    }),
  });

  /** Versions of the entry. */
  protected readonly versions = computed(() => this.metadata().versions ?? NO_VERSIONS);

  /** Sections with their content wrapped in content documents, created once per metadata change. */
  protected readonly sectionViews = computed(() =>
    this.metadata().sections.map((section): KgExplorerMetadataSectionView => ({
      title: section.title,
      document: { version: CONTENT_DOCUMENT_VERSION, content: section.content },
    })),
  );
  /** First section, displayed before the version control panel on narrow screens. */
  protected readonly firstSection = computed(() => this.sectionViews()[0]);
  /** Sections displayed after the version control panel on narrow screens. */
  protected readonly remainingSections = computed(() => this.sectionViews().slice(1));
}
