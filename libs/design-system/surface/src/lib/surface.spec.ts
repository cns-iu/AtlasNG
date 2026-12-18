import { render, screen } from '@testing-library/angular';
import { Surface } from './surface';

describe('Surface', () => {
  it('renders projected content without adding a role', async () => {
    await render('<ang-surface>Data requests</ang-surface>', { imports: [Surface] });

    const surface = screen.getByText('Data requests');
    expect(surface).toHaveClass('ang-surface');
    expect(surface).not.toHaveAttribute('role');
  });

  it('takes the semantics of the element it is applied to', async () => {
    await render('<section angSurface aria-label="Usage"><h2>Usage</h2></section>', { imports: [Surface] });

    expect(screen.getByRole('region', { name: 'Usage' })).toHaveClass('ang-surface');
  });

  it('renders projected markup', async () => {
    await render('<ang-surface data-testid="surface"><h3>Processes</h3><p>809</p></ang-surface>', {
      imports: [Surface],
    });

    const surface = screen.getByTestId('surface');
    expect(surface).toContainElement(screen.getByRole('heading', { level: 3, name: 'Processes' }));
    expect(surface).toContainElement(screen.getByText('809'));
  });
});
