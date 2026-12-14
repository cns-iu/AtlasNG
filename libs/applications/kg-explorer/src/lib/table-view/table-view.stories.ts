import { omitUndefined } from '@atlasng/core';
import type { Type } from '@angular/core';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { Footer, FooterAction, FooterLogo } from '@atlasng/design-system/footer';
import { SkipLinkTarget } from '@atlasng/design-system/links/skip-link';
import type { Row, TableColumn } from '@atlasng/design-system/table';
import {
  CSV_FILE_FORMAT,
  JSON_FILE_FORMAT,
  JSON_LD_FILE_FORMAT,
  JSON_LD_GRAPH_DATA_FILE_FORMAT,
  N_QUADS_FILE_FORMAT,
  PARQUET_FILE_FORMAT,
  TURTLE_FILE_FORMAT,
  type VersionControlFileFormat,
} from '@atlasng/design-system/version-control';
import {
  HeaderShell,
  HeaderShellAction,
  type HeaderShellNavigationItem,
  NavigationContainer,
} from '@atlasng/design-system/header-shell';
import { type Args, argsToTemplate, moduleMetadata } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import type { KgExplorerFilter } from '../models';
import {
  kgExplorerChipColumn,
  kgExplorerDateColumn,
  kgExplorerLinkColumn,
  kgExplorerNumberColumn,
  kgExplorerTextColumn,
} from '../utils/columns';
import type { KgExplorerTableViewConfig } from './config';
import { KgExplorerTableView } from './table-view';

/** Digital object used by the white-label sample data. */
interface SampleItem extends Row {
  /** Unique identifier of the digital object. */
  id: string;
  /** Human-readable title shown as the row link. */
  title: string;
  /** Link to the digital object's page. */
  url: string;
  /** Digital object type. */
  type: string;
  /** Tags associated with the digital object, such as organs. */
  tags: string[];
  /** Number of cell types described by the digital object. */
  cellTypeCount: number;
  /** Number of biomarkers described by the digital object. */
  biomarkerCount: number;
  /** Date the digital object was last modified, formatted as `YYYY-MM`. */
  lastModified: string;
  /** File formats the digital object can be downloaded in. */
  formats: VersionControlFileFormat[];
}

/** Titles used to generate the white-label sample rows. */
const SAMPLE_TITLES = [
  'Lorem Ipsum Dolor Sit Amet',
  'Dolor Sit Amet Consectetur Adipiscing Elit Lorem Ipsum Dolor',
  'Title of Digital Object Lorem Ipsum Dolor Sit Amet Consectetur Adipiscing Elit Lorem Ipsum',
  'Title of Digital Object Lorem Ipsum Dolor Sit Amet Consectetur Adipiscing Elit',
  'Lorem Ipsum Dolor Sit Amet Consectetur Adipiscing Elit Lorem Ipsum',
  'Consectetur Adipiscing Elit Lorem Ipsum Dolor Sit Amet',
  'Title of Digital Object Lorem Ipsum Dolor Sit Amet',
  'Title of Digital Object Consectetur Adipiscing Elit',
  'Elit Lorem Ipsum Dolor Sit Amet Consectetur Adipiscing',
  'Ipsum Dolor Sit Amet Consectetur Adipiscing Elit',
  'Lorem Ipsum Dolor Sit Amet Consectetur',
  'Sit Amet Consectetur Adipiscing Elit Lorem Ipsum',
  'Title of Digital Object',
  'Title of Digital Object Lorem Ipsum Dolor',
  'Title of Digital Object Lorem Ipsum Dolor Sit Amet Consectetur',
];

/** Digital object types cycled through the sample rows. */
const SAMPLE_TYPES = ['Dataset', 'Reference organ', 'Collection', 'Illustration', 'Ontology'];

/** Tag sets cycled through the sample rows. */
const SAMPLE_TAGS = [['Kidney', 'Heart', 'Lung'], ['Skin'], ['Liver', 'Spleen'], ['Brain', 'Eye', 'Lung', 'Pancreas']];

/** Download format sets cycled through the sample rows: several formats, one format, and enough formats to scroll. */
const SAMPLE_FORMATS = [
  [CSV_FILE_FORMAT, JSON_FILE_FORMAT, JSON_LD_FILE_FORMAT],
  [CSV_FILE_FORMAT],
  [
    CSV_FILE_FORMAT,
    JSON_FILE_FORMAT,
    JSON_LD_FILE_FORMAT,
    JSON_LD_GRAPH_DATA_FILE_FORMAT,
    N_QUADS_FILE_FORMAT,
    TURTLE_FILE_FORMAT,
    PARQUET_FILE_FORMAT,
  ],
];

/** White-label sample rows that mirror the Figma content of the table view. */
const SAMPLE_ITEMS: SampleItem[] = SAMPLE_TITLES.map((title, index) => ({
  id: `digital-object-${index + 1}`,
  title,
  url: `https://example.com/digital-objects/${index + 1}`,
  type: SAMPLE_TYPES[index % SAMPLE_TYPES.length],
  tags: SAMPLE_TAGS[index % SAMPLE_TAGS.length],
  cellTypeCount: (index * 37 + 12) % 1000,
  biomarkerCount: (index * 53 + 7) % 1000,
  lastModified: `2026-${String((index % 12) + 1).padStart(2, '0')}`,
  formats: SAMPLE_FORMATS[index % SAMPLE_FORMATS.length],
}));

/** Sample columns that mirror the Figma table view, keyed by the prefix of their width controls. */
const SAMPLE_COLUMNS_BY_KEY = {
  title: kgExplorerLinkColumn<SampleItem>('Title', 'url', { labelProp: 'title' }),
  type: kgExplorerTextColumn<SampleItem>('Type', 'type'),
  organs: kgExplorerChipColumn<SampleItem>('Organs', 'tags'),
  cellTypes: kgExplorerNumberColumn<SampleItem>('#Cell types', 'cellTypeCount'),
  biomarkers: kgExplorerNumberColumn<SampleItem>('#Biomarkers', 'biomarkerCount'),
  lastModified: kgExplorerDateColumn<SampleItem>('Last modified', 'lastModified'),
};

/** Sample columns with the prefixes of their width controls. */
const SAMPLE_COLUMN_ENTRIES = Object.entries(SAMPLE_COLUMNS_BY_KEY) as [
  keyof typeof SAMPLE_COLUMNS_BY_KEY,
  TableColumn<SampleItem>,
][];

/** Story-only args setting each sample column's minimum and maximum width, such as `titleMinWidth`. */
type ColumnWidthArgs = Partial<Record<`${keyof typeof SAMPLE_COLUMNS_BY_KEY}${'Min' | 'Max'}Width`, number>>;

/** Column width args with the sample columns' widths; columns that fit their content have none. */
const COLUMN_WIDTH_DEFAULTS: ColumnWidthArgs = Object.fromEntries(
  SAMPLE_COLUMN_ENTRIES.filter(([, column]) => !column.fitContent).flatMap(([key, column]) => [
    [`${key}MinWidth`, column.minWidth],
    [`${key}MaxWidth`, column.maxWidth],
  ]),
);

/** Names of the column width args, kept out of the table view's inputs. */
const COLUMN_WIDTH_ARGS = Object.keys(COLUMN_WIDTH_DEFAULTS);

/** Row densities the density control previews. */
type Density = 'default' | 'comfortable' | 'compact';

/** Padding on each side of every cell that the cell spacing control previews. */
type CellSpacing = '16px' | '12px' | '8px';

/** Story-only args previewing the table at another density and cell spacing. */
interface SpacingArgs {
  /** Row density of the table. */
  density?: Density;
  /** Padding on each side of every cell. */
  cellSpacing?: CellSpacing;
}

/** Padding above and below each row's text per density. The default comes from the table view's tokens. */
const DENSITY_PADDING: Record<Density, string | undefined> = {
  default: undefined,
  comfortable: '16px',
  compact: '8px',
};

/**
 * Builds the inline style that sets the table view's padding tokens for a density and cell spacing.
 *
 * @param density Selected density.
 * @param cellSpacing Selected padding on each side of every cell.
 * @returns Token declarations, or an empty string for the table view's default padding.
 */
function spacingStyle(density: Density | undefined, cellSpacing: CellSpacing | undefined): string {
  const padding = density && DENSITY_PADDING[density];
  return [
    padding &&
      `--ang-kg-explorer-table-view-cell-top-padding: ${padding}; --ang-kg-explorer-table-view-cell-bottom-padding: ${padding};`,
    cellSpacing && `--ang-kg-explorer-table-view-cell-horizontal-padding: ${cellSpacing};`,
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * Applies the story's width controls to the sample columns. A cleared control
 * removes that limit.
 *
 * @param args Story args holding the column width controls.
 * @returns Sample columns with the controlled minimum and maximum widths.
 */
function sampleColumnsFor(args: ColumnWidthArgs): TableColumn<SampleItem>[] {
  return SAMPLE_COLUMN_ENTRIES.map(([key, column]) => {
    const minWidth = args[`${key}MinWidth`];
    const maxWidth = args[`${key}MaxWidth`];
    const sized = { ...column };
    delete sized.minWidth;
    delete sized.maxWidth;
    return {
      ...sized,
      ...omitUndefined({ minWidth, maxWidth }),
    };
  });
}

/** Type and Organ filters for the sample rows, with options derived from the rows. */
const SAMPLE_FILTERS: KgExplorerFilter<SampleItem>[] = [
  { id: 'type', label: 'Type', field: 'type', disableSearch: true },
  { id: 'organ', label: 'Organ', field: 'tags' },
];

/**
 * Reads the download formats of a sample row.
 *
 * @param item Sample row.
 * @returns The file formats the row can be downloaded in.
 */
function sampleFormatsFor(item: SampleItem): readonly VersionControlFileFormat[] {
  return item.formats;
}

/** {@link SAMPLE_CONFIG} without downloads. */
const SAMPLE_CONFIG_WITHOUT_DOWNLOAD: KgExplorerTableViewConfig<SampleItem> = {
  pageHeading: 'Knowledge Graph Explorer',
  filterOptions: {
    breadcrumbs: [{ name: 'Home', command: '/' }, { name: 'Page', command: '/page' }, { name: 'App' }],
    filtersHeading: 'Product Label',
    filtersDescription: 'Supporting text here, if needed, but make it short and straightforward',
    viewToggleOptions: [
      { value: 'default', label: 'Default' },
      { value: 'comfortable', label: 'Comfortable' },
      { value: 'compact', label: 'Compact' },
    ],
    viewSettings: [
      {
        id: 'view',
        label: 'View as',
        options: [
          { value: 'table', label: 'Table' },
          { value: 'cards', label: 'Cards' },
        ],
      },
      {
        id: 'sort',
        label: 'Sort by',
        options: [
          { value: 'title', label: 'Title' },
          { value: 'lastModified', label: 'Last modified' },
        ],
      },
      {
        id: 'group',
        label: 'Group by',
        options: [
          { value: 'type', label: 'Type' },
          { value: 'organ', label: 'Organ' },
        ],
      },
    ],
  },
};

/** Full filter drawer configuration shared by every story: breadcrumbs, heading, view options, and view settings. */
const SAMPLE_CONFIG: KgExplorerTableViewConfig<SampleItem> = {
  ...SAMPLE_CONFIG_WITHOUT_DOWNLOAD,
  downloadFormats: sampleFormatsFor,
};

/** Primary navigation of the sample application header. */
const NAVIGATION_ITEMS: HeaderShellNavigationItem[] = [
  { id: 'kg-explorer', label: 'Knowledge Graph Explorer' },
  { id: 'about', label: 'About' },
];

/**
 * Builds the table view template below the application header, whose action
 * slot holds the filter toggle.
 *
 * @param args Story args.
 * @param content Content projected into the table view.
 * @returns Story template.
 */
function explorerTemplate(args: Args, content = ''): string {
  return `
    <ang-header-shell
      logoSrc="assets/illustration-placeholder.svg"
      localNavigation="true"
      [navigationItems]="navigationItems"
      [localNavigationExpanded]="navigation.leftMenuOpen()"
      (localNavigationClick)="navigation.toggleLocalNavigation()"
      (appsMenuClick)="navigation.toggleAppsMenu()"
    >
      <button
        matIconButton
        angHeaderShellAction
        type="button"
        class="ang-kg-explorer-filter-toggle--button"
        matTooltip="Filters"
        [attr.aria-label]="'Filters'"
        [attr.aria-expanded]="explorer.filtersOpen()"
        (click)="explorer.filtersOpen.update((open) => !open)"
      >
        <mat-icon fontIcon="tune" />
      </button>
    </ang-header-shell>

    <ang-navigation-container [leftNavigationItems]="navigationItems" #navigation>
      <main angSkipLinkTarget class="explorer-main">
        <ang-kg-explorer-table-view
          style="${spacingStyle(args['density'], args['cellSpacing'])}"
          ${argsToTemplate(args, { exclude: [...COLUMN_WIDTH_ARGS, 'density', 'cellSpacing'] })}
          #explorer
        >
          ${content}
        </ang-kg-explorer-table-view>
      </main>
    </ang-navigation-container>
  `;
}

/** Styles that fit the table view into the height below the header. */
const EXPLORER_STYLES = [
  `ang-header-shell img { height: 100%; }`,
  `.explorer-main { display: flex; flex: 1; flex-direction: column; min-height: 0; }`,
  `.ang-kg-explorer-table-view { flex: 1; min-height: 0; }`,
  `.ang-footer {z-index: 3;}`,
];

/** Story-only args: the column width, density, and cell spacing controls. The component supplies the rest. */
type StoryArgs = ColumnWidthArgs & SpacingArgs;

/**
 * Renders the table view with the sample columns sized by the width controls.
 *
 * @param args Story args.
 * @param content Content projected into the table view.
 * @returns Story props, template, and styles.
 */
function renderExplorer(args: Args, content = '') {
  return {
    props: { ...args, columns: sampleColumnsFor(args), navigationItems: NAVIGATION_ITEMS },
    template: explorerTemplate(args, content),
    styles: EXPLORER_STYLES,
  };
}

const meta = preview.type<{ args: StoryArgs }>().meta({
  component: KgExplorerTableView as Type<KgExplorerTableView<SampleItem>>,
  title: 'Applications/KG Explorer/Table View',
  decorators: [
    moduleMetadata({
      imports: [
        Footer,
        FooterAction,
        FooterLogo,
        HeaderShell,
        HeaderShellAction,
        MatButton,
        NavigationContainer,
        MatIconModule,
        MatButtonModule,
        MatTooltip,
        SkipLinkTarget,
      ],
    }),
  ],
  parameters: {
    layout: 'fullscreen',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=8695-21',
    },
  },
  args: {
    items: SAMPLE_ITEMS,
    columns: Object.values(SAMPLE_COLUMNS_BY_KEY),
    filters: SAMPLE_FILTERS,
    filtersOpen: false,
    config: { ...SAMPLE_CONFIG, downloadFormats: sampleFormatsFor },
    viewSettingValues: { view: 'table' },
    density: 'default',
    cellSpacing: '8px',
    ...COLUMN_WIDTH_DEFAULTS,
  },
  argTypes: {
    density: {
      control: 'inline-radio',
      options: ['default', 'comfortable', 'compact'],
      description: "Padding above and below each row's text: 12px, 16px, or 8px.",
    },
    cellSpacing: {
      control: 'inline-radio',
      options: ['16px', '12px', '8px'],
      description: 'Padding on each side of every cell. KG Explorer uses 8px.',
    },
    download: { action: 'download' },
    resetView: { action: 'resetView' },
    columns: { control: false },
    ...Object.fromEntries(
      COLUMN_WIDTH_ARGS.map((name) => [
        name,
        { control: { type: 'number', min: 0, step: 4 }, table: { category: 'Column widths' } },
      ]),
    ),
  },
  render: (args) => renderExplorer(args),
});

export const Default = meta.story();

export const Demo = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Viewing 15 of 15', { ignore: '.cdk-visually-hidden' })).toBeVisible();

    await userEvent.type(canvas.getByRole('combobox', { name: 'Search' }), 'consectetur');
    await waitFor(() =>
      expect(canvas.getByText(/^Viewing \d+ of 15$/, { ignore: '.cdk-visually-hidden' })).not.toHaveTextContent(
        'Viewing 15 of 15',
      ),
    );

    const [downloadButton] = canvas.getAllByRole('button', { name: /^Choose download format for / });
    await userEvent.click(downloadButton);
    const menu = await within(document.body).findByRole('menu');
    // The menu panel fades in from opacity 0, so wait for its enter animation.
    await waitFor(() => expect(within(menu).getByRole('menuitem', { name: /CSV/ })).toBeVisible());
    await userEvent.keyboard('{Escape}');
  },
});

export const Dark = meta.story({
  globals: {
    theme: 'WPP Dark',
  },
});

export const ExtraLargeFilterBreakpoint = meta.story({
  args: {
    config: {
      ...SAMPLE_CONFIG,
      filtersDockBreakpoint: 'x-large',
    },
  },
});

export const NoResults = meta.story({
  args: {
    search: 'no matching digital object',
    filterSelections: { organ: [{ label: 'Kidney' }] },
  },
});

export const FewResults = meta.story({
  args: {
    items: SAMPLE_ITEMS.slice(0, 3),
  },
});

/** Organ tag longer than the filter menu's width. */
const LONG_TAG = 'Cardiac muscle tissue of interatrial septum';

export const LongFilterSelection = meta.story({
  args: {
    items: SAMPLE_ITEMS.map((item, index) => (index % 3 === 0 ? { ...item, tags: [...item.tags, LONG_TAG] } : item)),
    filtersOpen: true,
    filterSelections: { organ: [{ label: LONG_TAG }] },
  },
});

export const WithoutDownload = meta.story({
  args: {
    config: SAMPLE_CONFIG_WITHOUT_DOWNLOAD,
  },
});

export const ReverseDownloadFormatsSort = meta.story({
  args: {
    config: {
      ...SAMPLE_CONFIG,
      downloadFormats: sampleFormatsFor,
      downloadFormatsSort: (a, b) => b.label.localeCompare(a.label),
    },
  },
});

export const WithoutDownloadDescriptions = meta.story({
  args: {
    config: { ...SAMPLE_CONFIG, downloadFormats: sampleFormatsFor, disableDownloadDescriptions: true },
  },
});

export const GroupedDownloadFormats = meta.story({
  args: {
    config: {
      ...SAMPLE_CONFIG,
      downloadFormats: [
        [PARQUET_FILE_FORMAT, CSV_FILE_FORMAT, JSON_FILE_FORMAT],
        [TURTLE_FILE_FORMAT, JSON_LD_FILE_FORMAT, N_QUADS_FILE_FORMAT],
      ],
    },
  },
});

export const WithFooter = meta.story({
  args: {
    items: SAMPLE_ITEMS,
  },
  render: (args) =>
    renderExplorer(
      args,
      `
        <ang-footer logoSrc="assets/illustration-placeholder.svg" organization="Organization">
          <a angFooterAction matButton>Privacy</a>
          <a angFooterAction matButton>Accessibility</a>
        </ang-footer>
      `,
    ),
  play: async ({ canvas }) => {
    const footer = canvas.getByRole('contentinfo');
    // Scroll through the table to the footer after the last row.
    footer.scrollIntoView({ behavior: 'smooth', block: 'end' });
    await expect(footer).toBeVisible();
  },
});
