import type { Type } from '@angular/core';
import type { Routes } from '@angular/router';
import type { BreadcrumbItem } from '@atlasng/design-system/buttons/breadcrumbs';
import { DashboardView } from '../dashboard-view/dashboard-view';
import { DashboardDataCoveragePage } from '../pages/data-coverage-page/data-coverage-page';
import { DashboardGlossaryPage } from '../pages/glossary-page/glossary-page';
import { DashboardHomePage } from '../pages/home-page/home-page';
import { DashboardUsagePage } from '../pages/usage-page/usage-page';

/** Data available to every dashboard page. */
export interface DashboardRouteData {
  /** Heading of the page, shown by `ang-dashboard-view`. */
  readonly heading: string;
  /** Breadcrumbs of the page: Home, the site's dashboard, then the current page. */
  readonly breadcrumbs: readonly BreadcrumbItem[];
}

/** Route data of a dashboard page, including the component projected into its dashboard view. */
export interface DashboardPageRouteData extends DashboardRouteData {
  /** Component shown as the page's content. */
  readonly content: Type<unknown>;
}

/**
 * Creates the standard dashboard routes: the base path, `data-coverage`, `usage`, and `glossary`. Each route shows an
 * `ang-dashboard-view` with the page's heading and breadcrumbs of Home / `<site> Dashboard` / page name, projects the
 * library's page component into it, and sets a `<page> | <site>` title.
 *
 * @param site Name of the site, shown in each title and in the dashboard breadcrumb.
 * @param siteUrl Link of the Home breadcrumb, such as the site's main page.
 * @returns The dashboard routes.
 */
export function createDashboardRoutes(site: string, siteUrl: string): Routes {
  return [
    {
      path: '',
      pathMatch: 'full',
      title: `Dashboard | ${site}`,
      component: DashboardView,
      data: {
        heading: 'Dashboard',
        content: DashboardHomePage,
        breadcrumbs: [
          { name: 'Home', command: siteUrl },
          { name: `${site} Dashboard`, command: '/' },
        ],
      },
    },
    {
      path: 'data-coverage',
      pathMatch: 'full',
      title: `Data coverage | ${site}`,
      component: DashboardView,
      data: {
        heading: 'Data coverage',
        content: DashboardDataCoveragePage,
        breadcrumbs: [
          { name: 'Home', command: siteUrl },
          { name: `${site} Dashboard`, command: '/' },
          { name: 'Data coverage' },
        ],
      },
    },
    {
      path: 'usage',
      pathMatch: 'full',
      title: `Usage | ${site}`,
      component: DashboardView,
      data: {
        heading: 'Usage',
        content: DashboardUsagePage,
        breadcrumbs: [
          { name: 'Home', command: siteUrl },
          { name: `${site} Dashboard`, command: '/' },
          { name: 'Usage' },
        ],
      },
    },
    {
      path: 'glossary',
      pathMatch: 'full',
      title: `Glossary | ${site}`,
      component: DashboardView,
      data: {
        heading: 'Glossary',
        content: DashboardGlossaryPage,
        breadcrumbs: [
          { name: 'Home', command: siteUrl },
          { name: `${site} Dashboard`, command: '/' },
          { name: 'Glossary' },
        ],
      },
    },
  ];
}
