## 0.0.7 (2026-12-08)

### 🚀 Features

- sort, group, and hide descriptions of download formats ([#592](https://github.com/cns-iu/AtlasNG/pull/592))
- **design-system:** let content-sized columns keep their header on one line ([#622](https://github.com/cns-iu/AtlasNG/pull/622))
- **design-system:** wrap table headers in content-sized columns ([#601](https://github.com/cns-iu/AtlasNG/pull/601))

### 🩹 Fixes

- **kg-explorer:** read the filter drawer heading weight from a token ([#604](https://github.com/cns-iu/AtlasNG/pull/604))

### ❤️ Thank You

- Daniel Bolin @axdanbol
- Edward Lu @edlu77
- Elizabeth Maier @LibbyUX

## 0.0.6 (2026-12-03)

### 🚀 Features

- **core:** add injectUnresolvedMessages and resolve messages granularly ([#590](https://github.com/cns-iu/AtlasNG/pull/590))
- **design-system:** add table padding and alignment tokens ([#587](https://github.com/cns-iu/AtlasNG/pull/587))
- **kg-explorer:** publish the Sass token override mixins ([#553](https://github.com/cns-iu/AtlasNG/pull/553))
- **design-system:** coordinate header shell drawers and mark external menu links ([#578](https://github.com/cns-iu/AtlasNG/pull/578))
- ⚠️  **design-system:** move header shell from labs to the design system ([#566](https://github.com/cns-iu/AtlasNG/pull/566))
- **kg-explorer:** let projected content span the table panel ([#554](https://github.com/cns-iu/AtlasNG/pull/554))
- ⚠️  remove deprecated text inputs replaced by messages ([#571](https://github.com/cns-iu/AtlasNG/pull/571))
- **kg-explorer:** add messages bundle and localize text ([#561](https://github.com/cns-iu/AtlasNG/pull/561))
- **kg-explorer:** add a visually hidden page heading to the table view ([#555](https://github.com/cns-iu/AtlasNG/pull/555))
- **design-system:** add skip link and skip link target ([#493](https://github.com/cns-iu/AtlasNG/pull/493))

### 🩹 Fixes

- **design-system:** wrap table empty content in a full-width row ([#598](https://github.com/cns-iu/AtlasNG/pull/598))
- **kg-explorer:** keep keyboard focus after the filter drawer reset and clear buttons ([#599](https://github.com/cns-iu/AtlasNG/pull/599))
- **kg-explorer:** reduce table chip height ([#591](https://github.com/cns-iu/AtlasNG/pull/591))
- **design-system:** keep two version control download options visible ([#586](https://github.com/cns-iu/AtlasNG/pull/586))
- **kg-explorer:** size the metadata version panel at 30% of the page ([#563](https://github.com/cns-iu/AtlasNG/pull/563))
- **design-system:** close drawers and the cookie banner without a slide ([#579](https://github.com/cns-iu/AtlasNG/pull/579), [#517](https://github.com/cns-iu/AtlasNG/issues/517))
- **kg-explorer:** fit the sticky version control below the header shell ([#552](https://github.com/cns-iu/AtlasNG/pull/552))
- **kg-explorer:** round the filter drawer only when it slides over the page ([#538](https://github.com/cns-iu/AtlasNG/pull/538))
- **kg-explorer:** keep the filter drawer's width when long filters are selected ([#537](https://github.com/cns-iu/AtlasNG/pull/537))
- keep iOS from squishing lazy-loaded footer and metadata SVGs ([#514](https://github.com/cns-iu/AtlasNG/pull/514))
- **kg-explorer:** use the primary color for filter labels ([#564](https://github.com/cns-iu/AtlasNG/pull/564))
- **kg-explorer:** let filters set their full-screen dialog title ([#548](https://github.com/cns-iu/AtlasNG/pull/548))
- **kg-explorer:** keep the download menu beside its button ([#540](https://github.com/cns-iu/AtlasNG/pull/540))
- **kg-explorer:** give metadata chips the table chips' corner radius ([#539](https://github.com/cns-iu/AtlasNG/pull/539))

### ⚠️  Breaking Changes

- **design-system:** move header shell from labs to the design system  ([#566](https://github.com/cns-iu/AtlasNG/pull/566))
  import the header shell from @atlasng/design-system/header-shell
  and use ds.header-shell-overrides; its internal classes now use the
  ang-<component>--<class> pattern.
- remove deprecated text inputs replaced by messages  ([#571](https://github.com/cns-iu/AtlasNG/pull/571))
  Removed text inputs replaced by messages. Use each component's `messages` input
  or `provideXxxMessages` instead: results-indicator `separator`, `prefix`, `suffix`; help-button
  `tooltip`; navigation-button and link-snippet `newTabHint`; last-modified `label`;
  table-of-contents `tagline`; no-results-indicator `description`, `label`; end-of-results-indicator
  `prefix`, `description`; version-control `versionLabel`, `downloadTagline`; search-list
  `noResultsLabel`, `clearSearchLabel`; multi-select-filter `infoTooltip`, `countTooltip`,
  `selectedFiltersLabel`, `removeFilterLabel`, `selectedCountText`, `doneLabel`; footer
  `socialsLabel`; youtube-player `placeholderButtonLabel`; skip-link `label`.

### ❤️ Thank You

- Daniel Bolin @axdanbol
- Edward Lu @edlu77
- Elizabeth Maier @LibbyUX

## 0.0.5 (2026-11-20)

### 🩹 Fixes

- **kg-explorer:** fit the filter drawer to narrow screens ([#501](https://github.com/cns-iu/AtlasNG/pull/501))
- **kg-explorer:** keep the no results message in view on narrow screens ([#499](https://github.com/cns-iu/AtlasNG/pull/499))

### ❤️ Thank You

- Elizabeth Maier @LibbyUX

## 0.0.4 (2026-11-20)

### 🚀 Features

- add search field labels to multi-select and KG Explorer filters ([#485](https://github.com/cns-iu/AtlasNG/pull/485))
- **design-system:** open filter search list in a dialog below 960px ([#408](https://github.com/cns-iu/AtlasNG/pull/408))
- **kg-explorer:** add filter drawer to table view ([#434](https://github.com/cns-iu/AtlasNG/pull/434))
- **cdk:** add angVisuallyHidden directive that loads its styles ([#476](https://github.com/cns-iu/AtlasNG/pull/476))
- size table columns like the Figma design ([#377](https://github.com/cns-iu/AtlasNG/pull/377))

### 🩹 Fixes

- **design-system:** open the filter search list to the right of the row ([#395](https://github.com/cns-iu/AtlasNG/pull/395))
- **design-system:** use the table line-height tokens in cells ([#491](https://github.com/cns-iu/AtlasNG/pull/491))
- **kg-explorer:** fix table view story header and add filters tooltip ([#465](https://github.com/cns-iu/AtlasNG/pull/465))
- **kg-explorer:** hide the download button for rows without formats ([#466](https://github.com/cns-iu/AtlasNG/pull/466))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin
- Edward Lu @edlu77
- Elizabeth Maier
- LibbyUX @LibbyUX

## 0.0.3 (2026-11-18)

### 🚀 Features

- ⚠️  **kg-explorer:** render metadata view icons with @atlasng/icons ([#441](https://github.com/cns-iu/AtlasNG/pull/441))
- **kg-explorer:** add filter toggle to header and configurable dock breakpoint ([#402](https://github.com/cns-iu/AtlasNG/pull/402))
- **labs:** label header shell, navigation drawers and cookie modal ([#428](https://github.com/cns-iu/AtlasNG/pull/428))

### 🩹 Fixes

- **kg-explorer:** name the download column and buttons after each row ([#404](https://github.com/cns-iu/AtlasNG/pull/404))
- **kg-explorer:** scroll table edge to edge on small screens ([#419](https://github.com/cns-iu/AtlasNG/pull/419))
- **design-system:** announce results indicator count changes ([#401](https://github.com/cns-iu/AtlasNG/pull/401))
- **kg-explorer:** top align table cells and fix row spacing ([#381](https://github.com/cns-iu/AtlasNG/pull/381))
- **kg-explorer:** use primary for text links in both views ([#399](https://github.com/cns-iu/AtlasNG/pull/399))
- **design-system:** fill results indicators with surface-container-low ([#398](https://github.com/cns-iu/AtlasNG/pull/398))

### ⚠️  Breaking Changes

- **kg-explorer:** render metadata view icons with @atlasng/icons  ([#441](https://github.com/cns-iu/AtlasNG/pull/441))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin
- edlu77 @edlu77
- Edward Lu @edlu77
- LibbyUX @LibbyUX

## 0.0.2 (2026-11-13)

### 🚀 Features

- **kg-explorer:** add metadata page layout ([#189](https://github.com/cns-iu/AtlasNG/pull/189))

### ❤️ Thank You

- Claude Fable 5.2
- Claude Opus 5.5
- Daniel Bolin
- Edward Lu @edlu77