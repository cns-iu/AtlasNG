# @atlasng/cdk

Low-level building blocks for AtlasNG component authors. The CDK holds behavior and infrastructure that components share, with no visual design of its own.

## Installation

```bash
npm install @atlasng/cdk
```

## Usage

### Style loader

`StyleLoader` attaches a component's styles to the application once, without rendering the component anywhere in the page. This lets directives and other template-less features ship styles the same way components do. The service is adapted from an internal Angular CDK service.

Define a component that only carries styles, then load it where the styles are needed. Repeated calls with the same component have no further effect, and loaded styles are removed when the application is destroyed.

```ts
import { Component, Directive, inject, ViewEncapsulation } from '@angular/core';
import { StyleLoader } from '@atlasng/cdk';

@Component({
  template: '',
  styleUrl: './highlight.scss',
  encapsulation: ViewEncapsulation.None,
})
class HighlightStyles {}

@Directive({
  selector: '[appHighlight]',
  host: { class: 'app-highlight' },
})
export class Highlight {
  constructor() {
    inject(StyleLoader).load(HighlightStyles);
  }
}
```

### Breakpoints

`watchBreakpoint` returns a signal that tracks the same expressions as the design-system Sass `breakpoint()` mixin: a breakpoint name or length, optionally followed by `up`, `down`, or `only`. Pass a list to match any of several expressions. `watchActiveBreakpoint` returns the name of the active breakpoint. Both are built on the Angular CDK `BreakpointObserver` and must be called in an injection context or given an `injector` option.

```ts
import { computed, Component } from '@angular/core';
import { watchActiveBreakpoint, watchBreakpoint } from '@atlasng/cdk';

@Component({/* ... */})
export class Gallery {
  readonly isDesktop = watchBreakpoint('medium');
  readonly isCompact = watchBreakpoint(['small down', 'x-large']);
  readonly breakpoint = watchActiveBreakpoint();
  readonly columns = computed(() => (this.breakpoint() === 'x-small' ? 1 : 3));
}
```

The defaults match the design-system `$breakpoints` map, in `em`, so the queries follow the user's font size. If an application reconfigures that map, provide the same values with `provideBreakpoints({ ... })`. Use `breakpointQuery` to get the media condition for an expression directly.

### Sorting

`injectSorted` returns a signal of items sorted by a string `key`, compared with the application locale, or by a custom `compare` function. Pass exactly one of the two. `direction` (`'asc'` by default or `'desc'`) and `disabled` accept values or signals, and items that compare equal keep their input order. Like the breakpoint watchers, it must be called in an injection context or given an `injector` option.

```ts
import { Component, input } from '@angular/core';
import { injectSorted, SortDirection } from '@atlasng/cdk';

@Component({/* ... */})
export class OptionList {
  readonly options = input.required<{ label: string; count: number }[]>();
  readonly direction = input<SortDirection>('asc');
  readonly byLabel = injectSorted({ items: this.options, key: (option) => option.label, direction: this.direction });
  readonly byCount = injectSorted({ items: this.options, compare: (a, b) => b.count - a.count });
}
```

`injectSortedGroups` sorts items within groups, keeping each item in its group. Groups are nested arrays, or objects whose items are found with `groupItems`, either a property name or an accessor. Groups keep their input order unless `groupKey` or `groupCompare` is given, with `groupDirection` for their direction. Each result group is a new array of sorted items whose `source` is the input group.

```ts
readonly formatGroups = injectSortedGroups({ groups: this.nestedFormats, key: (format) => format.label });

readonly sections = injectSortedGroups({
  groups: this.sections,
  groupItems: 'formats',
  key: (format) => format.label,
  groupKey: (section) => section.label,
});
// @for (section of sections(); track section.source) { {{ section.source.label }} @for (format of section; ...) }
```

Keys are compared with `injectCollator()`, an `Intl.Collator` for `LOCALE_ID` that orders numbers numerically (`Item 2` before `Item 10`) and ignores case and accents. Use it directly when you need a comparator, and change its options with `provideCollatorOptions({ ... })`, which merges them over the defaults and any parent's options.

`toComparator` turns a `SortBy` value into a comparator for `compare`: the name of a string property sorts by that property with the collator, a compare function is used as is, `undefined` sorts by the default property, and `null` treats every pair as equal. The sort is a signal or function read on every comparison, so a component input works, even a required one. Pass a collator, or injector options to create one outside an injection context.

```ts
readonly sort = input<SortBy<Format>>();
readonly formatGroups = injectSortedGroups({
  groups: this.nestedFormats,
  compare: toComparator(this.sort, 'label'),
  disabled: () => this.sort() === null,
});
```

### Drawer coordinator

`DrawerCoordinator` keeps overlay drawers from different components mutually exclusive: when one registered drawer group opens, every other open group is closed. Call `register` in an injection context with a function that reports whether the group is open and one that closes it. The registration ends when the component is destroyed.

```ts
import { Component, inject, model } from '@angular/core';
import { DrawerCoordinator } from '@atlasng/cdk';

@Component({/* ... */})
export class SettingsDrawer {
  readonly open = model(false);

  constructor() {
    inject(DrawerCoordinator).register(
      () => this.open(),
      () => this.open.set(false),
    );
  }
}
```

### Announcements

`@atlasng/cdk/a11y` provides the `angAnnounce` directive, which reads changes to a text to screen readers with the Angular CDK `LiveAnnouncer` once the text stops changing. Typing in a search field then queues one announcement instead of one per keystroke. The initial text and empty texts are not announced.

```html
<span [angAnnounce]="resultsText()" [angAnnounceDisabled]="quiet()">{{ resultsText() }}</span>
```

The delay defaults to 1000 ms. `politeness` and `duration` fall back to the `LiveAnnouncer` defaults. Change them per element with the `angAnnounceDelay`, `angAnnouncePoliteness`, and `angAnnounceDuration` inputs, or below an injector with `provideAnnounceConfig({ delay: 500, politeness: 'assertive' })`.

### Visually hidden content

`@atlasng/cdk/a11y` provides the `angVisuallyHidden` directive, which hides an element visually while keeping it available to screen readers. It adds the Angular CDK `cdk-visually-hidden` class and loads its styles once through `StyleLoader`, so components don't need to include the `cdk.a11y-visually-hidden` Sass mixin.

```html
<span angVisuallyHidden>Opens in a new tab</span>
```

### New-tab hint

`angNewTabHint` (`@atlasng/cdk/a11y`) describes a link that opens in a new tab with a localized "Opens in a new tab" hint through `aria-describedby`, so it is announced even when the link has an `aria-label`. It reads the target resolved by an `angAnyLink` on the same element, or its own `target` input, and adds the hint only for targets that open a new browsing context. Merge your own descriptions with its `aria-describedby` input.

```html
<a angNewTabHint angAnyLink="https://example.com" target="_blank">Example</a>
```

Localize the hint with `provideNewTabHintMessages`, `provideCdkMessages` (`@atlasng/cdk/i18n`), or the `angNewTabHintMessage` input.

### ARIA forwarding

When a component passes ARIA attributes on to an element inside a third-party component that offers no input for them, `injectAriaForwarding(element, attributes)` (`@atlasng/cdk/a11y`) writes them after rendering. Prefer binding them in your own template when you can. The attributes are not in server-rendered HTML; hydration adds them.

```ts
private readonly scrollbar = viewChild.required(NgScrollbar);
readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

constructor() {
  injectAriaForwarding(
    () => this.scrollbar().adapter.viewportElement,
    () => ({ 'aria-label': this.ariaLabel() }),
  );
}
```

### Search

`@atlasng/cdk/search` is a headless search layer. `injectSearch` searches a list with the injected `SearchEngine` and returns a read-only Angular `Resource` of the results (`value`, `status`, `error`, `isLoading`, `hasValue()`), plus an `items` signal, a `suggestions` resource, and `reload()` and `destroy()`. The default engine ignores case and accents, requires every word of the term to match, and ranks exact matches, then prefixes, then word prefixes, then other matches. Each result carries match ranges; `highlightSegments` splits text at them, and the `SearchHighlight` component from `@atlasng/design-system/search-highlight` renders them with `<mark>`.

```ts
import { Component, signal } from '@angular/core';
import { injectSearch } from '@atlasng/cdk/search';
import { SearchHighlight } from '@atlasng/design-system/search-highlight';

@Component({
  imports: [SearchHighlight],
  template: `
    @for (result of search.value(); track result.item.id) {
      <span [angSearchHighlight]="result.item.label" [angSearchHighlightRanges]="result.matches?.[0]?.ranges"></span>
    }
  `,
})
export class OrganList {
  readonly term = signal('');
  readonly search = injectSearch({ items: ORGANS, term: this.term, fields: ['label'] });
}
```

Every `injectSearch` option accepts a value, a signal, or a function such as `() => this.filter().term`, so options can come from component inputs, including required ones. Pass `order: 'source'` to keep matches in item order, for example in a filter list. Pass `filter` to restrict the results and suggestions to the items a predicate accepts without rebuilding the index; `limit` is applied after it, also when the term is shorter than `minLength` and every item is returned. Because function options are called to read their value, wrap the predicate in a signal or a function that returns it, such as `filter: () => this.isVisible`. `suggestions.value()` holds values of `suggestionField` (or the items themselves when they are strings or numbers) with their match ranges, ready for `angSearchHighlight`.

Use `provideSearch({ debounce, minLength, suggestionLimit }, withCustomEngine(...))` in application, route, or component providers to change the defaults or swap the engine. A nested configuration is merged over its parent's, and `withDefaultEngine()` restores the built-in engine below a custom one. Result limits are set per call only, so a global default never truncates a filter list. Engines implement `SearchEngine`, must honour the `filter` of a query and of `suggest`, and may return results synchronously or as a promise. As with every resource, `value()` throws while an asynchronous search is in the `'error'` status, so check `hasValue()` first or read `items()`, which is empty in that case. See the JSDoc in [libs/cdk/search/src](search/src) for the full API.

### Error codes

Error codes are exported from `@atlasng/cdk/errors` as `CdkErrorCode` and re-exported from `@atlasng/cdk`.
