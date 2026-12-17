import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { screen } from '@testing-library/angular';
import { createDashboardRoutes, type DashboardRouteData } from './routes';

@Component({ template: '<p>{{ data.breadcrumbs[0].label }}</p>' })
class Page {
  protected readonly data = inject(ActivatedRoute).snapshot.data as DashboardRouteData;
}

function page(label: string) {
  return { component: Page, resolve: { breadcrumbs: () => [{ label, path: '/' }] } };
}

describe('createDashboardRoutes', () => {
  it.each([
    { url: '/', title: 'Dashboard | Test Site', label: 'Home crumb' },
    { url: '/data-coverage', title: 'Data coverage | Test Site', label: 'Coverage crumb' },
    { url: '/usage', title: 'Usage | Test Site', label: 'Usage crumb' },
    { url: '/glossary', title: 'Glossary | Test Site', label: 'Glossary crumb' },
  ])('shows the page at $url with its title and resolved data', async ({ url, title, label }) => {
    const routes = createDashboardRoutes('Test Site', {
      home: page('Home crumb'),
      dataCoverage: page('Coverage crumb'),
      usage: page('Usage crumb'),
      glossary: page('Glossary crumb'),
    });
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });

    await RouterTestingHarness.create(url);

    expect(screen.getByText(label)).toBeInTheDocument();
    expect(document.title).toBe(title);
  });
});
