import type { Provider } from '@angular/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { ComponentInput, render, screen } from '@testing-library/angular';
import { provideEndOfResultsIndicatorMessages } from './config';
import { EndOfResultsIndicator } from './end-of-results-indicator';

describe('EndOfResultsIndicator', () => {
  function setup(inputs: ComponentInput<EndOfResultsIndicator> = {}, providers: Provider[] = []) {
    return render(EndOfResultsIndicator, { inputs: { count: 1234, ...inputs }, providers });
  }

  it('should display the formatted result count and end message', async () => {
    await setup();

    expect(screen.getByText('Results: 1,234')).toBeInTheDocument();
    expect(screen.getByText('End of results')).toBeInTheDocument();
  });

  it('should render the design-system messages', async () => {
    await setup({}, [
      provideDesignSystemMessages({
        endOfResultsIndicator: {
          resultsCount: ({ count }, { number }) => `Ergebnisse: ${number(count)}`,
          description: 'Ende der Ergebnisse',
        },
      }),
    ]);

    expect(screen.getByText('Ergebnisse: 1,234')).toBeInTheDocument();
    expect(screen.getByText('Ende der Ergebnisse')).toBeInTheDocument();
  });

  it('should prefer the end of results indicator messages over the design-system messages', async () => {
    await setup({}, [
      provideDesignSystemMessages({ endOfResultsIndicator: { description: 'Ende der Ergebnisse' } }),
      provideEndOfResultsIndicatorMessages({
        resultsCount: ({ count }, { number, plural }) =>
          `${number(count)} ${plural(count, { one: 'résultat', other: 'résultats' })}`,
        description: 'Fin des résultats',
      }),
    ]);

    expect(screen.getByText('1,234 résultats')).toBeInTheDocument();
    expect(screen.getByText('Fin des résultats')).toBeInTheDocument();
  });

  it('should prefer the messages input over provided messages', async () => {
    await setup({ messages: { description: 'No more items' } }, [
      provideEndOfResultsIndicatorMessages({ description: 'Fin des résultats' }),
    ]);

    expect(screen.getByText('No more items')).toBeInTheDocument();
  });

  it('should prefer the deprecated prefix and description over all messages', async () => {
    await setup({ prefix: 'Total Found:', description: 'Done', messages: { description: 'Ignored' } }, [
      provideEndOfResultsIndicatorMessages({ resultsCount: () => 'Ignored' }),
    ]);

    expect(screen.getByText('Total Found: 1,234')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
  });
});
