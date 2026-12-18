import { render } from '@testing-library/angular';
import { DashboardGlossaryPage } from './glossary-page';

describe('DashboardGlossaryPage', () => {
  it('renders no content yet', async () => {
    const { container } = await render(DashboardGlossaryPage);

    expect(container).toHaveClass('ang-dashboard-glossary-page');
    expect(container).toBeEmptyDOMElement();
  });
});
