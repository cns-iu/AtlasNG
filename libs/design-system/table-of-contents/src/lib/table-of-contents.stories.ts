import { moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { TableOfContents, TableOfContentsItem } from './table-of-contents';

const items: TableOfContentsItem[] = [
  { tagline: 'Page Title (Generally hidden)', level: 2, anchor: 'overview' },
  { tagline: 'Data sources', level: 2, anchor: 'data-sources' },
  { tagline: 'Methods', level: 3, anchor: 'methods' },
  { tagline: 'Sample preparation', level: 4, anchor: 'sample-preparation' },
  { tagline: 'Data processing', level: 5, anchor: 'data-processing' },
  { tagline: 'Quality checks', level: 6, anchor: 'quality-checks' },
  { tagline: 'Results', level: 2, anchor: 'results' },
  { tagline: 'Limitations', level: 3, anchor: 'limitations' },
  { tagline: 'References', level: 2, anchor: 'references' },
];

const meta = preview.meta({
  component: TableOfContents,
  title: 'Design System/Table of Contents',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=2571-207',
    },
  },
  decorators: [
    moduleMetadata({
      imports: [TableOfContents],
    }),
  ],
  args: { items },
});

export const Default = meta.story();

export const ActiveItem = meta.story({
  args: { activeItem: items[2] },
});

const longItems: TableOfContentsItem[] = [
  { tagline: 'Overview', level: 2, anchor: 'overview' },
  { tagline: 'Single-cell RNA sequencing data processing and quality control', level: 2, anchor: 'processing' },
  { tagline: 'Spatial transcriptomics alignment to the reference coordinate system', level: 4, anchor: 'alignment' },
  { tagline: 'References', level: 2, anchor: 'references' },
];

export const LongEntries = meta.story({
  args: { items: longItems, activeItem: longItems[1] },
});
