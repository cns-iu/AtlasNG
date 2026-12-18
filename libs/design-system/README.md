# @atlasng/design-system

Angular components and Sass theming utilities that implement the AtlasNG design language. Components are standalone, built on Angular Material, and styled through Material 3 system tokens, so they follow whatever Material theme your application defines.

Browse the components in the [AtlasNG Storybook](https://cns-iu.github.io/AtlasNG/).

## Installation

```bash
npm install @atlasng/design-system
```

The package's peer dependencies are `@angular/material`, `@angular/cdk`, `@angular/forms`, `@angular/platform-browser`, `rxjs`, `@atlasng/analytics`, `@atlasng/common`, and `@atlasng/core`. Install any your package manager does not add automatically. `@angular/youtube-player` and `@swimlane/ngx-datatable` are optional peers; install them only if you use the `youtube-player` or `table` entry points.

## Setup

1. **Define a Material theme.** Components read `--mat-sys-*` variables, so include `mat.theme` in your global styles as described in the [Angular Material theming guide](https://material.angular.dev/guide/theming).
2. **Configure link handling.** Components that render links use `AnyLink` from `@atlasng/common`. With the Angular Router, add `provideLinkHandler(withRouterHandler())`; without it, the native-navigation default needs no setup.
3. **Configure analytics.** Several components log interactions through `@atlasng/analytics`. Add `provideAnalytics(...)` to send events, as described in the [analytics README](../analytics/README.md).

## Components

Every component has its own secondary entry point, so you only bundle what you import.

| Entry point                                                  | Exports                                                                                                                                                                                     |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@atlasng/design-system/buttons/breadcrumbs`                 | `Breadcrumbs`, `provideBreadcrumbsMessages`                                                                                                                                                 |
| `@atlasng/design-system/buttons/help-button`                 | `HelpButton`, `provideHelpButtonMessages`                                                                                                                                                   |
| `@atlasng/design-system/buttons/navigation-button`           | `NavigationButton`, `provideNavigationButtonMessages`                                                                                                                                       |
| `@atlasng/design-system/buttons/navigation-toggle`           | `NavigationToggle`                                                                                                                                                                          |
| `@atlasng/design-system/buttons/social-media-button`         | `SocialMediaButton`, `DEFAULT_SOCIAL_MEDIA_IDS`, `provideSocialMediaButtons`, `provideSocialMediaButtonMessages`                                                                            |
| `@atlasng/design-system/cards/basic-profile-card`            | `BasicProfileCard`                                                                                                                                                                          |
| `@atlasng/design-system/cards/brand-profile-card`            | `BrandProfileCard`, `BrandProfileCardAction`                                                                                                                                                |
| `@atlasng/design-system/cards/card`                          | `Card`, `CardAction`, `CardFreeContent`                                                                                                                                                     |
| `@atlasng/design-system/content/content-header`              | `ContentHeader`                                                                                                                                                                             |
| `@atlasng/design-system/content/content-paragraph`           | `ContentParagraph`                                                                                                                                                                          |
| `@atlasng/design-system/content/content-section`             | `ContentSection`                                                                                                                                                                            |
| `@atlasng/design-system/content/heading`                     | `Heading`, `headingLevelAttribute`                                                                                                                                                          |
| `@atlasng/design-system/content/last-modified`               | `LastModified`, `LastModifiedDates`, `provideLastModifiedMessages`                                                                                                                          |
| `@atlasng/design-system/content/overline`                    | `Overline`                                                                                                                                                                                  |
| `@atlasng/design-system/cookie-banner`                       | `CookieBanner`, `CookieBannerContainer`, and its content directives, `provideCookieBannerMessages`                                                                                          |
| `@atlasng/design-system/description-list`                    | `DescriptionList`                                                                                                                                                                           |
| `@atlasng/design-system/error-page`                          | `ErrorPage` and its content directives, `NotFoundPage`, `ServerErrorPage`, `provideNotFoundPageMessages`, `provideServerErrorPageMessages`                                                  |
| `@atlasng/design-system/footer`                              | `Footer`, `FooterLogo`, `FooterAction`, `provideFooterMessages`                                                                                                                             |
| `@atlasng/design-system/header-shell`                        | `HeaderShell`, `HeaderShellAction`, `NavigationMenu`, `NavigationContainer`, and their `provide<Component>Messages` functions                                                               |
| `@atlasng/design-system/icons`                               | `provideIcons`, `IconsOptions`, `Icon`, `AnyIcon`, `SvgIcon`, `FontIcon`, `iconAttribute`, `resolveIcon`                                                                                    |
| `@atlasng/design-system/indicators/end-of-results-indicator` | `EndOfResultsIndicator`, `provideEndOfResultsIndicatorMessages`                                                                                                                             |
| `@atlasng/design-system/indicators/no-results-indicator`     | `NoResultsIndicator`, `provideNoResultsIndicatorMessages`                                                                                                                                   |
| `@atlasng/design-system/indicators/notice`                   | `Notice`, `provideNoticeMessages`                                                                                                                                                           |
| `@atlasng/design-system/indicators/results-indicator`        | `ResultsIndicator`, `provideResultsIndicatorMessages`                                                                                                                                       |
| `@atlasng/design-system/indicators/skeleton`                 | `Skeleton`                                                                                                                                                                                  |
| `@atlasng/design-system/layout`                              | `AppLayout`, `PageLayout`, `LayoutRegion`, `LayoutRegionOutlet`, `LayoutRegionSlot`, `LayoutRegionHost`, `provideLayoutRegionHost`, `provideAppLayoutMessages`, `providePageLayoutMessages` |
| `@atlasng/design-system/links/animated-arrow`                | `AnimatedArrow`                                                                                                                                                                             |
| `@atlasng/design-system/links/link-snippet`                  | `LinkSnippet`, `provideLinkSnippetMessages`                                                                                                                                                 |
| `@atlasng/design-system/links/skip-link`                     | `SkipLink`, `SkipLinkTarget`, `provideSkipLinkMessages`                                                                                                                                     |
| `@atlasng/design-system/links/text-link`                     | `TextLink`                                                                                                                                                                                  |
| `@atlasng/design-system/multi-select-filter`                 | `MultiSelectFilter`, `provideMultiSelectFilterMessages`                                                                                                                                     |
| `@atlasng/design-system/rich-tooltip`                        | `RichTooltip`, `RichTooltipTrigger`, `RichTooltipClose`, and its content directives                                                                                                         |
| `@atlasng/design-system/scroll-area`                         | `ScrollArea`                                                                                                                                                                                |
| `@atlasng/design-system/search-field`                        | `SearchField`, `provideSearchFieldMessages`                                                                                                                                                 |
| `@atlasng/design-system/search-highlight`                    | `SearchHighlight`                                                                                                                                                                           |
| `@atlasng/design-system/search-list`                         | `SearchList`, `SearchListOption`, `provideSearchListMessages`                                                                                                                               |
| `@atlasng/design-system/separator-wrap`                      | `SeparatorWrap`, `separatorWrapSegments`, `DEFAULT_SEPARATOR_WRAP_CHARACTERS`                                                                                                               |
| `@atlasng/design-system/snackbar`                            | `Snackbar`, `createSnackbarConfig`, `SnackbarConfig`, `SnackbarData` (`SnackBar*` names are deprecated aliases), `provideSnackbarMessages`                                                  |
| `@atlasng/design-system/table`                               | `Table` and its column and template APIs                                                                                                                                                    |
| `@atlasng/design-system/table/columns`                       | Ready-made header, cell, and summary definitions, `provideCheckboxColumnMessages`                                                                                                           |
| `@atlasng/design-system/table-of-contents`                   | `TableOfContents`, `provideTableOfContentsMessages`                                                                                                                                         |
| `@atlasng/design-system/version-control`                     | `VersionControl`, the built-in file formats, `provideVersionControlMessages`                                                                                                                |
| `@atlasng/design-system/youtube-player`                      | `YouTubePlayer`, `provideYouTubePlayerConfig`, `provideYouTubePlayerMessages`                                                                                                               |

Error codes are exported from `@atlasng/design-system/errors` as `DesignSystemErrorCode` and re-exported from `@atlasng/design-system`.

```ts
import { Component } from '@angular/core';
import { Notice } from '@atlasng/design-system/indicators/notice';

@Component({
  selector: 'app-maintenance',
  imports: [Notice],
  template: `<ang-notice variant="warning">…</ang-notice>`,
})
export class Maintenance {}
```

A few components with notable options:

- **Table:** `Table` wraps `@swimlane/ngx-datatable`. `@atlasng/design-system/table/columns` provides text and checkbox headers (`TextHeaderCellDefinition`, `CheckboxHeaderCellDefinition`); text, number, checkbox, link, code, and chip cells (`TextCellDefinition`, `NumberCellDefinition`, `CheckboxCellDefinition`, `LinkCellDefinition`, `CodeCellDefinition`, `ChipCellDefinition`); and a number summary cell (`NumberSummaryCellDefinition`). Name row checkboxes with the checkbox cell's `labelFn` or `labelProp` config; otherwise they are named by row number. Tables default to the `striped` appearance and also support `grid`, `vertical-rules`, and `none`.
- **Animated arrow:** put `<ang-animated-arrow />` inside a link, such as an `angTextLink`, to end it with an `arrow_right_alt` icon that slides toward the inline end when the link is hovered or has keyboard focus. Inside a `matButton`, add `matButtonIcon iconPositionEnd` to place it in the end icon slot. The arrow stays in place under `prefers-reduced-motion: reduce`. Customize the distance and duration with `ds.animated-arrow-overrides((offset: ..., duration: ...))`.
- **Card:** `<ang-card>` shows an image, a label, and projected content, with actions marked `angCardAction` placed at the start of the action row or at its end with a static `alignment="end"` attribute, and content marked `angCardFreeContent` shown after the action row. Set an `icon` (an SVG icon name, or `{ fontIcon }` for a font icon) to show it before the label instead of the image, and an `eyebrow` to show short text above the label. The `elevated`, `flat`, and `outlined` variants differ only in their decoration. Set `link` to make the whole card a link named by its label (and `external` to open it in a new tab); linked cards show no actions, so don't project links or other controls into them.
- **Description list:** add `angDescriptionList` to a `<dl>` to show label and value pairs in two columns, such as dataset metadata. Wrap each `<dt>` and `<dd>` pair in a `<div>` so screen readers keep the label with its value. The label column fits its longest label, up to half the width by default, and values take the rest, and both wrap anywhere. Customize it with `ds.description-list-overrides(...)`.
- **Header shell:** `<ang-header-shell>` is the sticky page header with responsive navigation, app-wide actions marked `angHeaderShellAction`, and help and apps buttons. It starts with a skip link to the element marked `angSkipLinkTarget`. Pair it with `<ang-navigation-container>` for the local navigation and apps drawers, passing their `leftMenuId` and `rightMenuId` to `localNavigationControls` and `appsMenuControls`. The drawers are registered with `DrawerCoordinator` from `@atlasng/cdk`, so opening them closes other registered drawers and vice versa. The navigation container fills the visible window below a 3.5rem header shell; when the header is taller, put both in a full-height flex column (for example `display: flex; flex-direction: column; height: 100dvh`) and the container fills the space left below the header. Customize it with `ds.header-shell-overrides(...)`.
- **Layout regions:** views mark parts for regions that a surrounding layout owns, such as `drawer` or `side-panel`, with `<ng-template angLayoutRegion="drawer" panel="filters" label="Filters" icon="tune">` or `*angLayoutRegion="'header'"`. Each fill goes to the nearest layout host up the injector tree that owns the region name, in registration order, and renders in place when no host owns it (dev mode warns when hosts exist but none owns the name). Layout components declare their regions with `providers: [provideLayoutRegionHost('header', 'side-panel')]`, read them with `inject(LayoutRegionHost).region(name)`, and render them with `[angLayoutRegionSlot]="region.hostFills()"`. Content marks where a region moves at small widths with `<ng-container angLayoutRegionOutlet="side-panel" />`; while the host sets `region.useOutlet`, the fills move there and keep their state. Find a fill by panel name or template with `region.find(...)`.
- **Notice:** highlights static page content in the `info` (default), `success`, `warning`, `critical`, or `unavailable` variant. The non-default variants use the extended level colors described below.
- **Overline:** a short uppercase label above a heading, in the theme's `label-small` font, size, and line height at bold weight, with 0.3px letter spacing in every brand. Use `<ang-overline>`, or add `angOverline` to the element whose semantics fit, such as a heading or a `span` inside one. Write the text in sentence case so screen readers read words instead of letters. It defaults to the `primary` color; change it with `ds.overline-overrides((color: ...))`. HRA apps use `on-primary-container`, because HRA's light `primary` falls below 4.5:1 contrast on `surface-container` and darker surfaces.
- **Separator wrap:** the `angSeparatorWrap` component renders a string with a line break opportunity (`<wbr>`) after each run of separators, so URLs, IRIs, IDs, and file names wrap at readable points instead of overflowing. It breaks after `/`, `.`, `_`, `-`, `:`, `?`, `=`, `&`, and `#` by default; set `angSeparatorWrapCharacters` to a string of characters or a list of symbols to change them. Copied text matches the original string, and the component adds no styles. `separatorWrapSegments` returns the same segments outside a template.
- **Skip link:** `<ang-skip-link>` is hidden until it receives focus, then moves focus to the page's main content without leaving the current route. Mark that element with `angSkipLinkTarget`, usually on `<main>`; the directive gives it an id and `tabindex="-1"` when it needs them. When several targets are on the page, the link goes to the first one in the document. An explicit `anchorId` takes precedence, and with neither the link is disabled.
- **Skeleton:** stands in for loading content as a `text` line (default), `circle`, or `rect`. Size it from the surrounding styles, and set `lines` to stack several text lines. It is hidden from assistive technology, so set `aria-busy` on the loading region.

## Localization

Components that show library-owned text (chrome), such as "Clear search" or "5 of 120", read it from messages built on the [core localization API](../core/README.md#localization). `@atlasng/design-system/i18n` exports `provideDesignSystemMessages`, which sets the text of every localized component at once, keyed by component:

```ts
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';

provideDesignSystemMessages({
  searchField: { label: 'Suchen', clearLabel: 'Suche löschen' },
  resultsIndicator: { summary: ({ value, total }, { number }) => `${number(value)} von ${number(total)}` },
});
```

Text resolves from lowest to highest precedence:

1. The component's English defaults.
2. `provideDesignSystemMessages`.
3. The component's own provider, such as `provideSearchFieldMessages`, for a subtree.
4. The component's `messages` input, for one instance: `<ang-search-field [messages]="{ clearLabel: 'Effacer' }" />`.

Nested providers merge over their parent's, so they only need the text they change. Each provider also accepts a signal, or a factory that runs in an injection context, to switch languages at runtime, for example from a translation library:

```ts
provideDesignSystemMessages(() =>
  toSignal(inject(TranslocoService).selectTranslateObject('designSystem'), { initialValue: {} }),
);
```

Every component with library-owned text has a `provideXxxMessages` provider and a `messages` input, except the snackbar, which takes a `closeLabel` option instead of an input, and the table's checkbox cells, which read their column config.

Text that is specific to one usage (content), such as the search field's `label` "Search organs" or an `aria-label`, stays a regular input and takes precedence over messages.

## Icons

`provideIcons` from `@atlasng/design-system/icons` registers the [`@atlasng/icons`](../resources/icons/README.md) icon font, SVG sprite, and SVG literals with `MatIconRegistry`. Install `@atlasng/icons` separately; the design system does not depend on it.

```ts
import { provideIcons } from '@atlasng/design-system/icons';
import * as literals from '@atlasng/icons/literals';

export const appConfig: ApplicationConfig = {
  providers: [
    provideIcons({ spriteUrl: 'assets/ang-icons/sprite.svg' }), // or { literals }
  ],
};
```

```html
<mat-icon fontSet="ang-icons">heart</mat-icon>
<!-- needs the @atlasng/icons CSS -->
<mat-icon svgIcon="ang:heart" />
```

The font set alias `ang-icons` is always registered. `spriteUrl` and `literals` register SVG icons in the `ang` namespace (change it with `namespace`). `literals` accepts icon names (`{ heart: angIconHeart }`) or the `@atlasng/icons/literals` module namespace; export names are converted to icon names with `toIconName`.

With server-side rendering, the server requests `spriteUrl` too. Angular resolves a relative URL against the request URL, so the sprite must be reachable from the server at that address; otherwise pass an absolute URL. `literals` need no request.

### Icon inputs

Components that accept an icon, such as `HeaderShellNavigationItem.icon` and `SocialMediaButtonDefinition.icon`, take an `AnyIcon`. A string is an SVG icon name, and an object picks the kind explicitly:

```ts
const svg: AnyIcon = 'ang:heart'; // same as { svgIcon: 'ang:heart' }
const font: AnyIcon = { fontIcon: 'home' }; // default font set
const angFont: AnyIcon = { fontIcon: 'heart', fontSet: 'ang-icons' };
```

To accept an icon in your own component, resolve the input with `iconAttribute` and render it with `Icon`:

```ts
readonly icon = input(undefined, { transform: iconAttribute });
```

```html
<mat-icon [angIcon]="icon()" />
```

## Sass API

Load the Sass API with `@use '@atlasng/design-system' as ds;`.

### Token overrides

Each component exposes an `<component>-overrides` mixin that sets its `--ang-<component>-*` CSS variables. Use it at the root of a stylesheet to change the component everywhere, or inside a selector to scope the change. Unknown token names are a compile-time error.

```scss
@use '@atlasng/design-system' as ds;

:root {
  @include ds.notice-overrides(
    (
      container-shape: 0,
    )
  );
}

.dark-footer {
  @include ds.footer-overrides(
    (
      background-color: #1c1b1f,
    )
  );
}
```

The available tokens for each component are listed in its [token file](src/sass/tokens). A `typescale(<prefix>, <style>)` entry there stands for the `<prefix>-font`, `-size`, `-weight`, `-line-height`, and `-tracking` tokens.

### Token functions

Functions ending in `-token` return a CSS variable name, which you use to declare or override a variable. Functions ending in `-slot` return a `var(...)` reference, which you use to read one. Every `-slot` function accepts an optional fallback as its last argument.

- `sys-token($name)` and `sys-slot($name)` reference Angular Material system tokens (`--mat-sys-*`). Unknown names are a compile-time error.
- `ext-token($name)` and `ext-slot($name)` reference extended tokens (`--ang-ext-*`, see [Extended level colors](#extended-level-colors)). `ext-sys-slot($ext-name, $sys-name)` reads an extended token and falls back to a system token.
- `<component>-slot($name)` reads a component token, falling back to its default value. Unknown names are a compile-time error, and so is passing a fallback for a token whose default is already a complete value, such as an `ext-sys-slot(...)` chain or a literal.

```scss
@use '@atlasng/design-system' as ds;

.my-panel {
  color: ds.sys-slot(on-surface); // var(--mat-sys-on-surface)
  border-color: ds.ext-sys-slot(info, outline); // var(--ang-ext-info, var(--mat-sys-outline))
  background: ds.footer-slot(background-color); // var(--ang-footer-background-color, var(--mat-sys-surface-variant))
  #{ds.sys-token(primary)}: #6750a4; // --mat-sys-primary: #6750a4
}
```

### Defining component tokens

Libraries that ship their own components can define tokens the same way. Describe them in a config map with a `namespace` and each token's default value, then wrap `apply-overrides` and `slot`:

```scss
@use '@atlasng/design-system' as ds;

$config: (
  namespace: 'my-panel',
  tokens: (
    heading-color: ds.sys-token(on-surface),
  ),
);

@mixin overrides($overrides) {
  @include ds.apply-overrides($overrides, $config); // --ang-my-panel-heading-color: ...
}

@function slot($token, $fallback: null) {
  // var(--ang-my-panel-heading-color, var(--mat-sys-on-surface))
  @return ds.slot($token, $config, $fallback: $fallback);
}
```

Helpers that take a token config, such as `ds.slot`, `ds.typography`, and `ds.apply-overrides`, take it after their required arguments. Pass any optional arguments after the config by keyword, for example `ds.slot($token, $config, $fallback: $fallback)`.

`ds.typescale($prefix, $style)` returns the `<prefix>-font`, `-size`, `-weight`, `-line-height`, and `-tracking` tokens of a Material type style, and `ds.merge-tokens($maps...)` merges token maps, with later maps winning:

```scss
$config: (
  namespace: 'my-panel',
  tokens: ds.merge-tokens(
      (
        heading-color: ds.sys-token(on-surface),
      ),
      ds.typescale(heading, title-medium)
    ),
);
```

`ds.typography($prefix, $config)` sets `font-family`, `font-size`, `font-weight`, `line-height`, and `letter-spacing` from those tokens, and `ds.text-style($prefix, $config)` also sets `color` from `<prefix>-color`, for example `@include ds.text-style(heading, $config)`. Pass `$color-token` by keyword to read a different one, as in `ds.text-style(heading, $config, $color-token: link-color)`.

### Style helpers

- `ds.focus-ring($color, $width: 2px, $offset: null)` sets a solid `outline` and `outline-offset`.
- `ds.state-color($color, $state)` returns `$color` at the opacity of a Material state layer (`hover`, `focus`, `pressed`, or `dragged`).
- `ds.motion-safe` and `ds.reduced-motion` wrap their content in a `prefers-reduced-motion: no-preference` or `reduce` media query.

```scss
.my-button {
  &:hover {
    background: ds.state-color(--mat-sys-primary, hover);
  }

  &:focus-visible {
    @include ds.focus-ring(ds.sys-slot(primary), $offset: 2px);
  }

  @include ds.motion-safe {
    transition: background 200ms;
  }
}
```

### Defaults

Include `ds.defaults()` once at your app root to apply every AtlasNG default style. New defaults are added to it, so apps pick them up without changes. Pass `$include` or `$exclude` with feature names to pick which ones apply:

| Feature            | Applies                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| `mat-button`       | AtlasNG tokens for Angular Material buttons, with one-line labels (`ds.mat-button-defaults()`) |
| `mat-form-field`   | AtlasNG tokens for Angular Material form fields (`ds.mat-form-field-defaults()`)               |
| `mat-progress-bar` | AtlasNG tokens for Angular Material progress bars (`ds.mat-progress-bar-defaults()`)           |
| `mat-slider`       | AtlasNG tokens for Angular Material sliders (`ds.mat-slider-defaults()`)                       |
| `mat-snack-bar`    | Nothing; deprecated, see below (`ds.mat-snack-bar-defaults()`)                                 |
| `mat-tree`         | Transparent background for Angular Material trees (`ds.mat-tree-defaults()`)                   |
| `text-selection`   | Theme colors for selected text (`ds.text-selection-styles()`)                                  |

```scss
@include ds.defaults($exclude: text-selection);
```

Each feature's mixin can also be included on its own. `ds.mat-all-defaults()` applies every Material feature.

`mat-snack-bar` and `ds.mat-snack-bar-defaults()` are deprecated no-ops; remove them. The `Snackbar` component now loads the rule that moves a snackbar with the `ang-snackbar--top-panel` panel class below the app header. `createSnackbarConfig` adds that class when `verticalPosition` is `'top'`. The rule keeps clear the header height from `--ang-header-shell-height`, falling back to 3.5rem, plus a 1rem gap. Change them with `ds.snackbar-overrides((top-offset: ..., top-gap: ...))`; set `top-offset: 0rem` in apps without a header.

Text selection defaults to the `tertiary-container` and `on-tertiary-container` pair; override both together with `ds.text-selection-overrides((background-color: ..., text-color: ...))`. Forced colors mode keeps the system highlight colors.

### Breakpoints

The `breakpoint` mixin and function generate media queries from named widths (`x-small` 0, `small` 37.5em, `medium` 60em, `large` 80em, `x-large` 120em). The widths are in `em`, so they follow the user's font size; at the default 16px they are 600, 960, 1280, and 1920px. Add `only` or `down` to change the range; the default range is that width and up.

```scss
@include ds.breakpoint(medium) {
  /* 60em and wider */
}
@include ds.breakpoint(small only) {
  /* 37.5em up to 60em */
}

@media screen and #{ds.breakpoint(medium down)} {
  /* custom media query */
}
```

Named breakpoints up to `$print-breakpoint` (default `large`) also apply to print. Configure `$breakpoints` and `$print-breakpoint` with `@use '@atlasng/design-system' as ds with (...)`.

### Prominent weights

Angular Material only defines prominent weights for label large and label medium (`--mat-sys-label-large-weight-prominent` and `--mat-sys-label-medium-weight-prominent`). `prominent-weights($overrides)` emits `--mat-sys-<style>-weight-prominent` for the other typescale styles from `<style>-weight-prominent` entries, such as the ones in a `$typography-overrides` map from `generate-typography-scss`. Include it next to `mat.theme` with the same overrides:

```scss
.light-theme {
  @include mat.theme($theme, $typography-overrides);
  @include ds.prominent-weights($typography-overrides);
}
```

`sys-slot` and component slots that read one of these weights fall back to `700` when it isn't set, so text stays bold if an app leaves out `prominent-weights` or a theme has no entry for that style.

### Extended level colors

`ext-level-colors($name, $palette, $theme-type)` emits status color roles that Angular Material does not provide, as `--ang-ext-*` CSS variables: `--ang-ext-<name>`, `--ang-ext-on-<name>`, `--ang-ext-<name>-container`, `--ang-ext-on-<name>-container`, and `--ang-ext-on-<name>-container-variant`. Include it next to `mat.theme`, once per level:

```scss
@use '@angular/material' as mat;
@use '@atlasng/design-system' as ds;

.light-theme {
  @include mat.theme($theme);
  @include ds.ext-level-colors(info, $info-palette, light);
}
```

Palettes need tones `10`, `20`, `30`, `40`, `80`, `90`, and `100`. The variant role reads tones `30` and `80` from an optional nested `variant` sub-palette and otherwise from the palette itself. `$theme-type` accepts `light`, `dark`, or `color-scheme` (which emits `light-dark()` values).

You don't have to define every level. A component that uses a level you haven't emitted falls back to a related Material role. For example, the `critical` notice uses `var(--ang-ext-critical, var(--mat-sys-error))`, so it follows the theme's error colors unless you emit a `critical` level.

Product and organ icons use the `product` and `organ` levels (`--ang-ext-product`, `--ang-ext-on-product`, `--ang-ext-organ`, and `--ang-ext-on-organ`). Emit them like any other level. Their palettes hold the colors designers pick for each brand and color mode at the tones those roles read (`40` and `100` in light mode, `80` and `20` in dark mode). Set the tones they don't use to black or white.

### Data visualization colors

`viz-colors($theme-type, $overrides)` emits colors for charts and other data visualizations as `--ang-ext-viz-*` CSS variables. Include it next to `mat.theme`:

```scss
.light-theme {
  @include mat.theme($theme);
  @include ds.viz-colors(
    light,
    (
      focal: (
        light: #006b9b,
        dark: #58c8f2,
      ),
    )
  );
}
```

- `focal` colors a chart with a single series. Each brand sets its own, so it has no default; read it with `ds.ext-sys-slot(viz-focal, primary)`.
- `categorical-red`, `-orange`, `-gold`, `-green`, `-teal`, `-blue`, `-violet`, and `-magenta` color unordered series and their legend. They don't show order or amount.
- `sequential-01` to `-06` run from fewest to most. Put text and icons on a step in its `on-sequential-01` to `-06` color. Give steps below 3:1 against the surface an outline or show their values as text.
- `diverging-negative-3` to `diverging-positive-3` color values below and above the `diverging-0` midpoint.

The categorical, sequential, and diverging colors are the same in every brand and need no overrides. Each override is a map with `light` and `dark` colors. `$theme-type` accepts `light`, `dark`, or `color-scheme` (which emits `light-dark()` values).
