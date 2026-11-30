import { signal } from '@angular/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { screen } from '@testing-library/angular';
import { headerContext, renderDefinition, ROW } from '../testing/render-definition';
import { CheckboxHeaderCellDefinition } from './checkbox-header-cell';
import { provideCheckboxColumnMessages } from './config';

describe('CheckboxHeaderCellDefinition', () => {
  it('reflects an indeterminate selection state', async () => {
    const table = { rows: signal([ROW, { name: 'Grace', url: '/grace' }]), selected: signal([ROW]) };
    await renderDefinition(CheckboxHeaderCellDefinition, headerContext({ allRowsSelected: false }), { table });

    expect(screen.getByRole('checkbox', { name: 'Select all rows' })).toBePartiallyChecked();
  });

  it('reflects a checked selection state', async () => {
    const table = { rows: signal([ROW]), selected: signal([ROW]) };
    await renderDefinition(CheckboxHeaderCellDefinition, headerContext({ allRowsSelected: true }), { table });

    expect(screen.getByRole('checkbox', { name: 'Select all rows' })).toBeChecked();
  });

  it('forwards changes to the select-all callback', async () => {
    const selectFn = vi.fn();
    const table = { rows: signal([ROW]), selected: signal([]) };
    const { user } = await renderDefinition(CheckboxHeaderCellDefinition, headerContext({ selectFn }), { table });

    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }));

    expect(selectFn).toHaveBeenCalledOnce();
  });

  it('uses a configured label', async () => {
    const table = { rows: signal([ROW]), selected: signal([]) };
    await renderDefinition(CheckboxHeaderCellDefinition, headerContext(), {
      table,
      config: { label: 'Select all people' },
    });

    expect(screen.getByRole('checkbox', { name: 'Select all people' })).toBeInTheDocument();
  });

  it('names the checkbox with the design-system messages', async () => {
    const table = { rows: signal([ROW]), selected: signal([]) };
    await renderDefinition(CheckboxHeaderCellDefinition, headerContext(), {
      table,
      providers: [provideDesignSystemMessages({ checkboxColumn: { selectAllLabel: 'Alle Zeilen auswählen' } })],
    });

    expect(screen.getByRole('checkbox', { name: 'Alle Zeilen auswählen' })).toBeInTheDocument();
  });

  it('prefers the configured label over the checkbox column messages', async () => {
    const table = { rows: signal([ROW]), selected: signal([]) };
    await renderDefinition(CheckboxHeaderCellDefinition, headerContext(), {
      table,
      config: { label: 'Select all organs' },
      providers: [provideCheckboxColumnMessages({ selectAllLabel: 'Tout sélectionner' })],
    });

    expect(screen.getByRole('checkbox', { name: 'Select all organs' })).toBeInTheDocument();
  });
});
