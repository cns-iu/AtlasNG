import type { Type } from '@angular/core';
import type { ResolveFn, Routes } from '@angular/router';

/** Data available to every dashboard page. */
export interface DashboardRouteData {
  /** Breadcrumbs of the page, from the outermost to the current page. */
  readonly breadcrumbs: readonly { readonly label: string; readonly path: string }[];
}

/** Component and data of a dashboard page. The helper sets the path and title. */
export interface DashboardPageRoute<T extends DashboardRouteData = DashboardRouteData> {
  /** Component shown at the route. */
  readonly component: Type<unknown>;
  /** Resolvers for the page's data, keyed by the name the data is available under. */
  readonly resolve: { readonly [K in keyof T]: ResolveFn<T[K]> };
}

/** Pages shown by the standard dashboard routes. */
export interface DashboardPages<T extends DashboardRouteData = DashboardRouteData> {
  /** Landing page, shown at the base path. */
  readonly home: DashboardPageRoute<T>;
  /** Page shown at `data-coverage`. */
  readonly dataCoverage: DashboardPageRoute<T>;
  /** Page shown at `usage`. */
  readonly usage: DashboardPageRoute<T>;
  /** Page shown at `glossary`. */
  readonly glossary: DashboardPageRoute<T>;
}

/**
 * Creates the standard dashboard routes: the base path, `data-coverage`, `usage`, and `glossary`.
 * Paths are relative, so the routes can be used at the root of an app or as the `children` of another route.
 *
 * @param site Name of the site, shown after the page name in each title.
 * @param pages Component and data resolvers of each page.
 * @returns The dashboard routes.
 */
export function createDashboardRoutes<T extends DashboardRouteData = DashboardRouteData>(
  site: string,
  pages: DashboardPages<T>,
): Routes {
  return [
    { path: '', pathMatch: 'full', title: `Dashboard | ${site}`, ...pages.home },
    { path: 'data-coverage', pathMatch: 'full', title: `Data coverage | ${site}`, ...pages.dataCoverage },
    { path: 'usage', pathMatch: 'full', title: `Usage | ${site}`, ...pages.usage },
    { path: 'glossary', pathMatch: 'full', title: `Glossary | ${site}`, ...pages.glossary },
  ];
}
