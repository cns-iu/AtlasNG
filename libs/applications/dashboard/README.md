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
