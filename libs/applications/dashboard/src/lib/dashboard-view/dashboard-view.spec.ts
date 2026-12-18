import { Component } from '@angular/core';
import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import { DashboardView } from './dashboard-view';

@Component({ template: '<p>Page content</p>' })
class Content {}

describe('DashboardView', () => {
  it('shows the heading and the projected content without breadcrumbs', async () => {
    await render(`<ang-dashboard-view heading="Overview"><p>Dashboard content</p></ang-dashboard-view>`, {
      imports: [DashboardView],
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByText('Dashboard content')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).not.toBeInTheDocument();
  });

  it('shows the breadcrumbs in the heading', async () => {
    await render(DashboardView, {
      inputs: { heading: 'Usage', breadcrumbs: [{ name: 'Home', command: '/' }, { name: 'Usage' }] },
      providers: [provideRouter([])],
    });

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumbs).getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(within(breadcrumbs).getByText('Usage')).toBeInTheDocument();
  });

  it('shows the content component', async () => {
    await render(DashboardView, { inputs: { heading: 'Usage', content: Content } });

    expect(screen.getByText('Page content')).toBeInTheDocument();
  });
});
