import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatTooltipHarness } from '@angular/material/tooltip/testing';
import { SearchListOption } from '@atlasng/design-system/search-list';
import { aliasedInput, render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { MultiSelectFilterChipList } from './multi-select-filter-chip-list';

describe('MultiSelectFilterChipList', () => {
  const liver: SearchListOption = { label: 'Liver', count: 10 };
  const kidney: SearchListOption = { label: 'Kidney', count: 5 };

  async function setup(inputs: Record<string, unknown> = {}) {
    const removed = vi.fn();
    const result = await render(MultiSelectFilterChipList, {
      inputs: {
        options: [liver],
        ...aliasedInput('aria-label', 'Active filters'),
        removeLabel: (option: SearchListOption) => `Remove ${option.label}`,
        ...inputs,
      },
      on: { removed },
    });
    return { ...result, removed };
  }

  it('renders a labeled list with a chip per option', async () => {
    await setup({ options: [liver, kidney] });

    const list = screen.getByRole('list', { name: 'Active filters' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getByRole('button', { name: 'Remove Kidney' })).toBeInTheDocument();
  });

  it('emits the option whose chip was removed', async () => {
    const user = userEvent.setup();
    const { removed } = await setup({ options: [liver, kidney] });

    await user.click(screen.getByRole('button', { name: 'Remove Kidney' }));

    expect(removed).toHaveBeenCalledWith(kidney);
  });

  it('makes every remove button a tab stop', async () => {
    const user = userEvent.setup();
    await setup({ options: [liver, kidney] });

    await user.tab();
    expect(screen.getByRole('button', { name: 'Remove Liver' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Remove Kidney' })).toHaveFocus();
  });

  it('shows the full label in a tooltip on hover', async () => {
    const longLabel = 'cardiac muscle tissue of interatrial septum';
    const { fixture } = await setup({ options: [{ label: longLabel, count: 1 }] });
    const tooltip = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatTooltipHarness);

    await tooltip.show();

    expect(await tooltip.getTooltipText()).toBe(longLabel);
  });

  it('disables the label tooltips in a single row', async () => {
    const { fixture } = await setup({ singleRow: true });
    const tooltip = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatTooltipHarness);

    expect(await tooltip.isDisabled()).toBe(true);
  });
});
