import { argsToTemplate } from '@storybook/angular';
import { fn } from 'storybook/test';
import preview from '@atlasng/design-system/storybook/preview';
import {
  CSV_FILE_FORMAT,
  FILE_FORMATS,
  GLB_FILE_FORMAT,
  JSON_FILE_FORMAT,
  JSON_LD_GRAPH_DATA_FILE_FORMAT,
  JSON_LD_RAW_DATA_FILE_FORMAT,
  N_QUADS_FILE_FORMAT,
  N_TRIPLES_FILE_FORMAT,
  PARQUET_FILE_FORMAT,
  PDF_FILE_FORMAT,
  PNG_FILE_FORMAT,
  RDF_XML_FILE_FORMAT,
  SVG_FILE_FORMAT,
  TSV_FILE_FORMAT,
  TURTLE_FILE_FORMAT,
  YAML_FILE_FORMAT,
} from './file-formats';
import { VersionControl, type VersionControlFileFormat, type VersionControlItem } from './version-control';

/** Example versions whose available formats differ. */
const VERSIONS: readonly VersionControlItem<VersionControlFileFormat>[] = [
  {
    label: '2.3.0',
    formats: [
      TURTLE_FILE_FORMAT,
      JSON_LD_RAW_DATA_FILE_FORMAT,
      CSV_FILE_FORMAT,
      PARQUET_FILE_FORMAT,
      JSON_LD_GRAPH_DATA_FILE_FORMAT,
    ],
  },
  {
    label: '2.2.0',
    formats: [CSV_FILE_FORMAT, N_QUADS_FILE_FORMAT, N_TRIPLES_FILE_FORMAT, RDF_XML_FILE_FORMAT],
  },
  {
    label: '2.1.0',
    formats: [GLB_FILE_FORMAT, PNG_FILE_FORMAT, SVG_FILE_FORMAT],
  },
  {
    label: '2.0.0',
    formats: [CSV_FILE_FORMAT, JSON_LD_GRAPH_DATA_FILE_FORMAT, PDF_FILE_FORMAT],
  },
  {
    label: '1.0.0',
    formats: [JSON_FILE_FORMAT, TSV_FILE_FORMAT],
  },
  {
    label: '0.9.0',
    formats: [YAML_FILE_FORMAT],
  },
];

/** Version without any formats. */
const NO_DOWNLOADS_VERSION: VersionControlItem<VersionControlFileFormat> = { label: '3.0.0', formats: [] };

/** Version with every built-in format, enough to scroll the download options. */
const SCROLLABLE_VERSION: VersionControlItem<VersionControlFileFormat> = { label: '3.0.0', formats: [...FILE_FORMATS] };

/** Version whose formats are split into groups. */
const GROUPED_VERSION: VersionControlItem<VersionControlFileFormat> = {
  label: '3.0.0',
  formats: [
    [TSV_FILE_FORMAT, CSV_FILE_FORMAT, PARQUET_FILE_FORMAT],
    [TURTLE_FILE_FORMAT, JSON_LD_GRAPH_DATA_FILE_FORMAT, N_QUADS_FILE_FORMAT],
    [SVG_FILE_FORMAT, PDF_FILE_FORMAT, PNG_FILE_FORMAT],
  ],
};

const meta = preview.meta({
  component: VersionControl,
  title: 'Design System/Version Control',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=9337-37',
    },
  },
  args: {
    tagline: 'Digital object version',
    versions: VERSIONS,
    selectedVersion: VERSIONS[0],
    download: fn(),
  },
  render: (args) => ({
    props: args,
    // argsToTemplate binds function args as outputs, so bind the sort function as an input.
    template: `<ang-version-control ${argsToTemplate(args, { exclude: ['sort'] })} ${'sort' in args ? '[sort]="sort"' : ''} />`,
    styles: [`ang-version-control { max-height: 40rem; }`],
  }),
});

export const Default = meta.story();

export const NoDownloads = meta.story({
  args: {
    versions: [NO_DOWNLOADS_VERSION],
    selectedVersion: NO_DOWNLOADS_VERSION,
  },
});

export const ScrollableDownloads = meta.story({
  args: {
    versions: [SCROLLABLE_VERSION],
    selectedVersion: SCROLLABLE_VERSION,
  },
});

export const ReverseSort = meta.story({
  args: {
    sort: (a, b) => b.label.localeCompare(a.label),
  },
});

export const UnsortedFormats = meta.story({
  args: {
    sort: null,
  },
});

export const WithoutDescriptions = meta.story({
  args: {
    disableDescriptions: true,
  },
});

export const GroupedFormats = meta.story({
  args: {
    versions: [GROUPED_VERSION],
    selectedVersion: GROUPED_VERSION,
  },
});
