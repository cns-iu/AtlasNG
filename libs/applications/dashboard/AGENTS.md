# Dashboard Guidance

- `@atlasng/dashboard` is an application library that builds the dashboard experience and may consume shared Angular, design-system, and storybook infrastructure.
- Its `layer:app-library` tag limits imports to the published libraries (`labs` and below). Only `.storybook/` configuration may import `@atlasng/internal/storybook`.
- Keep the public API additive and avoid breaking changes unless explicitly requested.
- When changing behavior, update the relevant unit tests and stories in the same feature area.
- Prefer reusing design-system primitives and internal Storybook theme tokens instead of introducing ad hoc styling.
- Validate with `npx nx test dashboard` and `npx nx lint dashboard`.

## Dashboard View

- `dashboard-view/`: `DashboardView` (`ang-dashboard-view`) is the page body. Its header shows `ang-breadcrumbs` (`breadcrumbs` input) and the `heading` input; below it, the `content` component (via `NgComponentOutlet`) and any projected content.

## Routes and Pages

- `utils/routes.ts`: `createDashboardRoutes(site, siteUrl)` builds the `''`, `data-coverage`, `usage`, and `glossary` routes. Each uses `DashboardView` as its component, and its `data` (`heading`, `breadcrumbs`, `content`) binds to the view's inputs, which requires `withComponentInputBinding()`.
- `pages/`: `DashboardHomePage`, `DashboardDataCoveragePage`, `DashboardUsagePage`, and `DashboardGlossaryPage` (`ang-dashboard-<page>-page`). They hold only page content and are blank for now; the routes pass them as the view's `content`, and their stories (`Applications/Dashboard/<Page> Page`) project them into `ang-dashboard-view`.
