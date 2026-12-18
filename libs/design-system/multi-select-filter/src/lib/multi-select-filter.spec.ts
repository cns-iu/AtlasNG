import { StyleLoader } from '@atlasng/cdk';
import { provideAnnounceConfig } from '@atlasng/cdk/a11y';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { BreakpointObserver, type BreakpointState } from '@angular/cdk/layout';
import type { Provider } from '@angular/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { RichTooltip } from '@atlasng/design-system/rich-tooltip';
import { SearchListOption } from '@atlasng/design-system/search-list';
import { render, screen, waitFor, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { BehaviorSubject } from 'rxjs';
import { provideMultiSelectFilterMessages } from './config';
import { MultiSelectFilter, MultiSelectFilterPanelStyles } from './multi-select-filter';

describe('MultiSelectFilter', () => {
  const liver: SearchListOption = { label: 'Liver', count: 10 };
  const kidney: SearchListOption = { label: 'Kidney', count: 5 };
  const options = [liver, kidney];

  function provideBreakpoint(wide: boolean) {
    const breakpoint = new BehaviorSubject<BreakpointState>({ matches: wide, breakpoints: {} });
    return { breakpoint, providers: [{ provide: BreakpointObserver, useValue: { observe: () => breakpoint } }] };
  }

  async function setup(inputs: Record<string, unknown> = {}, wide = true, extraProviders: Provider[] = []) {
    const selectedChange = vi.fn();
    const expandedChange = vi.fn();
    const { breakpoint, providers } = provideBreakpoint(wide);
    const result = await render(MultiSelectFilter, {
      inputs: { label: 'Organ', options, ...inputs },
      providers: [...providers, provideAnnounceConfig({ delay: 0 }), ...extraProviders],
    });
    result.fixture.componentInstance.selected.subscribe(selectedChange);
    result.fixture.componentInstance.expanded.subscribe(expandedChange);
    return { ...result, breakpoint, selectedChange, expandedChange };
  }

  async function setupWithInfo(attributes = '') {
    return render(
      `
        <ang-multi-select-filter label="Organ" [options]="options" [infoPanel]="info" ${attributes} />
        <ang-rich-tooltip #info tagline="About organs" description="Filter by organ" />
      `,
      { imports: [MultiSelectFilter, RichTooltip], componentProperties: { options }, ...provideBreakpoint(true) },
    );
  }

  it('renders the label button and the number of options as unique item count', async () => {
    await setup();

    expect(screen.getByRole('button', { name: 'Organ' })).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('renders a custom unique item count', async () => {
    await setup({ count: 1000 });

    expect(screen.getByText('1,000')).toBeInTheDocument();
  });

  it('describes the label button with the count and its tooltip text instead of a counter tab stop', async () => {
    await setup({ count: 1000, messages: { countTooltip: 'Unique organs' } });

    expect(screen.getByRole('button', { name: 'Organ' })).toHaveAccessibleDescription('1,000 Unique organs');
    expect(screen.getByText('1,000')).not.toHaveAttribute('tabindex');
  });

  it('hides the info button without an info tooltip', async () => {
    await setup();

    expect(screen.queryByRole('button', { name: 'Organ info' })).not.toBeInTheDocument();
  });

  it('labels the info button with the filter label and describes it with its tooltip text', async () => {
    await setupWithInfo();

    expect(screen.getByRole('button', { name: 'Organ info' })).toHaveAccessibleDescription('Info');
  });

  it('supports custom info button labels', async () => {
    await setupWithInfo(`infoButtonLabel="About organs" [messages]="{ infoTooltip: 'More' }"`);

    expect(screen.getByRole('button', { name: 'About organs' })).toHaveAccessibleDescription('More');
  });

  it('opens the info tooltip and disables the plain tooltip while it is open', async () => {
    const user = userEvent.setup();
    await setupWithInfo();

    const infoButton = screen.getByRole('button', { name: 'Organ info' });
    await user.click(infoButton);

    expect(screen.getByRole('dialog', { name: 'About organs' })).toBeInTheDocument();
    expect(infoButton).not.toHaveAccessibleDescription('Info');
  });

  it('moves focus to the label button', async () => {
    const { fixture } = await setup();

    fixture.componentInstance.focus();

    expect(screen.getByRole('button', { name: 'Organ' })).toHaveFocus();
  });

  it('opens the search list from the label button', async () => {
    const user = userEvent.setup();
    const { expandedChange } = await setup();

    const labelButton = screen.getByRole('button', { name: 'Organ' });
    expect(labelButton).toHaveAttribute('aria-haspopup', 'dialog');
    expect(labelButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(labelButton);

    const panel = screen.getByRole('dialog', { name: 'Organ' });
    expect(labelButton).toHaveAttribute('aria-expanded', 'true');
    expect(labelButton).toHaveAttribute('aria-controls', panel.id);
    expect(screen.getByRole('option', { name: /Liver/ })).toBeInTheDocument();
    expect(expandedChange).toHaveBeenLastCalledWith(true);
  });

  it('styles the search list panel rendered in the overlay', async () => {
    const user = userEvent.setup();
    await setup();

    await user.click(screen.getByRole('button', { name: 'Organ' }));

    const panel = screen.getByRole('dialog', { name: 'Organ' });
    expect(panel).toHaveClass('ang-multi-select-filter--panel');
    expect(panel).toHaveStyle({ display: 'flex' });
  });

  it('loads the panel styles once for several filters', async () => {
    const styleLoader = { load: vi.fn() };
    await render(
      `
        <ang-multi-select-filter label="Organ" [options]="options" />
        <ang-multi-select-filter label="Tissue" [options]="options" />
      `,
      {
        imports: [MultiSelectFilter],
        componentProperties: { options },
        providers: [
          ...provideBreakpoint(true).providers,
          {
            provide: StyleLoader,
            useFactory: () => {
              const loader = new StyleLoader();
              styleLoader.load.mockImplementation((component) => loader.load(component));
              return styleLoader;
            },
          },
        ],
      },
    );

    // Other parts of the filter load their own styles too.
    expect(
      styleLoader.load.mock.calls.filter(([component]) => component === MultiSelectFilterPanelStyles),
    ).toHaveLength(2);
    const styles = Array.from(document.head.querySelectorAll('style')).filter((style) =>
      style.textContent?.includes('.ang-multi-select-filter--panel-pane'),
    );
    expect(styles).toHaveLength(1);
  });

  it('names the search list options with the filter label', async () => {
    const user = userEvent.setup();
    await setup();

    await user.click(screen.getByRole('button', { name: 'Organ' }));

    expect(screen.getByRole('listbox', { name: 'Organ' })).toBeInTheDocument();
  });

  it('sorts the search list options by label by default', async () => {
    const user = userEvent.setup();
    await setup();

    await user.click(screen.getByRole('button', { name: 'Organ' }));

    const labels = screen.getAllByRole('option').map((option) => option.textContent);
    expect(labels[0]).toContain('Kidney');
    expect(labels[1]).toContain('Liver');
  });

  it('passes the sort order to the search list', async () => {
    const user = userEvent.setup();
    await setup({ sort: 'none' });

    await user.click(screen.getByRole('button', { name: 'Organ' }));

    const labels = screen.getAllByRole('option').map((option) => option.textContent);
    expect(labels[0]).toContain('Liver');
    expect(labels[1]).toContain('Kidney');
  });

  it('passes the search field label to the search list', async () => {
    const user = userEvent.setup();
    await setup({ searchLabel: 'Search organs' });

    await user.click(screen.getByRole('button', { name: 'Organ' }));

    expect(screen.getByRole('searchbox', { name: 'Search organs' })).toBeInTheDocument();
  });

  it('hides the search field when disableSearch is set', async () => {
    const user = userEvent.setup();
    await setup({ disableSearch: true });

    await user.click(screen.getByRole('button', { name: 'Organ' }));

    expect(screen.queryByRole('searchbox', { name: 'Search' })).not.toBeInTheDocument();
  });

  it('closes the search list with Escape and returns focus to the label button', async () => {
    const user = userEvent.setup();
    const { expandedChange } = await setup();

    const labelButton = screen.getByRole('button', { name: 'Organ' });
    await user.click(labelButton);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog', { name: 'Organ' })).not.toBeInTheDocument();
    expect(labelButton).toHaveAttribute('aria-expanded', 'false');
    expect(labelButton).toHaveFocus();
    expect(expandedChange).toHaveBeenLastCalledWith(false);
  });

  it('closes the search list on an outside click', async () => {
    const user = userEvent.setup();
    await setup();

    await user.click(screen.getByRole('button', { name: 'Organ' }));
    await user.click(document.body);

    expect(screen.queryByRole('dialog', { name: 'Organ' })).not.toBeInTheDocument();
  });

  it('shows options selected in the search list as chips', async () => {
    const user = userEvent.setup();
    const { selectedChange } = await setup();

    await user.click(screen.getByRole('button', { name: 'Organ' }));
    await user.click(screen.getByRole('option', { name: /Liver/ }));

    expect(selectedChange).toHaveBeenLastCalledWith([liver]);
    expect(screen.getByRole('button', { name: 'Remove Liver' })).toBeInTheDocument();
  });

  it('deselects an option when its chip is removed', async () => {
    const user = userEvent.setup();
    const duplicate: SearchListOption = { label: 'Liver' };
    const { selectedChange } = await setup({ options: [liver, duplicate, kidney], selected: [liver, duplicate] });

    expect(screen.getByRole('list', { name: 'Active filters' })).toBeInTheDocument();

    const [removeFirst] = screen.getAllByRole('button', { name: 'Remove Liver' });
    await user.click(removeFirst);

    expect(selectedChange).toHaveBeenLastCalledWith([duplicate]);
    expect(screen.getAllByRole('button', { name: 'Remove Liver' })).toHaveLength(1);
  });

  it('moves focus to the label button when the last chip is removed', async () => {
    const user = userEvent.setup();
    await setup({ selected: [liver] });

    await user.click(screen.getByRole('button', { name: 'Remove Liver' }));

    expect(screen.queryByRole('list', { name: 'Active filters' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Organ' })).toHaveFocus();
  });

  it('supports custom chip labels', async () => {
    await setup({
      selected: [kidney],
      messages: {
        selectedFiltersLabel: 'Selected organs',
        removeFilterLabel: ({ option }: { option: string }) => `Clear ${option}`,
      },
    });

    expect(screen.getByRole('list', { name: 'Selected organs' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear Kidney' })).toBeInTheDocument();
  });

  it('announces the number of selected options when the selection changes in the search list', async () => {
    const user = userEvent.setup();
    const { fixture } = await setup({ selected: [kidney] });
    const announce = vi.spyOn(fixture.debugElement.injector.get(LiveAnnouncer), 'announce');

    await user.click(screen.getByRole('button', { name: 'Organ' }));
    await user.click(screen.getByRole('option', { name: /Liver/ }));

    await waitFor(() => expect(announce.mock.lastCall?.[0]).toBe('2 selected'));
  });

  it('announces the number of selected options when a chip is removed', async () => {
    const user = userEvent.setup();
    const { fixture } = await setup({
      selected: [liver, kidney],
      messages: { selectedCount: ({ count }: { count: number }) => `${count} organs selected` },
    });
    const announce = vi.spyOn(fixture.debugElement.injector.get(LiveAnnouncer), 'announce');

    await user.click(screen.getByRole('button', { name: 'Remove Liver' }));

    await waitFor(() => expect(announce.mock.lastCall?.[0]).toBe('1 organs selected'));
  });

  it('does not announce selections set by the app', async () => {
    const { fixture, rerender } = await setup();
    const announce = vi.spyOn(fixture.debugElement.injector.get(LiveAnnouncer), 'announce');

    await rerender({ inputs: { label: 'Organ', options, selected: [liver] } });
    await new Promise((resolve) => setTimeout(resolve));

    expect(announce).not.toHaveBeenCalled();
  });

  it('does not render chips without a selection', async () => {
    await setup();

    expect(screen.queryByRole('list', { name: 'Active filters' })).not.toBeInTheDocument();
  });

  describe('below the medium breakpoint', () => {
    it('opens the search list full screen with a title and the selected options', async () => {
      const user = userEvent.setup();
      const { expandedChange } = await setup({ selected: [kidney] }, false);

      const labelButton = screen.getByRole('button', { name: 'Organ' });
      await user.click(labelButton);

      const dialog = screen.getByRole('dialog', { name: 'Organ filters' });
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(labelButton).toHaveAttribute('aria-controls', dialog.id);
      expect(within(dialog).getByRole('heading', { name: 'Organ filters' })).toBeInTheDocument();
      expect(within(dialog).getByRole('list', { name: 'Active filters' })).toBeInTheDocument();
      expect(within(dialog).getByRole('option', { name: /Liver/ })).toBeInTheDocument();
      expect(within(dialog).getByRole('searchbox', { name: 'Search' })).toBeInTheDocument();
      expect(expandedChange).toHaveBeenLastCalledWith(true);
    });

    it('adds and removes chips in the full-screen search list', async () => {
      const user = userEvent.setup();
      const { selectedChange } = await setup({}, false);

      await user.click(screen.getByRole('button', { name: 'Organ' }));
      const dialog = screen.getByRole('dialog', { name: 'Organ filters' });
      await user.click(within(dialog).getByRole('option', { name: /Liver/ }));

      expect(selectedChange).toHaveBeenLastCalledWith([liver]);

      await user.click(within(dialog).getByRole('button', { name: 'Remove Liver' }));

      expect(selectedChange).toHaveBeenLastCalledWith([]);
      expect(within(dialog).queryByRole('list', { name: 'Active filters' })).not.toBeInTheDocument();
    });

    it('moves focus to the Done button when the last chip is removed in the full-screen search list', async () => {
      const user = userEvent.setup();
      await setup({ selected: [liver] }, false);

      await user.click(screen.getByRole('button', { name: 'Organ' }));
      const dialog = screen.getByRole('dialog', { name: 'Organ filters' });
      await user.click(within(dialog).getByRole('button', { name: 'Remove Liver' }));

      expect(within(dialog).getByRole('button', { name: 'Done' })).toHaveFocus();
    });

    it('shows the newest chip first in the full-screen search list', async () => {
      const user = userEvent.setup();
      await setup({ selected: [kidney] }, false);

      await user.click(screen.getByRole('button', { name: 'Organ' }));
      const dialog = screen.getByRole('dialog', { name: 'Organ filters' });
      await user.click(within(dialog).getByRole('option', { name: /Liver/ }));

      const chips = within(within(dialog).getByRole('list', { name: 'Active filters' })).getAllByRole('listitem');
      expect(chips[0]).toHaveTextContent('Liver');
      expect(chips[1]).toHaveTextContent('Kidney');
    });

    it('closes with the Done button and returns focus to the label button', async () => {
      const user = userEvent.setup();
      const { expandedChange } = await setup({ messages: { doneLabel: 'Apply' } }, false);

      const labelButton = screen.getByRole('button', { name: 'Organ' });
      await user.click(labelButton);
      await user.click(
        within(screen.getByRole('dialog', { name: 'Organ filters' })).getByRole('button', { name: 'Apply' }),
      );

      expect(expandedChange).toHaveBeenLastCalledWith(false);
      expect(screen.queryByRole('dialog', { name: 'Organ filters' })).not.toBeInTheDocument();
      expect(labelButton).toHaveAttribute('aria-expanded', 'false');
      expect(labelButton).toHaveFocus();
    });

    it('closes with Escape', async () => {
      const user = userEvent.setup();
      const { expandedChange } = await setup({}, false);

      await user.click(screen.getByRole('button', { name: 'Organ' }));
      await user.keyboard('{Escape}');

      expect(expandedChange).toHaveBeenLastCalledWith(false);
      expect(screen.queryByRole('dialog', { name: 'Organ filters' })).not.toBeInTheDocument();
    });

    it('opens full screen when the filter starts expanded', async () => {
      await setup({ expanded: true }, false);

      expect(screen.getByRole('dialog', { name: 'Organ filters' })).toBeInTheDocument();
    });

    it('titles the full-screen search list with the dialog title input', async () => {
      await setup({ expanded: true, dialogTitle: 'Filter by organ' }, false);

      const dialog = screen.getByRole('dialog', { name: 'Filter by organ' });
      expect(within(dialog).getByRole('heading', { name: 'Filter by organ' })).toBeInTheDocument();
    });
  });

  it('switches an open search list between the panel and full screen when the viewport crosses the breakpoint', async () => {
    const user = userEvent.setup();
    const { breakpoint, fixture, expandedChange } = await setup();

    await user.click(screen.getByRole('button', { name: 'Organ' }));
    breakpoint.next({ matches: false, breakpoints: {} });
    fixture.detectChanges();

    expect(screen.getByRole('dialog', { name: 'Organ filters' })).toBeInTheDocument();

    breakpoint.next({ matches: true, breakpoints: {} });
    fixture.detectChanges();

    const panel = screen.getByRole('dialog', { name: 'Organ' });
    expect(panel).not.toHaveAttribute('aria-modal');
    expect(within(panel).queryByRole('heading')).not.toBeInTheDocument();
    expect(expandedChange).toHaveBeenLastCalledWith(true);
  });

  describe('messages', () => {
    it('uses the design-system messages', async () => {
      const user = userEvent.setup();
      const { fixture } = await setup({ selected: [liver, kidney] }, false, [
        provideDesignSystemMessages({
          multiSelectFilter: {
            countTooltip: 'Eindeutige Einträge',
            selectedFiltersLabel: 'Aktive Filter',
            removeFilterLabel: ({ option }) => `${option} entfernen`,
            selectedCount: ({ count }, { number }) => `${number(count)} ausgewählt`,
            doneLabel: 'Fertig',
            dialogTitle: ({ label }) => `Filter: ${label}`,
          },
        }),
      ]);
      const announce = vi.spyOn(fixture.debugElement.injector.get(LiveAnnouncer), 'announce');

      expect(screen.getByText('2')).toHaveAccessibleDescription('Eindeutige Einträge');
      await user.click(screen.getByRole('button', { name: 'Liver entfernen' }));
      await waitFor(() => expect(announce.mock.lastCall?.[0]).toBe('1 ausgewählt'));
      expect(screen.getByRole('list', { name: 'Aktive Filter' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Organ' }));
      const dialog = screen.getByRole('dialog', { name: 'Filter: Organ' });
      expect(within(dialog).getByRole('button', { name: 'Fertig' })).toBeInTheDocument();
    });

    it('prefers the multi-select filter messages over the design-system messages', async () => {
      await setup({ selected: [kidney] }, true, [
        provideDesignSystemMessages({
          multiSelectFilter: { removeFilterLabel: ({ option }) => `${option} entfernen` },
        }),
        provideMultiSelectFilterMessages({ removeFilterLabel: ({ option }) => `Retirer ${option}` }),
      ]);

      expect(screen.getByRole('button', { name: 'Retirer Kidney' })).toBeInTheDocument();
    });

    it('prefers the messages input over provided messages', async () => {
      await setupWithInfoMessages();

      expect(screen.getByRole('button', { name: 'À propos : Organ' })).toHaveAccessibleDescription('Infos');
      expect(screen.getByRole('button', { name: 'Enlever Kidney' })).toBeInTheDocument();
    });

    async function setupWithInfoMessages() {
      return render(
        `
          <ang-multi-select-filter
            label="Organ"
            [options]="options"
            [selected]="selected"
            [infoPanel]="info"
            [messages]="messages"
          />
          <ang-rich-tooltip #info tagline="About organs" description="Filter by organ" />
        `,
        {
          imports: [MultiSelectFilter, RichTooltip],
          componentProperties: {
            options,
            selected: [kidney],
            messages: {
              infoTooltip: 'Infos',
              infoButtonLabel: ({ label }: { label: string }) => `À propos : ${label}`,
              removeFilterLabel: ({ option }: { option: string }) => `Enlever ${option}`,
            },
          },
          providers: [
            ...provideBreakpoint(true).providers,
            provideMultiSelectFilterMessages({
              infoTooltip: 'Info',
              removeFilterLabel: ({ option }) => `Retirer ${option}`,
            }),
          ],
        },
      );
    }
  });
});
