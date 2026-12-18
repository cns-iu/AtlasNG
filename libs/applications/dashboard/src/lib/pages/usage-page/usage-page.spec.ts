import { render } from '@testing-library/angular';
import { DashboardUsagePage } from './usage-page';

describe('DashboardUsagePage', () => {
  it('renders no content yet', async () => {
    const { container } = await render(DashboardUsagePage);

    expect(container).toHaveClass('ang-dashboard-usage-page');
    expect(container).toBeEmptyDOMElement();
  });
});
