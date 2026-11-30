import type { KgExplorerResultsCounterParams } from '../table-view/config';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { KgExplorerTableToolbar } from './table-toolbar';

const counter = (text: string) => screen.queryByText(text, { ignore: '.cdk-visually-hidden' });

describe('KgExplorerTableToolbar', () => {
  async function setup(inputs: Record<string, unknown> = {}) {
    const user = userEvent.setup();
    const result = await render(KgExplorerTableToolbar, {
      inputs: {
        count: 2,
        total: 3,
        suggestions: ['Heart atlas', 'Kidney atlas'],
        ...inputs,
      },
    });

    const search = () => result.fixture.componentInstance.search();

    return { ...result, user, search };
  }

  it('shows the search field and the results counter', async () => {
    await setup();

    expect(screen.getByRole('combobox', { name: 'Search' })).toBeInTheDocument();
    expect(counter('Viewing 2 of 3')).toBeInTheDocument();
  });

  it('updates the search from typing, suggestions, and the clear button', async () => {
    const { user, search } = await setup();
    const input = screen.getByRole('combobox', { name: 'Search' });

    await user.type(input, 'a');
    expect(search()).toBe('a');

    await user.click(await screen.findByRole('option', { name: 'Heart atlas' }));
    expect(search()).toBe('Heart atlas');

    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(search()).toBe('');
  });

  it('hides parts with the disabled inputs', async () => {
    await setup({ config: { disableSearch: true, disableResultsCounter: true } });

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(counter('Viewing 2 of 3')).not.toBeInTheDocument();
  });

  it('uses the resultsCounter message of the messages input', async () => {
    await setup({
      messages: { resultsCounter: ({ value, total }: KgExplorerResultsCounterParams) => `${value} sur ${total}` },
    });

    expect(counter('2 sur 3')).toBeInTheDocument();
  });

  it('prefers the deprecated resultsCounterPrefix over the messages', async () => {
    await setup({ config: { resultsCounterPrefix: 'Showing' }, messages: { resultsCounter: () => 'Ignored' } });

    expect(counter('Showing 2 of 3')).toBeInTheDocument();
  });

  it('uses a configured search label', async () => {
    await setup({ config: { searchLabel: 'Search datasets' } });

    expect(screen.getByRole('combobox', { name: 'Search datasets' })).toBeInTheDocument();
  });
});
