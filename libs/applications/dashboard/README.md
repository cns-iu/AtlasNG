# @atlasng/dashboard

Dashboard application library, built from AtlasNG design-system components and Angular Material.

The library is in early development; its public API may still change.

## Dashboard view

`ang-dashboard-view` shows a heading and the dashboard content projected into it.

### Usage

```ts
import { Component } from '@angular/core';
import { DashboardView } from '@atlasng/dashboard';

@Component({
  imports: [DashboardView],
  template: `
    <ang-dashboard-view heading="Overview">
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

| Token            | Default                           |
| ---------------- | --------------------------------- |
| `heading-color`  | `on-surface`                      |
| `heading-weight` | `headline-small-weight-prominent` |

## Dashboard routes

`createDashboardRoutes(site, pages)` creates the standard dashboard routes from the component and data of each page. Paths
are relative, so the routes can be used at the root of an app or as the `children` of another route.

| Page           | Path            | Title                     |
| -------------- | --------------- | ------------------------- |
| `home`         | (base path)     | `Dashboard \| <site>`     |
| `dataCoverage` | `data-coverage` | `Data coverage \| <site>` |
| `usage`        | `usage`         | `Usage \| <site>`         |
| `glossary`     | `glossary`      | `Glossary \| <site>`      |

Each page needs a `component` and a `resolve` object with one resolver per key of its route data. `DashboardRouteData`
requires `breadcrumbs`; pages can add their own keys.

```ts
import { createDashboardRoutes } from '@atlasng/dashboard';

export const routes = createDashboardRoutes('My Site', {
  home: {
    component: HomePage,
    resolve: { breadcrumbs: () => [{ label: 'Home', path: '/' }] },
  },
  dataCoverage: { component: DataCoveragePage, resolve: { breadcrumbs: dataCoverageBreadcrumbs } },
  usage: { component: UsagePage, resolve: { breadcrumbs: usageBreadcrumbs } },
  glossary: { component: GlossaryPage, resolve: { breadcrumbs: glossaryBreadcrumbs } },
});
```

## Development

```sh
npx nx test dashboard
npx nx lint dashboard
npx nx build dashboard
npx nx storybook dashboard # http://localhost:4405
```
