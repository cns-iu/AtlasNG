import { render, screen } from '@testing-library/angular';
import { DashboardView } from './dashboard-view';

describe('DashboardView', () => {
  it('shows the heading and the projected content', async () => {
    await render(`<ang-dashboard-view heading="Overview"><p>Dashboard content</p></ang-dashboard-view>`, {
      imports: [DashboardView],
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByText('Dashboard content')).toBeInTheDocument();
  });
});
