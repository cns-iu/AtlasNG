import { render } from '@testing-library/angular';
import { DashboardDataCoveragePage } from './data-coverage-page';

describe('DashboardDataCoveragePage', () => {
  it('renders no content yet', async () => {
    const { container } = await render(DashboardDataCoveragePage);

    expect(container).toHaveClass('ang-dashboard-data-coverage-page');
    expect(container).toBeEmptyDOMElement();
  });
});
