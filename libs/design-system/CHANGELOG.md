## 0.0.17 (2026-12-08)

### 🚀 Features

- sort, group, and hide descriptions of download formats ([#592](https://github.com/cns-iu/AtlasNG/pull/592))
- **design-system:** let content-sized columns keep their header on one line ([#622](https://github.com/cns-iu/AtlasNG/pull/622))
- **design-system:** wrap table headers in content-sized columns ([#601](https://github.com/cns-iu/AtlasNG/pull/601))
- add prominent weights for every typescale style ([#577](https://github.com/cns-iu/AtlasNG/pull/577))

### 🩹 Fixes

- **design-system:** address design-system review bugs ([#618](https://github.com/cns-iu/AtlasNG/pull/618))
- ⚠️  **cdk:** address cdk review findings ([#616](https://github.com/cns-iu/AtlasNG/pull/616))
- ⚠️  **common:** address common review findings ([#612](https://github.com/cns-iu/AtlasNG/pull/612))
- **design-system:** let keyboard users scroll long link snippet URLs ([#602](https://github.com/cns-iu/AtlasNG/pull/602))
- **design-system:** place top snackbars below the app header ([#567](https://github.com/cns-iu/AtlasNG/pull/567))

### ⚠️  Breaking Changes

- **cdk:** address cdk review findings  ([#616](https://github.com/cns-iu/AtlasNG/pull/616))
  COLLATOR_OPTIONS is a configuration token; inject it with
  COLLATOR_OPTIONS.inject() instead of inject(COLLATOR_OPTIONS).
- **common:** address common review findings  ([#612](https://github.com/cns-iu/AtlasNG/pull/612))
  IdGenerator no longer exposes its config; inject ID_GENERATOR_CONFIG instead.

### ❤️ Thank You

- Daniel Bolin @axdanbol
- Edward Lu @edlu77
- Elizabeth Maier @LibbyUX

## 0.0.16 (2026-12-03)

### 🚀 Features

- **core:** add injectUnresolvedMessages and resolve messages granularly ([#590](https://github.com/cns-iu/AtlasNG/pull/590))
- **design-system:** add table padding and alignment tokens ([#587](https://github.com/cns-iu/AtlasNG/pull/587))
- **kg-explorer:** publish the Sass token override mixins ([#553](https://github.com/cns-iu/AtlasNG/pull/553))
- **design-system:** coordinate header shell drawers and mark external menu links ([#578](https://github.com/cns-iu/AtlasNG/pull/578))
- ⚠️  **design-system:** move header shell from labs to the design system ([#566](https://github.com/cns-iu/AtlasNG/pull/566))
- ⚠️  remove deprecated text inputs replaced by messages ([#571](https://github.com/cns-iu/AtlasNG/pull/571))
- **design-system:** localize component text with messages ([#560](https://github.com/cns-iu/AtlasNG/pull/560))
- **core:** add localization helpers, messages bundles, and injectMessages ([#558](https://github.com/cns-iu/AtlasNG/pull/558))
- **design-system:** add skip link and skip link target ([#493](https://github.com/cns-iu/AtlasNG/pull/493))
- **design-system:** add chip cell tokens for chip spacing and padding ([#534](https://github.com/cns-iu/AtlasNG/pull/534))

### 🩹 Fixes

- **design-system:** wrap table empty content in a full-width row ([#598](https://github.com/cns-iu/AtlasNG/pull/598))
- **kg-explorer:** keep keyboard focus after the filter drawer reset and clear buttons ([#599](https://github.com/cns-iu/AtlasNG/pull/599))
- **design-system:** keep two version control download options visible ([#586](https://github.com/cns-iu/AtlasNG/pull/586))
- **labs:** fit the navigation container to the visible window below the header ([#585](https://github.com/cns-iu/AtlasNG/pull/585))
- **design-system:** close drawers and the cookie banner without a slide ([#579](https://github.com/cns-iu/AtlasNG/pull/579), [#517](https://github.com/cns-iu/AtlasNG/issues/517))
- **design-system:** stop text links underlining a trailing space ([#576](https://github.com/cns-iu/AtlasNG/pull/576))
- **design-system:** truncate long multi-select filter chips ([#533](https://github.com/cns-iu/AtlasNG/pull/533))
- keep iOS from squishing lazy-loaded footer and metadata SVGs ([#514](https://github.com/cns-iu/AtlasNG/pull/514))
- **design-system:** stop the full-screen filter list from flashing on close ([#557](https://github.com/cns-iu/AtlasNG/pull/557))
- **design-system:** truncate chips too long for their table cell ([#549](https://github.com/cns-iu/AtlasNG/pull/549))
- **design-system:** give the version select panel a thin scrollbar ([#536](https://github.com/cns-iu/AtlasNG/pull/536))
- **design-system:** match the version control's bottom space to its top ([#535](https://github.com/cns-iu/AtlasNG/pull/535))
- **design-system:** keep a gap between search list labels and counts ([#532](https://github.com/cns-iu/AtlasNG/pull/532))
- **design-system:** keep button labels on one line ([#513](https://github.com/cns-iu/AtlasNG/pull/513))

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

## 0.0.15 (2026-11-20)

### 🚀 Features

- **internal-storybook:** add product and organ colors to brand themes ([#496](https://github.com/cns-iu/AtlasNG/pull/496))

### 🩹 Fixes

- **kg-explorer:** keep the no results message in view on narrow screens ([#499](https://github.com/cns-iu/AtlasNG/pull/499))

### ❤️ Thank You

- Elizabeth Maier @LibbyUX

## 0.0.14 (2026-11-20)

### 🚀 Features

- add search field labels to multi-select and KG Explorer filters ([#485](https://github.com/cns-iu/AtlasNG/pull/485))
- **design-system:** add a no results state to the search list ([#482](https://github.com/cns-iu/AtlasNG/pull/482))
- **design-system:** open filter search list in a dialog below 960px ([#408](https://github.com/cns-iu/AtlasNG/pull/408))
- **cdk:** add angVisuallyHidden directive that loads its styles ([#476](https://github.com/cns-iu/AtlasNG/pull/476))
- **design-system:** sort search list options alphabetically by default ([#474](https://github.com/cns-iu/AtlasNG/pull/474))
- size table columns like the Figma design ([#377](https://github.com/cns-iu/AtlasNG/pull/377))
- **design-system:** add overline component ([#376](https://github.com/cns-iu/AtlasNG/pull/376))
- ⚠️  **analytics:** accept outputs and observables in track event triggers ([#447](https://github.com/cns-iu/AtlasNG/pull/447))
- track interactions and add event scopes across design-system and labs ([#442](https://github.com/cns-iu/AtlasNG/pull/442))

### 🩹 Fixes

- **design-system:** open the filter search list to the right of the row ([#395](https://github.com/cns-iu/AtlasNG/pull/395))
- **design-system:** use the table line-height tokens in cells ([#491](https://github.com/cns-iu/AtlasNG/pull/491))

### ⚠️  Breaking Changes

- **analytics:** accept outputs and observables in track event triggers  ([#447](https://github.com/cns-iu/AtlasNG/pull/447))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin
- Edward Lu @edlu77
- Elizabeth Maier
- LibbyUX @LibbyUX

## 0.0.13 (2026-11-18)

### 🚀 Features

- **design-system:** add separator wrap directive for URLs and IDs ([#350](https://github.com/cns-iu/AtlasNG/pull/350))
- **design-system:** make hardcoded aria labels configurable ([#423](https://github.com/cns-iu/AtlasNG/pull/423))
- **design-system:** add aria label and description inputs to interactive components ([#422](https://github.com/cns-iu/AtlasNG/pull/422))
- **cdk:** add announce directive for debounced live announcements ([#432](https://github.com/cns-iu/AtlasNG/pull/432))

### 🩹 Fixes

- **design-system:** small SSR fixes for table and cookie banner ([#437](https://github.com/cns-iu/AtlasNG/pull/437))
- support server rendering in link handling, search highlights, ids and last modified dates ([#435](https://github.com/cns-iu/AtlasNG/pull/435))
- **design-system:** show table header hover styles only on hover devices ([#433](https://github.com/cns-iu/AtlasNG/pull/433))
- **design-system:** name the search list options list ([#414](https://github.com/cns-iu/AtlasNG/pull/414))
- **design-system:** scroll search list options in a scroll area ([#410](https://github.com/cns-iu/AtlasNG/pull/410))
- **design-system:** line up end-aligned table headers with their cells ([#415](https://github.com/cns-iu/AtlasNG/pull/415))
- **design-system:** announce results indicator count changes ([#401](https://github.com/cns-iu/AtlasNG/pull/401))
- **design-system:** fill results indicators with surface-container-low ([#398](https://github.com/cns-iu/AtlasNG/pull/398))
- **design-system:** use outline-variant for the version control border ([#393](https://github.com/cns-iu/AtlasNG/pull/393))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin
- LibbyUX @LibbyUX

## 0.0.12 (2026-11-13)

### 🚀 Features

- add last modified component and executor ([#248](https://github.com/cns-iu/AtlasNG/pull/248))
- **design-system:** scroll long link snippet URLs in a scroll area ([#294](https://github.com/cns-iu/AtlasNG/pull/294))
- **design-system:** add material tree story ([#349](https://github.com/cns-iu/AtlasNG/pull/349))
- **design-system:** add dialog, expansion panel, sidenav, and bottom sheet stories ([#348](https://github.com/cns-iu/AtlasNG/pull/348))
- **kg-explorer:** add metadata page layout ([#189](https://github.com/cns-iu/AtlasNG/pull/189))
- **design-system:** add skeleton component ([#286](https://github.com/cns-iu/AtlasNG/pull/286))
- **design-system:** use the shared search engine in the search list ([#299](https://github.com/cns-iu/AtlasNG/pull/299))
- **design-system:** add search field component with autocomplete ([#300](https://github.com/cns-iu/AtlasNG/pull/300))
- add coded AngError and guard error messages with ngDevMode ([#296](https://github.com/cns-iu/AtlasNG/pull/296))
- **design-system:** add Material stories and track defaults ([#271](https://github.com/cns-iu/AtlasNG/pull/271))

### 🩹 Fixes

- **design-system:** let text links wrap with the surrounding text ([#344](https://github.com/cns-iu/AtlasNG/pull/344))
- **design-system:** include the border in the version control width ([#343](https://github.com/cns-iu/AtlasNG/pull/343))
- set type="button" on buttons that would otherwise submit a form ([#346](https://github.com/cns-iu/AtlasNG/pull/346))
- **design-system:** request marketing consent from the YouTube button ([#267](https://github.com/cns-iu/AtlasNG/pull/267))
- **design-system:** wrap long table of contents entries ([#266](https://github.com/cns-iu/AtlasNG/pull/266))
- use the shadow color for cookie banner and modal shadows ([#265](https://github.com/cns-iu/AtlasNG/pull/265))
- **design-system:** follow text link color in cookie banner policy link ([#245](https://github.com/cns-iu/AtlasNG/pull/245))
- **design-system:** inherit surrounding font weight in text links ([#236](https://github.com/cns-iu/AtlasNG/pull/236))
- **design-system:** support fontIcon with the ang-icons font set ([#231](https://github.com/cns-iu/AtlasNG/pull/231))

### ❤️ Thank You

- Claude
- Claude Fable 5.1
- Claude Fable 5.2
- Claude Opus 5.5
- Daniel Bolin
- Edward Lu @edlu77
- LibbyUX @LibbyUX

## 0.0.11 (2026-10-30)

### 🚀 Features

- **design-system:** add provideAngIcons and icon gallery ([#227](https://github.com/cns-iu/AtlasNG/pull/227))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin

## 0.0.10 (2026-10-30)

### 🚀 Features

- **design-system:** add text selection tokens ([#223](https://github.com/cns-iu/AtlasNG/pull/223))
- **design-system:** add stepper stories ([#221](https://github.com/cns-iu/AtlasNG/pull/221))
- **design-system:** export missing public APIs ([#216](https://github.com/cns-iu/AtlasNG/pull/216))

### 🩹 Fixes

- **design-system:** shrink youtube player to fit narrow containers ([#219](https://github.com/cns-iu/AtlasNG/pull/219), [#214](https://github.com/cns-iu/AtlasNG/issues/214))
- **design-system:** make error pages fill the viewport as route components ([#218](https://github.com/cns-iu/AtlasNG/pull/218), [#212](https://github.com/cns-iu/AtlasNG/issues/212))
- ⚠️  **design-system:** rename content section title input to tagline ([#217](https://github.com/cns-iu/AtlasNG/pull/217))

### ⚠️  Breaking Changes

- **design-system:** rename content section title input to tagline  ([#217](https://github.com/cns-iu/AtlasNG/pull/217))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin

## 0.0.9 (2026-10-27)

### 🚀 Features

- **design-system:** expose token utilities in public sass api ([#191](https://github.com/cns-iu/AtlasNG/pull/191))
- **design-system:** add multi-select filter ([#132](https://github.com/cns-iu/AtlasNG/pull/132))
- **design-system:** add rich tooltip ([#188](https://github.com/cns-iu/AtlasNG/pull/188))
- **design-system:** add table chip cell ([#186](https://github.com/cns-iu/AtlasNG/pull/186))
- **design-system:** add scroll area ([#173](https://github.com/cns-iu/AtlasNG/pull/173))
- **design-system:** add angular material menu stories ([#172](https://github.com/cns-iu/AtlasNG/pull/172))
- **design-system:** add search list ([#136](https://github.com/cns-iu/AtlasNG/pull/136))
- **nx-plugin:** add sync generator for shared workspace files ([#166](https://github.com/cns-iu/AtlasNG/pull/166))
- **nx-plugin:** add Nx plugin with inferred targets, executors and init ([#165](https://github.com/cns-iu/AtlasNG/pull/165))

### 🩹 Fixes

- **design-system:** move footer copyright to its own row and size actions to content ([#171](https://github.com/cns-iu/AtlasNG/pull/171))
- **design-system:** fix audit findings for selection, state and accessibility ([#179](https://github.com/cns-iu/AtlasNG/pull/179))
- add cookie-modal overrides mixin and remove doubled token prefix ([#170](https://github.com/cns-iu/AtlasNG/pull/170))
- **design-system:** draw table dividers and backgrounds for frozen columns ([#159](https://github.com/cns-iu/AtlasNG/pull/159))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin
- edlu77
- Edward Lu @edlu77

## 0.0.8 (2026-10-06)

### 🚀 Features

- **design-system:** add table summary rows ([#158](https://github.com/cns-iu/AtlasNG/pull/158))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin

## 0.0.7 (2026-10-05)

### 🚀 Features

- **design-system:** add table code cell ([#154](https://github.com/cns-iu/AtlasNG/pull/154))
- **design-system:** add notice component ([#148](https://github.com/cns-iu/AtlasNG/pull/148))
- **design-system:** add extended level colors ([#151](https://github.com/cns-iu/AtlasNG/pull/151))
- **design-system:** use outlined button in link snippet ([#150](https://github.com/cns-iu/AtlasNG/pull/150))
- **design-system:** add content section component ([#119](https://github.com/cns-iu/AtlasNG/pull/119))
- **design-system:** add chip stories ([#128](https://github.com/cns-iu/AtlasNG/pull/128))
- **design-system:** add content paragraph component ([#143](https://github.com/cns-iu/AtlasNG/pull/143))
- **design-system:** replace section header with content header ([#135](https://github.com/cns-iu/AtlasNG/pull/135))
- **design-system:** add error pages ([#112](https://github.com/cns-iu/AtlasNG/pull/112))
- **kg-explorer:** setup publishable library ([#116](https://github.com/cns-iu/AtlasNG/pull/116))
- **design-system:** add table component ([#113](https://github.com/cns-iu/AtlasNG/pull/113))
- **design-system:** add list stories ([#114](https://github.com/cns-iu/AtlasNG/pull/114))
- **design-system:** link snippet ([#111](https://github.com/cns-iu/AtlasNG/pull/111))
- **design-system:** add snackbar ([#106](https://github.com/cns-iu/AtlasNG/pull/106))
- **design-system:** form field stories ([#104](https://github.com/cns-iu/AtlasNG/pull/104))
- **design-system:** improve youtube player & move to design-system ([#99](https://github.com/cns-iu/AtlasNG/pull/99))
- **design-system:** add basic profile card ([#98](https://github.com/cns-iu/AtlasNG/pull/98))
- **design-system:** add brand-profile-card ([#95](https://github.com/cns-iu/AtlasNG/pull/95))

### 🩹 Fixes

- make packaged sass entry points self-contained ([#152](https://github.com/cns-iu/AtlasNG/pull/152))

### ❤️ Thank You

- axdanbol @axdanbol
- Claude Opus 5.5
- Daniel Bolin
- edlu77 @edlu77
- Edward Lu @edlu77
- LibbyUX @LibbyUX

## 0.0.2 (2026-06-12)

### 🚀 Features

- setup design-system library ([0b8eb50](https://github.com/cns-iu/AtlasNG/commit/0b8eb50))
- **design-system:** add click tracking for buttons ([#43](https://github.com/cns-iu/AtlasNG/pull/43))
- **design-system:** add text-link ([#51](https://github.com/cns-iu/AtlasNG/pull/51))
- **design-system:** add button stories ([#50](https://github.com/cns-iu/AtlasNG/pull/50))
- **design-system:** add navigation buttons ([#65](https://github.com/cns-iu/AtlasNG/pull/65))
- **design-system:** add cookie banner ([#67](https://github.com/cns-iu/AtlasNG/pull/67))

### ❤️ Thank You

- Daniel Bolin @axdanbol
- Edward Lu @edlu77
