import { TextLink } from '@atlasng/design-system/links/text-link';
import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { DescriptionList } from './description-list';

/** One label and value pair. */
interface DescriptionListItem {
  /** Label shown in the first column. */
  label: string;
  /** Value shown in the second column. */
  value: string;
  /** Link for the value, if any. */
  href?: string;
}

/** Story args. */
interface DescriptionListArgs {
  /** Rows to render. */
  items: DescriptionListItem[];
}

const GLOSSARY: DescriptionListItem[] = [
  {
    label: 'Collection',
    value: 'A versioned set of WPP data in the Knowledge Graph; the WPP collection is built from all WPP tables.',
  },
  {
    label: 'Content delivery network (CDN)',
    value: 'The network of servers that delivers WPP data product files.',
  },
  {
    label: 'Data product',
    value:
      'A file derived from the WPP tables for reuse, such as a CSV, JSON or linked-data export, served from the CDN.',
  },
  { label: 'Effector', value: 'The anatomical structure or cell that carries out a Process.' },
  {
    label: 'Human Reference Atlas (HRA)',
    value:
      'A comprehensive, high-resolution, three-dimensional, multiscale atlas of all the cells in the healthy human ' +
      'body. It provides standard terminologies and data structures for describing specimens, biological ' +
      'structures, and spatial positions linked to existing ontologies.',
  },
  { label: 'KG Explorer', value: 'The WPP app for browsing the Knowledge Graph.' },
];

const TEMPLATE = `
  <dl angDescriptionList>
    @for (item of items; track $index) {
      <div>
        <dt>{{ item.label }}</dt>
        <dd>
          @if (item.href) {
            <a angTextLink [href]="item.href" target="_blank">{{ item.value }}</a>
          } @else {
            {{ item.value }}
          }
        </dd>
      </div>
    }
  </dl>
`;

const meta: Meta<DescriptionListArgs> = {
  title: 'Design System/Description List',
  args: {
    items: GLOSSARY,
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Rows to render, each with a `label`, a `value`, and an optional `href`.',
    },
  },
  decorators: [
    moduleMetadata({
      imports: [DescriptionList, TextLink],
    }),
  ],
  render: (args) => ({
    props: args,
    template: TEMPLATE,
  }),
};

export default meta;
type Story = StoryObj<DescriptionListArgs>;

export const Default: Story = {};

/** Values that link elsewhere. */
export const Links: Story = {
  args: {
    items: [
      { label: 'Organ', value: 'Large Intestine' },
      {
        label: 'Source publication',
        value: 'doi.org/10.1016/j.cell.2022.12.028',
        href: 'https://doi.org/10.1016/j.cell.2022.12.028',
      },
      { label: 'Dataset', value: 'hubmapconsortium.org', href: 'https://hubmapconsortium.org' },
    ],
  },
};

/** Long labels and values without spaces wrap instead of overflowing. */
export const LongContent: Story = {
  args: {
    items: [
      {
        label: 'A very long label that takes several lines in the label column',
        value: 'A short value.',
      },
      {
        label: 'Identifier',
        value: 'https://purl.humanatlas.io/collection/hra-api-v2.4/ontology/ASCTB-TEMP_cell_type_with_a_long_name',
      },
      { label: 'Checksum', value: 'b1946ac92492d2347c6235b4d2611184e7b6a3f9c2d1e0f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2' },
    ],
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 480px;">${TEMPLATE}</div>`,
  }),
};

/** A compact list for panels and popups, set through the `description-list` tokens. */
export const Compact: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div
        style="
          max-width: 480px;
          --ang-description-list-cell-padding: 4px 16px;
          --ang-description-list-label-column-width: fit-content(50%);
          --ang-description-list-text-font: var(--mat-sys-body-medium-font);
          --ang-description-list-text-line-height: var(--mat-sys-body-medium-line-height);
          --ang-description-list-text-size: var(--mat-sys-body-medium-size);
          --ang-description-list-text-tracking: var(--mat-sys-body-medium-tracking);
          --ang-description-list-text-weight: var(--mat-sys-body-medium-weight);
        "
      >
        ${TEMPLATE}
      </div>
    `,
  }),
};
