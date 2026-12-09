# @atlasng/kg-explorer

White-label knowledge graph explorer, built from AtlasNG design-system components and Angular Material. It provides two page bodies: the [table view](#table-view), which lists digital objects, and the [metadata view](#metadata-view), which shows one of them.

The library is in early development; its public API may still change. The header and footer shells are not included.

## Table view

`ang-kg-explorer-table-view` combines a filter menu with a searchable, sortable results table and per-row downloads.

### Usage

```ts
import { Component } from '@angular/core';
import { CSV_FILE_FORMAT, JSON_FILE_FORMAT } from '@atlasng/design-system/version-control';
import {
  KgExplorerTableView,
  kgExplorerLinkColumn,
  kgExplorerNumberColumn,
  kgExplorerTextColumn,
  type KgExplorerDownloadRequest,
  type KgExplorerTableViewConfig,
} from '@atlasng/kg-explorer';

interface Dataset {
  name: string;
  url: string;
  organ: string;
  cellCount: number;
}

@Component({
  imports: [KgExplorerTableView],
  template: `
    <ang-kg-explorer-table-view [items]="items" [columns]="columns" [config]="config" (download)="onDownload($event)" />
  `,
})
export class ExplorerPage {
  readonly items: Dataset[] = [];

  readonly columns = [
    kgExplorerLinkColumn<Dataset>('Dataset', 'url', { labelProp: 'name' }),
    kgExplorerTextColumn<Dataset>('Organ', 'organ'),
    kgExplorerNumberColumn<Dataset>('#Cells', 'cellCount'),
  ];

  readonly config: KgExplorerTableViewConfig<Dataset> = {
    searchSuggestionField: 'name',
    downloadFormats: [CSV_FILE_FORMAT, JSON_FILE_FORMAT],
  };

  onDownload({ item, format }: KgExplorerDownloadRequest<Dataset>): void {
    // Start the download of `item` in `format`.
  }
}
```

Give the table view a height (for example, fill the page below your header) and apply an AtlasNG theme such as the WPP theme. The theme should follow the user's system color scheme by default.

### Layout

| Area          | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Filter menu   | Shows, each only when set, the breadcrumbs, heading, and description of `filterOptions`, a "Customize view" section built from its `viewToggleOptions` and `viewSettings`, and an `ang-multi-select-filter` for each entry of `filters`. Docked on the left from `filtersDockBreakpoint` (the large breakpoint, 1280px, by default) up; below that it is a drawer opened and closed through `[(filtersOpen)]` and the [filter toggle](#filter-toggle). |
| Results table | Search bar with autocomplete, "Viewing X of Y" counter, and sortable `ang-table`, all inside an `ang-scroll-area` together with the end-of-results indicator and any table end content. The no-results indicator replaces empty rows.                                                                                                                                                                                                                  |
| Padding       | Around the search bar and the table: 20px below 960px, and 32px from there up.                                                                                                                                                                                                                                                                                                                                                                         |

Text links, such as the cells of `kgExplorerLinkColumn` columns, use the theme's `primary` color. Set `--ang-kg-explorer-table-view-link-color` to change it.

Filter labels in the filter menu also use `primary`. Set `--ang-kg-explorer-filter-drawer-filter-label-color` to change them.

The filter menu is 320px wide, or the full width on narrower screens, and long filter chips are truncated to fit. Set `--ang-kg-explorer-table-view-drawer-width` to change its width.

Table rows have 12px of padding above and below their text, the Default density, and cells have 8px on each side. Set `--ang-kg-explorer-table-view-cell-top-padding` and `--ang-kg-explorer-table-view-cell-bottom-padding` to change the row density, for example to 16px for Comfortable or 8px for Compact. Set `--ang-kg-explorer-table-view-cell-horizontal-padding` to change the cell spacing.

### Data and columns

- `items` takes any row type, and `columns` (required) sets which properties the table shows. There are no built-in default columns.
- Build columns with the generic helpers, which apply the Figma column widths and cell types: `kgExplorerLinkColumn(name, prop, { labelProp | labelFn | label })`, `kgExplorerTextColumn`, `kgExplorerChipColumn` (one chip per array value, unsortable), `kgExplorerNumberColumn`, and `kgExplorerDateColumn`. Each takes optional `TableColumn` overrides as its last argument, and you can mix in plain `TableColumn` objects. Create the array once and reuse it, because the table caches cell templates by column identity.
- Column sizing: link and chip columns grow, close to the Figma table. Growing columns start at their minimum width and share the remaining width equally, each stopping at its maximum: link 200–640px and chip 144–212px. Text, number, and date columns hug their widest value (`fitContent`), and their headers wrap to that width, so use text columns for short values such as types. To keep a header on one line, for example on wide screens, give its column a `headerClass` and set `header-text-wrap: nowrap` with `ds.table-overrides` on that class. When the minimum widths don't fit, the table scrolls sideways. Change a column with `minWidth` or `maxWidth` in its overrides, for example `kgExplorerLinkColumn('Title', 'url', { labelProp: 'title' }, { minWidth: 140, maxWidth: 336 })`. `flexGrow: 0` keeps a column at its `width`.
- `filters` takes `KgExplorerFilter` definitions, and `[(filterSelections)]` holds the selected options of each filter, keyed by filter `id`. The drawer's "Clear filters" button resets the selections, and clearing the results from the no-results indicator resets the selections and the search term.

### Filters

```ts
filters: KgExplorerFilter<Dataset>[] = [
  { id: 'organ', label: 'Organ', field: 'organ' },
  { id: 'size', label: 'Size', options: SIZE_OPTIONS, matches: (row, selected) => selected.some((size) => inRange(row, size)) },
];
```

| Property        | Description                                                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `id`, `label`   | Key of the filter in `filterSelections`, and the name on its button.                                                        |
| `field`         | Row key, or function returning a row's value or values. A row matches when it has the label of a selected option.           |
| `matches`       | `(row, selected) => boolean`, used instead of the `field` comparison.                                                       |
| `options`       | Options of the filter. When omitted, the distinct `field` values of `items` are listed with their row counts.               |
| `disableSearch` | Hides the search field of the filter's list.                                                                                |
| `searchLabel`   | Label of the search field of the filter's list, such as "Search organs". Defaults to the search list's message.             |
| `dialogTitle`   | Title of the filter's full-screen list below 960px, such as "Organ filters". Defaults to the multi-select filter's message. |
| `count`         | Number shown by the filter's counter. Defaults to the number of options.                                                    |

- A row is shown when it matches every filter that has a selection; within one filter, any selected option is enough.
- Filtering is applied by the search after the index is built, so changing a selection does not rebuild the index, and suggestions only come from rows that pass the filters. "Viewing X of Y" counts against all `items`.
- Derived option counts are the number of `items` with that value. They do not change with the search term or other filters.
- A filter without `field` and `matches` does not narrow the rows. Read `filterSelections` and pass the matching `items` yourself, for example when filtering on a server.

### Filter toggle

The filter drawer has no built-in trigger. Add a button that toggles `[(filtersOpen)]`, for example in the action slot of `ang-header-shell` from `@atlasng/design-system/header-shell`:

```html
<ang-header-shell logoSrc="assets/logo.svg">
  <button
    matIconButton
    angHeaderShellAction
    type="button"
    matTooltip="Filters"
    aria-label="Filters"
    [attr.aria-expanded]="explorer.filtersOpen()"
    (click)="explorer.filtersOpen.update((open) => !open)"
  >
    <mat-icon fontIcon="tune" />
  </button>
</ang-header-shell>

<ang-kg-explorer-table-view #explorer [items]="items" [columns]="columns" [filters]="filters" />
```

Below the dock breakpoint, the filter drawer is registered with `DrawerCoordinator` from `@atlasng/cdk`: opening it closes the `ang-navigation-container` drawers, and opening either navigation drawer closes it.

### Inputs and outputs

| Name                                        | Description                                                                                                                                                                                                                                                                               |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`, `columns`                          | Rows to display and the columns that show them.                                                                                                                                                                                                                                           |
| `filters`, `[(filterSelections)]`           | Filter definitions and the selected options of each filter.                                                                                                                                                                                                                               |
| `config`                                    | Search, download, filter drawer, and visibility options (see below).                                                                                                                                                                                                                      |
| `messages`                                  | Text of this table view and its filter drawer, merged over the provided messages (see [Localization](#localization)).                                                                                                                                                                     |
| `[(search)]`, `[(sorts)]`                   | Current search term and column sorts.                                                                                                                                                                                                                                                     |
| `[(filtersOpen)]`                           | Whether the filter drawer is open below the dock breakpoint.                                                                                                                                                                                                                              |
| `[(activeToggle)]`, `[(viewSettingValues)]` | Picked view toggle option, and the picked value of each view setting keyed by setting `id`.                                                                                                                                                                                               |
| `(download)`                                | Emits `{ item, format }` when a user downloads a row.                                                                                                                                                                                                                                     |
| `(resetView)`                               | Emits when a user clicks "Reset" in the "Customize view" section, after the view toggle is set back to its first option and the view settings are cleared. The button is shown once the user changes the view toggle or a view setting, and hidden again while they match those defaults. |

Content projected into the table view, such as a footer, renders after the table and the end-of-results indicator, and scrolls with them. It spans the full width of the table panel, while the table stays within its 100rem maximum width:

```html
<ang-kg-explorer-table-view [items]="items" [columns]="columns">
  <ang-footer />
</ang-kg-explorer-table-view>
```

### Configuration

`config` takes a `KgExplorerTableViewConfig`. Every option is optional.

| Option                        | Default     | Description                                                                                                        |
| ----------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| `pageHeading`                 | none        | Page heading, rendered as a visually hidden h1 that names the page for screen readers and search engines.          |
| `searchFields`                | all values  | Fields to search: row keys or computed fields. Defaults to every string, number, and array of them.                |
| `searchSuggestionField`       | row `title` | Field whose values are suggested below the search field.                                                           |
| `disableSearchSuggestions`    | `false`     | Turns the suggestions off.                                                                                         |
| `disableSearch`               | `false`     | Hides the search field.                                                                                            |
| `noResultsDescription`        | message     | Message shown when no rows match the search and filters.                                                           |
| `noResultsClearLabel`         | message     | Label of the button that clears the search and filters when no rows match.                                         |
| `disableResultsCounter`       | `false`     | Hides the "Viewing X of Y" counter.                                                                                |
| `disableEndOfResults`         | `false`     | Hides the end-of-results indicator.                                                                                |
| `scrollFade`                  | `false`     | Shows fades at the top and bottom edges of the results' scroll area.                                               |
| `downloadFormats`             | none        | File formats of the download column. The column is only shown when this is set.                                    |
| `downloadFormatsSort`         | `'label'`   | Order of the formats in the download menu: a string property such as `'label'`, a compare function, or `null`.     |
| `disableDownloadDescriptions` | `false`     | Hides the supporting text of the formats in the download menu.                                                     |
| `downloadLabel`               | row `title` | Row key or `(row) => string` that names the row of each download button (see below).                               |
| `filtersDockBreakpoint`       | `'large'`   | Breakpoint expression, as accepted by `watchBreakpoint` from `@atlasng/cdk`, from which the filter menu is docked. |
| `filterOptions`               | see below   | Content of the filter drawer, as a `KgExplorerFilterDrawerConfig` (see [Filter drawer](#filter-drawer)).           |

Set defaults for every table view below an injector with `provideKgExplorerTableView`. The `config` input is merged over them, and options left out or set to `undefined` keep the provided value.

```ts
providers: [provideKgExplorerTableView({ disableEndOfResults: true })];
```

#### Filter drawer

`filterOptions` takes a `KgExplorerFilterDrawerConfig`. The `config` input's `filterOptions` is merged option by option over the provided ones, so setting one option keeps the others. A nested `provideKgExplorerTableView` replaces the parent's `filterOptions` as a whole.

| Option               | Default | Description                                                                                               |
| -------------------- | ------- | --------------------------------------------------------------------------------------------------------- |
| `breadcrumbs`        | none    | Breadcrumb trail at the top of the drawer.                                                                |
| `filtersHeading`     | none    | Heading below the breadcrumbs.                                                                            |
| `filtersDescription` | none    | Supporting text below the heading.                                                                        |
| `viewToggleOptions`  | none    | Options of the view button toggle in the "Customize view" section. The first option is picked by default. |
| `viewSettings`       | none    | Selects in the "Customize view" section, such as "Sort by".                                               |

```ts
config: KgExplorerTableViewConfig<Dataset> = {
  filterOptions: {
    filtersHeading: 'Datasets',
    viewToggleOptions: [
      { value: 'table', label: 'Table' },
      { value: 'cards', label: 'Cards' },
    ],
    viewSettings: [{ id: 'sort', label: 'Sort by', options: [{ value: 'name', label: 'Name' }] }],
  },
};
```

The table view only reports view customizations through `[(activeToggle)]`, `[(viewSettingValues)]`, and `(resetView)`; apply them, for example by sorting `items`, yourself. `activeToggle` is set to the first of `viewToggleOptions` whenever the config changes, so a removed option is never left picked.

#### Search

Rows are searched with `@atlasng/cdk/search`, and matching rows keep the order of `items`. Use `provideSearch` from `@atlasng/cdk/search` to change the number of suggestions (`suggestionLimit`, 10 by default), the debounce, or the search engine.

#### Downloads

The design shows a download button in every row or in none. Set `downloadFormats` only when every row has at least one format; leave it out to hide the download column. A row without formats gets an empty cell, which covers missing data but isn't a design state.

`downloadFormats` is either one list of formats for every row or a function that returns the formats of a row:

```ts
config = { downloadFormats: (dataset: Dataset) => dataset.formats };
```

| Formats of a row | Download button                 |
| ---------------- | ------------------------------- |
| Several          | Opens a menu of the formats.    |
| One              | Downloads that format directly. |

The menu lists formats alphabetically by label. Set `downloadFormatsSort` to another string property of the formats to sort by it, to `null` to keep the order of `downloadFormats`, or to a compare function for your own order:

```ts
config = { downloadFormats: formats, downloadFormatsSort: (a, b) => b.label.localeCompare(a.label) };
```

To group formats, pass a list of groups instead of one list, either directly or from the function. The menu draws a divider between groups, keeps the groups in order, sorts formats within their group, and leaves out empty groups:

```ts
config = { downloadFormats: [[CSV_FILE_FORMAT, JSON_FILE_FORMAT], [PDF_FILE_FORMAT]] };
```

The menu shows each format's description under its label. The built-in formats such as `CSV_FILE_FORMAT` all have one; set `disableDownloadDescriptions` to hide them when they do not describe your files.

Each button names its row for screen readers, for example "Download CSV for Heart atlas" or "Choose download format for Heart atlas", while its tooltip leaves out the row. `downloadLabel` sets the row name, from a row key or a function.

Formats can be any type that extends `VersionControlFileFormat`, for example with a `url`; `(download)` emits the picked format object unchanged. `KgExplorerDownloadCellDefinition` is the same download button as an `ang-table` cell definition for use in your own tables, which requires a `labelFn` or `labelProp` in place of `downloadLabel` and takes `disableDescriptions` in place of `disableDownloadDescriptions`. Pair it with `KgExplorerDownloadHeaderCellDefinition`, which keeps the header visually empty but gives it the column `name`.

The format menu is at most half the window tall, so it opens above or below its button without covering it, and longer lists scroll. Set `--ang-kg-explorer-download-cell-menu-container-color` (default `surface-container`), `--ang-kg-explorer-download-cell-option-label-color` (`on-surface`), or `--ang-kg-explorer-download-cell-option-description-color` (`on-surface-variant`) to change its colors.

### Known limitations

The search bar, counter, and table share one scroll area, and the table grows to fit all of its rows. The search bar and the column headers are not sticky, so they scroll out of view in long result lists.

## Metadata view

`ang-kg-explorer-metadata-view` is a page layout template that displays the metadata of a single data entry, such as a knowledge graph digital object. It accepts plain data, so it works with any data source, and renders only the page body. Compose it with a header (for example `ang-header-shell` from `@atlasng/design-system/header-shell`) and `ang-footer` from `@atlasng/design-system/footer`.

```html
<ang-kg-explorer-metadata-view
  [metadata]="entry"
  [breadcrumbs]="breadcrumbs"
  [messages]="{ versionControlTagline: 'Dataset version' }"
  (download)="downloadFile($event)"
/>
```

### Inputs and outputs

| Name                  | Default  | Description                                                               |
| --------------------- | -------- | ------------------------------------------------------------------------- |
| `metadata`            | required | `KgExplorerMetadata`: the entry to display (see below).                   |
| `breadcrumbs`         | `[]`     | `BreadcrumbItem[]` from `@atlasng/design-system/buttons/breadcrumbs`.     |
| `config`              | `{}`     | `KgExplorerMetadataViewConfig` options (see below).                       |
| `messages`            | `{}`     | Text of this view, merged over the provided messages.                     |
| `[(selectedVersion)]` | none     | Two-way bindable selected version. Downloads appear once one is selected. |
| `(download)`          |          | Emits `{ item, format }` when a download option is chosen.                |

`KgExplorerMetadata` describes one entry:

| Property   | Required | Description                                                                                                                                         |
| ---------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`    | yes      | Page title, rendered as the `h1`.                                                                                                                   |
| `sections` | yes      | `KgExplorerMetadataSection[]` rendered in order below the title.                                                                                    |
| `url`      | no       | URL shown in a copyable link snippet.                                                                                                               |
| `icons`    | no       | `KgExplorerMetadataIcon[]` (`{ name, label, type }`): `@atlasng/icons` names shown as 64px circles above the title; `type` is `product` or `organ`. |
| `versions` | no       | `VersionControlItem[]` from `@atlasng/design-system/version-control`.                                                                               |

Breadcrumbs, icons, and the URL are hidden when they have no data; leave them out to hide them. The version control panel is always displayed; without versions its selector is disabled.

### Icons

Icons come from [`@atlasng/icons`](../../resources/icons/README.md) and render with its icon font as `<mat-icon fontSet="ang-icons" [fontIcon]="name">`, labelled with `label` for assistive technology. Install `@atlasng/icons`, load its CSS, and register the font set with `provideAngIcons` from `@atlasng/design-system/icons`:

```json
"styles": ["@atlasng/icons", "src/styles.scss"]
```

```ts
providers: [provideAngIcons()];
```

```ts
const entry: KgExplorerMetadata = {
  title: 'Whole Person Physiome (WPP) table for cardiovascular system',
  icons: [
    { name: 'kg-explorer', label: 'Knowledge graph', type: 'product' },
    { name: 'heart', label: 'Heart', type: 'organ' },
  ],
  sections,
};
```

Use any icon name from the `@atlasng/icons` manifest. `product` icons sit on a `secondary` circle and `organ` icons on a `tertiary` circle; change the circle colors with the CSS variables under [Responsive layout](#responsive-layout).

### Configuration

`config` takes a `KgExplorerMetadataViewConfig`. Every option is optional.

| Option                    | Default | Description                                   |
| ------------------------- | ------- | --------------------------------------------- |
| `sectionHeadingLevel`     | `2`     | Heading level of the section titles.          |
| `sectionDividersDisabled` | `false` | Hides the divider beneath each section title. |

Set defaults for every metadata view below an injector with `provideKgExplorerMetadataView`. The `config` input is merged over them, and options left out or set to `undefined` keep the provided value.

```ts
providers: [provideKgExplorerMetadataView({ sectionHeadingLevel: 3 })];
```

### Section content

A section is `{ title, content }`. `content` is one content-block node or a list of them, rendered with `ang-content-block` from `@atlasng/content-blocks`. The page registers these definitions:

| Component          | Source                                              | Renders                                             |
| ------------------ | --------------------------------------------------- | --------------------------------------------------- |
| `ContentParagraph` | design-system definitions                           | A paragraph of text and inline nodes.               |
| `TextLink`         | design-system definitions                           | A link. `config.href` is the destination.           |
| `MetadataImage`    | `KG_EXPLORER_METADATA_DEFINITIONS` (`{ src, alt }`) | An image spanning the full content width.           |
| `MetadataChips`    | `KG_EXPLORER_METADATA_DEFINITIONS` (`{ labels }`)   | A group of non-interactive chips, for example tags. |

The other design-system definitions are available too.

```ts
const sections: KgExplorerMetadataSection[] = [
  {
    title: 'Description',
    content: [
      { component: 'ContentParagraph', content: 'A description of the entry.' },
      { component: 'MetadataImage', config: { src: 'assets/illustration.svg', alt: 'Illustration of the entry' } },
    ],
  },
  {
    title: 'License',
    content: {
      component: 'ContentParagraph',
      content: [
        'CC BY 4.0 (',
        { component: 'TextLink', config: { href: 'https://creativecommons.org/licenses/by/4.0/' }, content: 'license' },
        ')',
      ],
    },
  },
  { title: 'Tags', content: { component: 'MetadataChips', config: { labels: ['Heart', 'Kidney'] } } },
];
```

### Downloads

The page does not download files. Choosing a download option emits `download` with `{ item, format }`, and the consumer performs the download. Extend `VersionControlFileFormat` with your own fields, such as a URL, to get them back in the event.

### Responsive layout

- Below the `medium` breakpoint (960px), the page is a single column with 20px side padding, and the version control panel follows the first section.
- From `medium` up, the version control panel sits beside the sections, 48px away, with 40px padding. The panel takes 30% of the layout width, from 300px to 400px, so both columns grow as the window widens. The layout is centered and at most 1600px wide.

Spacing, the link color, the icon colors, and the `MetadataChips` chips can be customized with these CSS variables:

| Variable                                                        | Default                                             | Effect                                                                                           |
| --------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `--ang-kg-explorer-metadata-view-section-gap`                   | `2.5rem`                                            | Space between sections                                                                           |
| `--ang-kg-explorer-metadata-view-padding`                       | `2.5rem`                                            | Page padding from `medium` up                                                                    |
| `--ang-kg-explorer-metadata-view-column-gap`                    | `3rem`                                              | Space between the sections and the version control panel from `medium` up                        |
| `--ang-kg-explorer-metadata-view-version-control-width`         | `30%`                                               | Width of the version control panel as a share of the layout, kept between the min and max widths |
| `--ang-kg-explorer-metadata-view-version-control-min-width`     | `18.75rem`                                          | Narrowest width of the version control panel                                                     |
| `--ang-kg-explorer-metadata-view-version-control-max-width`     | `25rem`                                             | Widest width of the version control panel                                                        |
| `--ang-kg-explorer-metadata-view-version-control-offset`        | `--ang-header-shell-height`, falling back to `0rem` | Extra space kept clear above the sticky panel, e.g. for a sticky header                          |
| `--ang-kg-explorer-metadata-view-link-color`                    | `primary`                                           | Color of the text links, including the breadcrumbs                                               |
| `--ang-kg-explorer-metadata-view-icon-product-background-color` | `--ang-ext-product`, falling back to `secondary`    | Background of `product` icon circles                                                             |
| `--ang-kg-explorer-metadata-view-icon-organ-background-color`   | `--ang-ext-organ`, falling back to `tertiary`       | Background of `organ` icon circles                                                               |
| `--ang-kg-explorer-metadata-chips-container-shape`              | `corner-small`, like the table's chip cells         | Corner radius of `MetadataChips` chips                                                           |
| `--ang-kg-explorer-metadata-chips-container-color`              | `tertiary-container`                                | Background of `MetadataChips` chips                                                              |
| `--ang-kg-explorer-metadata-chips-label-text-color`             | `on-tertiary-container`                             | Label color of `MetadataChips` chips                                                             |

Colors and typography come from the active Material theme, so the page follows the WPP light and dark themes.

## Routes and persistent URLs

The library doesn't add routes. Persistent URL (PURL) servers redirect browsers to fixed paths, so an app must serve these routes before its PURLs point at it:

| Path                                   | Shows                                                                                       |
| -------------------------------------- | ------------------------------------------------------------------------------------------- |
| `/kg-explorer`                         | The table view.                                                                             |
| `/kg-explorer/<type>`                  | Redirects to `/kg-explorer?do=<type>`, the table view filtered to one digital object type.  |
| `/kg-explorer/<type>/<name>`           | Redirects to `/kg-explorer/<type>/<name>/latest`.                                           |
| `/kg-explorer/<type>/<name>/<version>` | The metadata view of that version of the digital object. `latest` shows its latest version. |

For example, HRA's PURL server redirects `purl.humanatlas.io/asct-b/kidney` to `apps.humanatlas.io/kg-explorer/asct-b/kidney/latest`, and `purl.humanatlas.io/asct-b` to `apps.humanatlas.io/kg-explorer/?do=asct-b`.

Keep the filter selections in query parameters, so filtered views can be linked and survive a reload: read them into `[filterSelections]`, and write `(filterSelectionsChange)` back to the URL. `do` holds digital object type ids, as above; each app names the parameters of its other filters.

## Token overrides

Instead of setting the `--ang-kg-explorer-*` CSS variables by hand, use the `table-view-overrides`, `filter-drawer-overrides`, and `metadata-view-overrides` mixins from `@use '@atlasng/kg-explorer' as kge;`. Include one at the root of a stylesheet to change the view everywhere, or inside a selector to scope the change. Unknown token names are a compile-time error.

```scss
@use '@atlasng/kg-explorer' as kge;

:root {
  @include kge.metadata-view-overrides(
    (
      version-control-offset: 4rem,
    )
  );
}
```

The available tokens for each view are listed in its [token file](src/sass/tokens).

## Localization

Library-owned text, such as "Viewing 5 of 120", "Filters", and the download button labels, comes from messages built on the [core localization API](../../core/README.md#localization). Set every component's text with `provideKgExplorerMessages`, keyed by component:

```ts
import { provideKgExplorerMessages } from '@atlasng/kg-explorer';

provideKgExplorerMessages({
  tableView: {
    resultsCounter: ({ value, total }, { number }) => `${number(value)} von ${number(total)}`,
    filtersLabel: 'Filter',
  },
  downloadCell: { downloadLabel: ({ format, name }) => `${format} für ${name} herunterladen` },
  metadataView: { versionControlTagline: 'Version des digitalen Objekts' },
});
```

| Key            | Provider                                | Messages                                                                                                                                               |
| -------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tableView`    | `provideKgExplorerTableViewMessages`    | `tableLabel`, `resultsCounter`, `downloadColumnLabel`, `filtersLabel`, `clearFiltersLabel`, `customizeViewLabel`, `resetViewLabel`, `viewOptionsLabel` |
| `downloadCell` | `provideKgExplorerDownloadCellMessages` | `downloadTooltip`, `downloadLabel`, `chooseFormatTooltip`, `chooseFormatLabel`                                                                         |
| `metadataView` | `provideKgExplorerMetadataViewMessages` | `versionControlTagline`                                                                                                                                |

Component providers take precedence over the bundle, and the `messages` input of the table and metadata views (or the `messages` of a `KgExplorerDownloadCellDefinition` cell config) over both. Usage-specific options, such as `searchLabel` and `tableLabel`, win over messages. Text of the design-system components inside the views, such as the search field, the no-results indicator, and the version control, comes from `provideDesignSystemMessages`.

## Development

| Task      | Command                        |
| --------- | ------------------------------ |
| Build     | `npx nx build kg-explorer`     |
| Test      | `npx nx test kg-explorer`      |
| Lint      | `npx nx lint kg-explorer`      |
| Storybook | `npx nx storybook kg-explorer` |

The Storybook stories under `Applications/KG Explorer` are the white-label demo and link to the Figma design. Storybook builds `icons` first and serves its output from `dist/libs/resources/icons` at `ang-icons/`, like the design-system Storybook; the metadata view stories load `ang-icons/index.css` for the icon font.
