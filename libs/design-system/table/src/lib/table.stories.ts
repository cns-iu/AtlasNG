import { Type } from '@angular/core';
import {
  CheckboxCellDefinition,
  CheckboxHeaderCellDefinition,
  ChipCellDefinition,
  CodeCellDefinition,
  LinkCellDefinition,
  NumberCellDefinition,
  NumberSummaryCellDefinition,
  TextCellDefinition,
  TextHeaderCellDefinition,
  type NumberSummaryCellConfig,
} from '@atlasng/design-system/table/columns';
import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { Row, Table, TableColumn, TableSummaryPosition } from '../index';

/** Row displayed in table stories. */
interface Person extends Row {
  name: string;
  role: string;
  score: number;
  profile: string;
  source: string;
  tags: string[];
}

/** Representative story data. */
const ROWS: Person[] = [
  {
    name: 'Ada Lovelace',
    role: 'Mathematician',
    score: 1234.5,
    profile: '/people/ada',
    source: 'ada',
    tags: ['Analytical engine', 'Algorithms'],
  },
  {
    name: 'Grace Hopper',
    role: 'Computer scientist',
    score: 942,
    profile: '/people/grace',
    source: 'grace',
    tags: ['COBOL', 'Compilers', 'Navy'],
  },
  {
    name: 'Katherine Johnson',
    role: 'Mathematician',
    score: 98,
    profile: '/people/katherine',
    source: 'katherine',
    tags: ['NASA'],
  },
  {
    name: 'Margaret Hamilton',
    role: 'Software engineer',
    score: 97,
    profile: '/people/margaret',
    source: 'margaret',
    tags: ['Apollo', 'NASA'],
  },
];

/** Extended story data for demonstrating vertical scrolling. */
const MANY_ROWS: Person[] = Array.from({ length: 100 }, (_, index) => {
  const person = ROWS[index % ROWS.length];
  const rowNumber = index + 1;

  return {
    ...person,
    name: `${person.name} ${rowNumber}`,
    profile: `${person.profile}-${rowNumber}`,
    source: `${person.source}-${rowNumber}`,
  };
});

/** Default story columns. */
const COLUMNS: TableColumn<Person>[] = [
  {
    name: 'Name',
    prop: 'name',
    minWidth: 200,
    cellTemplate: TextCellDefinition,
    headerTemplate: TextHeaderCellDefinition,
    headerConfig: { align: 'start' },
  },
  {
    name: 'Role',
    prop: 'role',
    minWidth: 200,
    cellTemplate: TextCellDefinition,
    headerTemplate: TextHeaderCellDefinition,
    headerConfig: { align: 'start' },
  },
  {
    name: 'Score',
    prop: 'score',
    minWidth: 120,
    cellTemplate: NumberCellDefinition,
    headerTemplate: TextHeaderCellDefinition,
    headerConfig: { align: 'end' },
  },
  {
    name: 'Profile',
    prop: 'profile',
    minWidth: 250,
    cellTemplate: LinkCellDefinition,
    cellConfig: { labelFn: (row: Person) => `${row.name} profile` },
    headerTemplate: TextHeaderCellDefinition,
    headerConfig: { align: 'start' },
  },
  {
    name: 'Code',
    prop: 'source',
    minWidth: 200,
    cellTemplate: CodeCellDefinition,
    headerTemplate: TextHeaderCellDefinition,
    headerConfig: { align: 'start' },
  },
  {
    name: 'Tags',
    prop: 'tags',
    minWidth: 280,
    sortable: false,
    cellTemplate: ChipCellDefinition,
    headerTemplate: TextHeaderCellDefinition,
    headerConfig: { align: 'start' },
  },
];

const meta = preview.meta({
  title: 'Design System/Table',
  component: Table as Type<Table<Person>>,
  decorators: [
    moduleMetadata({
      imports: [Table],
    }),
  ],
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/gQEMLugLjweDvbsNNUVffD/AtlasNG-Design-System-Repository?node-id=7791-64814',
    },
    layout: 'padded',
  },
  args: {
    appearance: 'striped',
    rows: ROWS,
    columns: COLUMNS,
  },
  render: (args) => ({
    props: args,
    template: `<ang-table style="max-height: 20rem;" ${argsToTemplate(args)} />`,
  }),
});

/** Basic virtualized table. */
export const Default = meta.story();

/** Virtualized table with enough rows to demonstrate vertical scrolling. */
export const WithManyRows = meta.story({
  args: {
    rows: MANY_ROWS,
  },
});

/** Frozen left and right columns that stay in place while the center columns scroll horizontally. */
export const WithFrozenColumns = meta.story({
  args: {
    rows: MANY_ROWS,
    columns: COLUMNS.map((column, index, columns) => ({
      ...column,
      frozenLeft: index === 0,
      frozenRight: index === columns.length - 1,
      minWidth: 320,
    })),
  },
  render: (args) => ({
    props: args,
    template: `<ang-table style="max-height: 20rem; max-width: 50rem;" ${argsToTemplate(args)} />`,
  }),
});

/** Table with an explicit Material checkbox selection column. */
export const WithSelection = meta.story({
  args: {
    selectionType: 'checkbox',
    selected: [ROWS[0]],
    columns: [
      {
        name: 'Select',
        sortable: false,
        flexGrow: 0,
        width: 48,
        cellTemplate: CheckboxCellDefinition,
        headerTemplate: CheckboxHeaderCellDefinition,
      },
      ...COLUMNS,
    ],
  },
});

/** Table initialized with a descending score sort. */
export const WithSorting = meta.story({
  args: {
    sorts: [{ prop: 'score', dir: 'desc' }],
  },
});

/** Sortable and static headers with matching cells, using reusable logical alignment configuration. */
export const WithHeaderAlignment = meta.story({
  args: {
    columns: [
      {
        name: 'Start (sortable)',
        prop: 'name',
        minWidth: 200,
        cellTemplate: TextCellDefinition,
        cellConfig: { align: 'start' },
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'start' },
      },
      {
        name: 'Center (static)',
        prop: 'role',
        sortable: false,
        minWidth: 200,
        cellTemplate: TextCellDefinition,
        cellConfig: { align: 'center' },
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'center' },
      },
      {
        name: 'End (sortable)',
        prop: 'score',
        minWidth: 120,
        cellTemplate: NumberCellDefinition,
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'end' },
      },
    ],
  },
});

/** Columns with a content-sized score column whose header is wider than its values. */
const CONTENT_SIZED_COLUMNS: TableColumn<Person>[] = COLUMNS.map((column) =>
  column.prop === 'score' ? { ...column, name: 'Highest score', fitContent: true } : column,
);

/**
 * Content-sized (`fitContent`) columns hug their widest value, and their headers wrap to that width. Set the
 * `header-text-wrap` token to `nowrap` to keep headers on one line, for example on wide screens:
 * `@include ds.table-overrides((header-text-wrap: nowrap))`. Include it under a column's `headerClass` selector to change
 * only that column.
 */
export const WithContentSizedColumns = meta.story({
  args: {
    columns: CONTENT_SIZED_COLUMNS,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 2rem;">
        <section>
          <h2>Wrapped headers (default)</h2>
          <ang-table style="max-height: 20rem;" ${argsToTemplate(args)} />
        </section>

        <section>
          <h2>One-line headers</h2>
          <ang-table style="max-height: 20rem; --ang-table-header-text-wrap: nowrap" ${argsToTemplate(args)} />
        </section>
      </div>
    `,
  }),
});

/** Link labels supplied by static, row-property, and computed configurations. */
export const WithLinkLabels = meta.story({
  args: {
    columns: [
      {
        name: 'Static',
        prop: 'profile',
        minWidth: 200,
        cellTemplate: LinkCellDefinition,
        cellConfig: { label: 'View profile' },
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'start' },
      },
      {
        name: 'Property',
        prop: 'profile',
        minWidth: 200,
        cellTemplate: LinkCellDefinition,
        cellConfig: { labelProp: 'name' },
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'start' },
      },
      {
        name: 'Function',
        prop: 'profile',
        minWidth: 200,
        cellTemplate: LinkCellDefinition,
        cellConfig: { labelFn: (row: Person) => `Open ${row.name}` },
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'start' },
      },
    ],
  },
});

/** Row displayed in the chip cell story. */
interface DigitalObject extends Row {
  title: string;
  organs: string[];
}

/** Digital objects tagged with a varying number of organs. */
const DIGITAL_OBJECTS: DigitalObject[] = [
  {
    title: 'Whole Person Physiome',
    organs: ['Large intestine', 'Kidney', 'Liver', 'Brain', 'Fallopian tube', 'Lung', 'Thymus', 'Ureter'],
  },
  { title: 'Calcium homeostasis', organs: ['Multiple organs'] },
  { title: 'Glucose homeostasis', organs: ['Liver', 'Small intestine'] },
  { title: 'Untagged object', organs: [] },
];

/** Columns displayed in the chip cell story. */
const CHIP_COLUMNS: TableColumn<DigitalObject>[] = [
  {
    name: 'Digital object',
    prop: 'title',
    minWidth: 200,
    cellTemplate: TextCellDefinition,
    headerTemplate: TextHeaderCellDefinition,
    headerConfig: { align: 'start' },
  },
  {
    name: 'Organs',
    prop: 'organs',
    minWidth: 360,
    sortable: false,
    cellTemplate: ChipCellDefinition,
    headerTemplate: TextHeaderCellDefinition,
    headerConfig: { align: 'start' },
  },
];

/**
 * Data tags rendered as wrapping stateless chips. Rows are virtualized with a fixed height,
 * so increase `rowHeight` to fit the expected number of chip lines; additional lines scroll within the cell.
 */
export const WithChips = meta.story({
  args: {
    // The meta types args for `Person` rows, so cast the chip story rows and columns.
    rows: DIGITAL_OBJECTS as unknown as Person[],
    columns: CHIP_COLUMNS as unknown as TableColumn<Person>[],
    rowHeight: 96,
  },
  render: (args) => ({
    props: args,
    template: `<ang-table style="max-height: 30rem;" ${argsToTemplate(args)} />`,
  }),
});

/** Chips too long for their cell end in an ellipsis, and the chips after them wrap inside the cell. */
export const WithLongChips = meta.story({
  args: {
    // The meta types args for `Person` rows, so cast the chip story rows and columns.
    rows: [
      { title: 'Heart', organs: ['Cardiac muscle tissue of interatrial septum', 'Lung', 'Heart'] },
      { title: 'Respiratory system', organs: ['Lung', 'Respiratory system epithelial cell of bronchus'] },
    ] satisfies DigitalObject[] as unknown as Person[],
    columns: [
      CHIP_COLUMNS[0],
      { ...CHIP_COLUMNS[1], minWidth: 212, maxWidth: 212 },
    ] satisfies TableColumn<DigitalObject>[] as unknown as TableColumn<Person>[],
    rowHeight: 96,
  },
  render: (args) => ({
    props: args,
    template: `<ang-table style="max-height: 30rem;" ${argsToTemplate(args)} />`,
  }),
});

/** Summary row computed with default, custom, and disabled summary functions. */
export const WithSummaryRow = meta.story({
  args: {
    summaryRow: true,
    summaryPosition: 'bottom',
    columns: [
      {
        name: 'Name',
        prop: 'name',
        minWidth: 200,
        cellTemplate: TextCellDefinition,
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'start' },
        summaryFunc: (cells: string[]) => `${cells.length} people`,
      },
      {
        name: 'Role',
        prop: 'role',
        minWidth: 200,
        cellTemplate: TextCellDefinition,
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'start' },
        summaryFunc: null,
      },
      {
        name: 'Score',
        prop: 'score',
        minWidth: 120,
        cellTemplate: NumberCellDefinition,
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'end' },
        summaryTemplate: NumberSummaryCellDefinition,
      },
    ],
  },
  argTypes: {
    summaryPosition: {
      control: 'inline-radio',
      options: ['top', 'bottom'],
    },
  },
});

/** Row with a deliberately mixed value used to demonstrate number summary configuration. */
interface Measurement extends Row {
  kind: string;
  value: unknown;
}

/** One row for each kind of value the number summary distinguishes. */
const MEASUREMENTS: Measurement[] = [
  { kind: 'Number', value: 1200 },
  { kind: 'Number', value: 34.5 },
  { kind: 'Numeric string', value: '100' },
  { kind: 'Text', value: 'n/a' },
  { kind: 'Infinity', value: Infinity },
  { kind: 'NaN', value: NaN },
  { kind: 'Null', value: null },
  { kind: 'Empty string', value: '' },
];

/** Controls exposed by the number summary configuration story. */
type SummaryConfigArgs = Required<NumberSummaryCellConfig> & { summaryPosition: TableSummaryPosition };

/** Number summary over mixed values, with controls for coercion and non-finite handling. */
export const WithSummaryConfig = meta.type<{ args: SummaryConfigArgs }>().story({
  args: {
    coerce: false,
    nonFinite: 'skip',
    summaryPosition: 'bottom',
  },
  argTypes: {
    coerce: { control: 'boolean' },
    nonFinite: { control: 'inline-radio', options: ['skip', 'include'] },
    summaryPosition: { control: 'inline-radio', options: ['top', 'bottom'] },
    rows: { table: { disable: true } },
    columns: { table: { disable: true } },
  },
  render: ({ coerce, nonFinite, ...args }) => {
    const columns: TableColumn<Measurement>[] = [
      {
        name: 'Kind',
        prop: 'kind',
        minWidth: 200,
        sortable: false,
        cellTemplate: TextCellDefinition,
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'start' },
        summaryFunc: () => 'Total',
      },
      {
        name: 'Value',
        prop: 'value',
        minWidth: 120,
        sortable: false,
        cellTemplate: TextCellDefinition,
        cellConfig: { align: 'end' },
        headerTemplate: TextHeaderCellDefinition,
        headerConfig: { align: 'end' },
        summaryTemplate: NumberSummaryCellDefinition,
        summaryConfig: { coerce, nonFinite } satisfies NumberSummaryCellConfig,
      },
    ];

    return {
      props: { ...args, columns, rows: MEASUREMENTS },
      template: `
        <ang-table
          style="max-height: 30rem;"
          summaryRow
          [columns]="columns"
          [rows]="rows"
          ${argsToTemplate(args, { exclude: ['rows', 'columns'] })}
        />
      `,
    };
  },
});

/** All supported appearance variants displayed together. */
export const Appearances = meta.story({
  argTypes: {
    appearance: { table: { disable: true } },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 2rem;">
        @for (variant of ['striped', 'grid', 'vertical-rules', 'none']; track variant) {
          <section>
            <h2>{{ variant }}</h2>
            <div style="height: 16.25rem;">
              <ang-table [appearance]="variant" [rows]="rows" [columns]="columns" />
            </div>
          </section>
        }
      </div>
    `,
  }),
});

/** Row padding of the comfortable density. */
const COMFORTABLE_TOKENS = ['--ang-table-cell-top-padding: 1rem', '--ang-table-cell-bottom-padding: 1rem'].join('; ');

/**
 * The comfortable density: 1rem above and below the text in each row, instead of the default 0.75rem. Set it with
 * `@include ds.table-overrides((cell-top-padding: 1rem, cell-bottom-padding: 1rem))`. The `header-top-padding`,
 * `header-bottom-padding`, `cell-horizontal-padding`, `cell-vertical-alignment`, `header-vertical-alignment`, and
 * `summary-row-background-color` tokens change the rest of the style the same way.
 */
export const Comfortable = meta.story({
  render: (args) => ({
    props: args,
    template: `<ang-table style="max-height: 30rem; ${COMFORTABLE_TOKENS}" ${argsToTemplate(args)} />`,
  }),
});

/** Row padding of the compact density. */
const COMPACT_TOKENS = ['--ang-table-cell-top-padding: 0.5rem', '--ang-table-cell-bottom-padding: 0.5rem'].join('; ');

/**
 * The compact density, for tables that share the screen with other panes: 0.5rem above and below the text in each row,
 * and a summary row with the header's background. Chips, checkboxes, and buttons stay centered on the first line of
 * text.
 */
export const Compact = meta.story({
  args: {
    summaryRow: true,
    summaryPosition: 'bottom',
    columns: COLUMNS.map((column) => {
      switch (column.prop) {
        case 'name':
          return { ...column, summaryFunc: () => 'Total' };
        case 'score':
          return { ...column, summaryTemplate: NumberSummaryCellDefinition };
        default:
          return { ...column, summaryFunc: null };
      }
    }),
  },
  render: (args) => ({
    props: args,
    template: `<ang-table style="max-height: 30rem; ${COMPACT_TOKENS}" ${argsToTemplate(args)} />`,
  }),
});

/** Default and projected empty states displayed together. */
export const Empty = meta.story({
  argTypes: {
    rows: { table: { disable: true } },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 2rem;">
        <section>
          <h2>Default empty state</h2>
          <ang-table ${argsToTemplate(args, { exclude: ['rows'] })} [rows]="[]" />
        </section>

        <section>
          <h2>Projected empty state</h2>
          <ang-table ${argsToTemplate(args, { exclude: ['rows'] })} [rows]="[]">
            <p empty-content style="padding: 2rem; text-align: center;">No archived people.</p>
          </ang-table>
        </section>
      </div>
    `,
  }),
});
