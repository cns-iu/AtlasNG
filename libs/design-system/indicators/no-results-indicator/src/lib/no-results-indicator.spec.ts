import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideNoResultsIndicatorMessages } from './config';
import { NoResultsIndicator } from './no-results-indicator';

describe('NoResultsIndicator', () => {
  it('should render the default description and label', async () => {
    await render(NoResultsIndicator);

    expect(screen.getByText('No results. Adjust filters or search again.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument();
  });

  it('should prefer the deprecated description and label over all messages', async () => {
    await render(NoResultsIndicator, {
      inputs: {
        description: 'Custom no results message',
        label: 'Custom label',
        messages: { description: 'Ignored', clearLabel: 'Ignored' },
      },
      providers: [provideNoResultsIndicatorMessages({ description: 'Ignored', clearLabel: 'Ignored' })],
    });

    expect(screen.getByText('Custom no results message')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Custom label' })).toBeInTheDocument();
  });

  it('should render the design-system messages', async () => {
    await render(NoResultsIndicator, {
      providers: [
        provideDesignSystemMessages({
          noResultsIndicator: { description: 'Keine Ergebnisse.', clearLabel: 'Filter löschen' },
        }),
      ],
    });

    expect(screen.getByText('Keine Ergebnisse.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filter löschen' })).toBeInTheDocument();
  });

  it('should prefer the no results indicator messages over the design-system messages', async () => {
    await render(NoResultsIndicator, {
      providers: [
        provideDesignSystemMessages({ noResultsIndicator: { clearLabel: 'Filter löschen' } }),
        provideNoResultsIndicatorMessages({ clearLabel: 'Effacer les filtres' }),
      ],
    });

    expect(screen.getByRole('button', { name: 'Effacer les filtres' })).toBeInTheDocument();
  });

  it('should prefer the messages input over provided messages', async () => {
    await render(NoResultsIndicator, {
      inputs: { messages: { clearLabel: 'Clear search' } },
      providers: [provideNoResultsIndicatorMessages({ clearLabel: 'Effacer les filtres' })],
    });

    expect(screen.getByRole('button', { name: 'Clear search' })).toBeInTheDocument();
  });

  it('should emit clearClick on button click', async () => {
    const user = userEvent.setup();
    const click = vi.fn();
    await render(NoResultsIndicator, {
      on: {
        clearClick: click,
      },
    });

    const button = screen.getByRole('button', { name: /clear filters/i });
    await user.click(button);

    expect(click).toHaveBeenCalledOnce();
  });
});
