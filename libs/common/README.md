# @atlasng/common

Shared Angular utilities used by AtlasNG libraries and applications: a link directive that handles internal routes and external URLs in one API, a pluggable link-handling strategy, and a DOM-safe ID generator.

## Installation

```bash
npm install @atlasng/common
```

`@angular/router` is a peer dependency, but it only has to be configured when you opt into router-based link handling.

## Usage

### Links

`AnyLink` (`[angAnyLink]`) renders and navigates links. It accepts the same commands as `routerLink` (a path string, a command array, or a `UrlTree`) as well as absolute URLs, and it supports the familiar router inputs such as `queryParams`, `fragment`, `replaceUrl`, `state`, and `scroll`.

```ts
import { Component } from '@angular/core';
import { AnyLink, AnyLinkActive } from '@atlasng/common';

@Component({
  selector: 'app-nav',
  imports: [AnyLink, AnyLinkActive],
  template: `
    <nav>
      <a angAnyLink="/docs" [queryParams]="{ tab: 'intro' }" angAnyLinkActive="active" ariaCurrentWhenActive="page">
        Docs
      </a>
      <a angAnyLink="https://github.com/cns-iu/AtlasNG" target="_blank">GitHub</a>
    </nav>
  `,
})
export class Nav {}
```

On anchor-like hosts the directive sets `href`, `target`, `rel`, and `download`. On other elements it adds `tabindex="0"` (unless one is set) so the link stays keyboard-reachable, adds `role="link"` unless the host has its own role or is a `<button>`, and navigates when Enter is pressed on the host. Like an anchor, it opens the link in a new tab with `window.open` when `target` is not `_self` or Ctrl, Meta, or Shift is held.

`AnyLinkActive` (`[angAnyLinkActive]`) applies CSS classes, and optionally `aria-current`, while a link is active. Place it on the link itself or on an ancestor to track every descendant `AnyLink`. Put `ariaCurrentWhenActive` on the link itself: on an ancestor it would mark the container, not the link, as current. Use `angAnyLinkActiveOptions` to control matching (for example `{ exact: true }`) and the `isActiveChange` output to react to changes.

### Link handlers

A `LinkHandler` decides how links are resolved, navigated, and matched as active. Choose one at bootstrap with `provideLinkHandler`:

```ts
import { provideRouter } from '@angular/router';
import { provideLinkHandler, withRouterHandler } from '@atlasng/common';

bootstrapApplication(App, {
  providers: [provideRouter(routes), provideLinkHandler(withRouterHandler())],
});
```

| Feature                   | Behavior                                                                        |
| ------------------------- | ------------------------------------------------------------------------------- |
| `withRouterlessHandler()` | Default. Uses native anchors and `window.location`; no `provideRouter` needed.  |
| `withRouterHandler()`     | Navigates internal routes with the Angular Router.                              |
| `withCustomHandler(fn)`   | Uses a handler returned by `fn`, for example a subclass of `RouterLinkHandler`. |

The routerless handler still imports `UrlSerializer` and `UrlTree` from `@angular/router`, so the package must be installed, but no router configuration is required. It ignores URLs with unsafe schemes such as `javascript:` instead of passing them to `location.assign`, drops `null` and `undefined` query params the same way the Router does, and updates active state on `popstate`, `hashchange`, the Navigation API's `currententrychange` (where supported), and its own navigations. On the same changes it refreshes hrefs that depend on the current URL: relative commands, `queryParamsHandling`, and `preserveFragment`.

Use `currentUrl()` to react to URL changes, including browser back and forward. It returns a signal that changes when the path changes, plus any matrix params, query params, or fragment that are not disabled:

```ts
const pageUrl = inject(LinkHandler).currentUrl({ matrixParams: false, queryParams: false, fragment: false });
```

Only one handler feature may be passed; development builds throw if more are provided. Router-only inputs such as `state` or `skipLocationChange` produce a development warning when used with the routerless handler, which ignores `scroll` silently.

### ID generator

`IdGenerator` creates unique, DOM-safe IDs for `id`, `aria-labelledby`, and similar attributes.

```ts
import { inject } from '@angular/core';
import { IdGenerator } from '@atlasng/common';

const id = inject(IdGenerator).getId('ang-tooltip'); // "ang-tooltip-0", "ang-tooltip-1", ...
```

`getIds` creates related IDs that share one counter value. Keys are the camelCased suffixes (kebab-case, snake_case, or camelCase); pass a record to choose the keys yourself.

```ts
const ids = inject(IdGenerator).getIds('ang-card', ['label', 'help-text']);
// { label: "ang-card-0-label", helpText: "ang-card-0-help-text" }
```

IDs include the application's `APP_ID` when it is not the default `ng`. Production builds also add a random infix so that IDs from multiple Angular applications on the same page do not collide. Use `provideIdGeneratorConfig({ infix })` to set a fixed infix (`string`), always use a random one (`true`), or turn it off (`false`).

### Error codes

Error codes are exported from `@atlasng/common/errors` as `CommonErrorCode` and re-exported from `@atlasng/common`.
