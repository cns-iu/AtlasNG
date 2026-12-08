## 0.0.17 (2026-12-08)

### 🩹 Fixes

- **labs:** track cookie toggle on change instead of click ([#607](https://github.com/cns-iu/AtlasNG/pull/607))

### ❤️ Thank You

- Daniel Bolin @axdanbol

## 0.0.16 (2026-12-03)

### 🚀 Features

- **design-system:** coordinate header shell drawers and mark external menu links ([#578](https://github.com/cns-iu/AtlasNG/pull/578))
- ⚠️  **design-system:** move header shell from labs to the design system ([#566](https://github.com/cns-iu/AtlasNG/pull/566))
- ⚠️  remove deprecated text inputs replaced by messages ([#571](https://github.com/cns-iu/AtlasNG/pull/571))
- **labs:** add messages bundle and localize component text ([#559](https://github.com/cns-iu/AtlasNG/pull/559))
- **design-system:** add skip link and skip link target ([#493](https://github.com/cns-iu/AtlasNG/pull/493))

### 🩹 Fixes

- **kg-explorer:** fit the sticky version control below the header shell ([#552](https://github.com/cns-iu/AtlasNG/pull/552))
- **labs:** use sentence case for the cookie modal allow selection button ([#556](https://github.com/cns-iu/AtlasNG/pull/556))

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

This was a version bump only for labs to align it with other projects, there were no code changes.

## 0.0.14 (2026-11-20)

### 🚀 Features

- **cdk:** add angVisuallyHidden directive that loads its styles ([#476](https://github.com/cns-iu/AtlasNG/pull/476))
- ⚠️  **analytics:** accept outputs and observables in track event triggers ([#447](https://github.com/cns-iu/AtlasNG/pull/447))
- track interactions and add event scopes across design-system and labs ([#442](https://github.com/cns-iu/AtlasNG/pull/442))

### 🩹 Fixes

- **labs:** keep the header shell within 320px screens ([#488](https://github.com/cns-iu/AtlasNG/pull/488))

### ⚠️  Breaking Changes

- **analytics:** accept outputs and observables in track event triggers  ([#447](https://github.com/cns-iu/AtlasNG/pull/447))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin
- LibbyUX @LibbyUX

## 0.0.13 (2026-11-18)

### 🚀 Features

- **kg-explorer:** add filter toggle to header and configurable dock breakpoint ([#402](https://github.com/cns-iu/AtlasNG/pull/402))
- **labs:** label header shell, navigation drawers and cookie modal ([#428](https://github.com/cns-iu/AtlasNG/pull/428))

### 🩹 Fixes

- **labs:** move focus to the skip link target instead of routing ([#268](https://github.com/cns-iu/AtlasNG/pull/268))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin
- Edward Lu @edlu77
- LibbyUX @LibbyUX

## 0.0.12 (2026-11-13)

### 🚀 Features

- **labs:** scroll cookie modal tab content in a scroll area ([#269](https://github.com/cns-iu/AtlasNG/pull/269))

### 🩹 Fixes

- set type="button" on buttons that would otherwise submit a form ([#346](https://github.com/cns-iu/AtlasNG/pull/346))
- **design-system:** request marketing consent from the YouTube button ([#267](https://github.com/cns-iu/AtlasNG/pull/267))
- use the shadow color for cookie banner and modal shadows ([#265](https://github.com/cns-iu/AtlasNG/pull/265))
- **labs:** left-align cookie modal logo and add a logo height token ([#246](https://github.com/cns-iu/AtlasNG/pull/246))

### ❤️ Thank You

- Claude Fable 5.1
- Claude Opus 5.5
- LibbyUX @LibbyUX

## 0.0.11 (2026-10-30)

This was a version bump only for labs to align it with other projects, there were no code changes.

## 0.0.10 (2026-10-30)

This was a version bump only for labs to align it with other projects, there were no code changes.

## 0.0.9 (2026-10-27)

### 🚀 Features

- **nx-plugin:** add sync generator for shared workspace files ([#166](https://github.com/cns-iu/AtlasNG/pull/166))
- **nx-plugin:** add Nx plugin with inferred targets, executors and init ([#165](https://github.com/cns-iu/AtlasNG/pull/165))

### 🩹 Fixes

- add cookie-modal overrides mixin and remove doubled token prefix ([#170](https://github.com/cns-iu/AtlasNG/pull/170))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin
- Edward Lu @edlu77

## 0.0.8 (2026-10-06)

### 🩹 Fixes

- link handling bug fixes ([#157](https://github.com/cns-iu/AtlasNG/pull/157))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin

## 0.0.7 (2026-10-05)

### 🚀 Features

- **kg-explorer:** setup publishable library ([#116](https://github.com/cns-iu/AtlasNG/pull/116))
- **design-system:** add table component ([#113](https://github.com/cns-iu/AtlasNG/pull/113))
- **design-system:** improve youtube player & move to design-system ([#99](https://github.com/cns-iu/AtlasNG/pull/99))

### 🩹 Fixes

- make packaged sass entry points self-contained ([#152](https://github.com/cns-iu/AtlasNG/pull/152))

### ❤️ Thank You

- Claude Opus 5.5
- Daniel Bolin

## 0.0.6 (2026-07-22)

### 🚀 Features

- **labs:** add large rounded variant of profile card ([#85](https://github.com/cns-iu/AtlasNG/pull/85))

### ❤️ Thank You

- Edward Lu @edlu77

## 0.0.5 (2026-07-20)

### 🚀 Features

- **labs:** add profile card ([#84](https://github.com/cns-iu/AtlasNG/pull/84))

### ❤️ Thank You

- Edward Lu @edlu77

## 0.0.3 (2026-06-18)

### 🚀 Features

- **labs:** add footer ([#68](https://github.com/cns-iu/AtlasNG/pull/68))
- **labs:** header shell ([#74](https://github.com/cns-iu/AtlasNG/pull/74))

### ❤️ Thank You

- Edward Lu @edlu77

## 0.0.2 (2026-06-12)

### 🚀 Features

- **labs:** add @atlasng/labs library ([#70](https://github.com/cns-iu/AtlasNG/pull/70))
- **labs:** add cookie-modal ([#73](https://github.com/cns-iu/AtlasNG/pull/73))
- **labs:** add youtube player ([#72](https://github.com/cns-iu/AtlasNG/pull/72))

### ❤️ Thank You

- Daniel Bolin @axdanbol
- Edward Lu @edlu77
