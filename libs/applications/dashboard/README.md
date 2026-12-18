# @atlasng/dashboard

Dashboard application library, built from AtlasNG design-system components and Angular Material.

The library is in early development; its public API may still change.

## Routes

`createDashboardRoutes(site, siteUrl)` creates the dashboard's routes. Every route shows `ang-dashboard-view` and sets
its `heading`, `breadcrumbs`, and `content` inputs from the route's `data`, with a `<page> | <site>` title:

| Path            | Heading       | Content                     | Breadcrumbs                               |
| --------------- | ------------- | --------------------------- | ----------------------------------------- |
| `''`            | Dashboard     | `DashboardHomePage`         | Home / `<site> Dashboard`                 |
| `data-coverage` | Data coverage | `DashboardDataCoveragePage` | Home / `<site> Dashboard` / Data coverage |
| `usage`         | Usage         | `DashboardUsagePage`        | Home / `<site> Dashboard` / Usage         |
| `glossary`      | Glossary      | `DashboardGlossaryPage`     | Home / `<site> Dashboard` / Glossary      |

The Home breadcrumb links to `siteUrl`, and the dashboard breadcrumb links to `/`. The route data is typed as
`DashboardRouteData`. Provide the router with `withComponentInputBinding()` so the data reaches the view's inputs:

```ts
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { createDashboardRoutes } from '@atlasng/dashboard';

export const appConfig = {
  providers: [provideRouter(createDashboardRoutes('My Site', 'https://example.com'), withComponentInputBinding())],
};
```

The page components are blank for now. They hold only a page's content.

## Dashboard view

`ang-dashboard-view` shows a header with breadcrumbs and a heading, followed by the dashboard content: the `content`
component, then any projected content.

| Input         | Type                        | Description                                                   |
| ------------- | --------------------------- | ------------------------------------------------------------- |
| `heading`     | `string`                    | Required. Heading shown above the content.                    |
| `breadcrumbs` | `readonly BreadcrumbItem[]` | Breadcrumb trail shown above the heading. Hidden when empty.  |
| `content`     | `Type<unknown>`             | Component shown as the content, before any projected content. |

### Usage

```ts
import { Component } from '@angular/core';
import { DashboardView } from '@atlasng/dashboard';

@Component({
  imports: [DashboardView],
  template: `
    <ang-dashboard-view heading="Overview" [breadcrumbs]="[{ name: 'Home', command: '/' }, { name: 'Overview' }]">
      <!-- dashboard content -->
    </ang-dashboard-view>
  `,
})
export class DashboardPage {}
```

### Styling

Override the dashboard view's tokens with the `dashboard-view-overrides` mixin:

```scss
@use '@atlasng/dashboard' as dashboard;

.my-dashboard {
  @include dashboard.dashboard-view-overrides(
    (
      heading-color: red,
    )
  );
}
```

| Token                                                                     | Default                           |
| ------------------------------------------------------------------------- | --------------------------------- |
| `heading-color`                                                           | `on-surface`                      |
| `heading-font`, `heading-size`, `heading-line-height`, `heading-tracking` | `headline-small`                  |
| `heading-weight`                                                          | `headline-small-weight-prominent` |

Read a token in your own styles with `dashboard.dashboard-view-slot($name)`, for example `color: dashboard.dashboard-view-slot(heading-color)`.

## Development

```sh
npx nx test dashboard
npx nx lint dashboard
npx nx build dashboard
npx nx storybook dashboard # http://localhost:4405
```
