import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { screen, within } from '@testing-library/angular';
import { DashboardView } from '../dashboard-view/dashboard-view';
import { DashboardDataCoveragePage } from '../pages/data-coverage-page/data-coverage-page';
import { DashboardGlossaryPage } from '../pages/glossary-page/glossary-page';
import { DashboardHomePage } from '../pages/home-page/home-page';
import { DashboardUsagePage } from '../pages/usage-page/usage-page';
import { createDashboardRoutes } from './routes';

describe('createDashboardRoutes', () => {
  it.each([
    { url: '/', page: 'Dashboard', content: DashboardHomePage, crumbs: [] },
    { url: '/data-coverage', page: 'Data coverage', content: DashboardDataCoveragePage, crumbs: ['Data coverage'] },
    { url: '/usage', page: 'Usage', content: DashboardUsagePage, crumbs: ['Usage'] },
    { url: '/glossary', page: 'Glossary', content: DashboardGlossaryPage, crumbs: ['Glossary'] },
  ])('shows the dashboard view for $url with its heading, content, title, and breadcrumbs', async (example) => {
    const { url, page, content, crumbs } = example;
    TestBed.configureTestingModule({
      providers: [
        provideRouter(createDashboardRoutes('Test Site', 'https://example.com'), withComponentInputBinding()),
      ],
    });

    const harness = await RouterTestingHarness.create(url);

    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(DashboardView);
    expect(harness.routeDebugElement?.query(By.directive(content))).not.toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: page })).toBeInTheDocument();
    expect(document.title).toBe(`${page} | Test Site`);

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumbs).getByRole('link', { name: 'Home' })).toHaveAttribute('href', 'https://example.com/');
    expect(within(breadcrumbs).getByRole('link', { name: 'Test Site Dashboard' })).toHaveAttribute('href', '/');
    for (const crumb of crumbs) {
      expect(within(breadcrumbs).getByText(crumb)).toBeInTheDocument();
    }
  });
});
