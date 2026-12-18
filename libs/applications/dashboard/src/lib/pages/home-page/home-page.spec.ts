import { render } from '@testing-library/angular';
import { DashboardHomePage } from './home-page';

describe('DashboardHomePage', () => {
  it('renders no content yet', async () => {
    const { container } = await render(DashboardHomePage);

    expect(container).toHaveClass('ang-dashboard-home-page');
    expect(container).toBeEmptyDOMElement();
  });
});
