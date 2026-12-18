import { BreakpointObserver, type BreakpointState } from '@angular/cdk/layout';
import { Component, EnvironmentProviders, inject, Provider, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { DrawerCoordinator } from '@atlasng/cdk';
import { provideLinkHandler, withRouterHandler } from '@atlasng/common';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { BehaviorSubject } from 'rxjs';
import { AppLayout } from './app-layout';
import { provideAppLayoutMessages } from './config';
import { LayoutRegion } from './layout-region';
import { LayoutRegionFill } from './layout-region-host';
import { PageLayout } from './page-layout';

const TEMPLATE = `
  <ang-app-layout #layout>
    <header angAppLayoutHeader>Header</header>
    <ang-page-layout>
      <ng-template angLayoutRegion="drawer" panel="info" label="Info"><p>Info body</p></ng-template>
      @if (showFilters()) {
        <ng-template #filters angLayoutRegion="drawer" panel="filters" label="Filters">
          <p>Filters body</p>
          <input aria-label="Filter text" />
        </ng-template>
        <button type="button" (click)="layout.toggle(filters)">Toggle filters</button>
      }
      <p>Page content</p>
    </ang-page-layout>
    <footer angAppLayoutFooter>Footer</footer>
  </ang-app-layout>
`;

@Component({
  selector: 'ang-test-host',
  imports: [AppLayout, PageLayout, LayoutRegion],
  template: TEMPLATE,
})
class TestHost {
  readonly showFilters = signal(true);
}

describe('AppLayout', () => {
  async function setup(docked = false, providers: (Provider | EnvironmentProviders)[] = []) {
    const user = userEvent.setup();
    const state = new BehaviorSubject<BreakpointState>({ matches: docked, breakpoints: {} });
    const observer = { observe: vi.fn(() => state), isMatched: vi.fn(() => state.value.matches) };
    const result = await render(TestHost, {
      providers: [{ provide: BreakpointObserver, useValue: observer }, ...providers],
    });
    const layout: AppLayout = result.fixture.debugElement.query(By.directive(AppLayout)).componentInstance;
    const detectChanges = async () => {
      result.fixture.detectChanges();
      await result.fixture.whenStable();
    };

    return { ...result, user, state, layout, detectChanges };
  }

  it('projects the header, content, and footer', async () => {
    await setup();

    expect(screen.getByRole('banner')).toHaveTextContent('Header');
    expect(screen.getByText('Page content')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Footer');
  });

  it('collects drawer fills from nested page layouts as panels', async () => {
    const { layout } = await setup();

    expect(layout.panels().map((panel) => layout.panelName(panel))).toEqual(['info', 'filters']);
    expect(layout.hasDrawer()).toBe(true);
    expect(layout.activePanel()?.panel()).toBe('info');
    expect(screen.getByRole('region', { hidden: true })).toHaveAttribute('id', layout.drawerId);
    expect(screen.getByRole('region', { hidden: true })).toHaveAttribute('aria-label', 'Info');
  });

  it('has no drawer without fills', async () => {
    const { fixture } = await render(`<ang-app-layout><p>Content</p></ang-app-layout>`, { imports: [AppLayout] });
    const layout: AppLayout = fixture.debugElement.query(By.directive(AppLayout)).componentInstance;

    layout.open();
    layout.toggle();
    expect(layout.hasDrawer()).toBe(false);
    expect(layout.showToggle()).toBe(false);
    expect(layout.opened()).toBe(false);
  });

  it('opens over the content below the large breakpoint and shows the toggle', async () => {
    const { layout } = await setup();

    expect(layout.docked()).toBe(false);
    expect(layout.opened()).toBe(false);
    expect(layout.showToggle()).toBe(true);
  });

  it('opens a panel, switches panels, and closes the drawer on the shown panel', async () => {
    const { layout, detectChanges } = await setup();

    layout.toggle('info');
    await detectChanges();
    expect(layout.opened()).toBe(true);
    expect(layout.activePanel()?.panel()).toBe('info');
    expect(screen.getByText('Info body')).toBeVisible();
    expect(screen.getByText('Filters body')).not.toBeVisible();
    expect(screen.getByRole('region', { name: 'Info' })).toHaveAttribute('id', layout.drawerId);

    layout.toggle('filters');
    await detectChanges();
    expect(layout.opened()).toBe(true);
    expect(layout.activePanel()?.panel()).toBe('filters');
    expect(screen.getByText('Filters body')).toBeVisible();
    expect(screen.getByText('Info body')).not.toBeVisible();

    layout.toggle('filters');
    expect(layout.opened()).toBe(false);

    layout.toggle();
    expect(layout.opened()).toBe(true);
    expect(layout.activePanel()?.panel()).toBe('filters');
  });

  it('toggles a panel from a button in the view through its template', async () => {
    const { layout, user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Toggle filters' }));
    expect(layout.opened()).toBe(true);
    expect(layout.activePanel()?.panel()).toBe('filters');

    await user.click(screen.getByRole('button', { name: 'Toggle filters' }));
    expect(layout.opened()).toBe(false);
  });

  it('opens panels by fill or name and ignores unknown panels', async () => {
    const { layout } = await setup();
    const info = layout.panels()[0];

    layout.open(info);
    expect(layout.activePanel()).toBe(info);

    layout.open('filters');
    expect(layout.activePanel()?.panel()).toBe('filters');

    layout.close();
    layout.open('missing');
    layout.toggle('missing');
    layout.open(new LayoutRegionFill(layout.panels()[0].templateRef, info));
    expect(layout.opened()).toBe(false);
  });

  it('keeps inactive panels attached so they keep their state', async () => {
    const { layout, user, detectChanges } = await setup();

    layout.open('filters');
    await detectChanges();
    const input = screen.getByRole('textbox', { name: 'Filter text' });
    await user.type(input, 'cells');

    layout.open('info');
    await detectChanges();
    expect(input).toBeInTheDocument();
    expect(input).not.toBeVisible();

    layout.open('filters');
    await detectChanges();
    expect(screen.getByRole('textbox', { name: 'Filter text' })).toBe(input);
    expect(input).toHaveValue('cells');
  });

  it('falls back to the first panel when the shown panel is removed', async () => {
    const { layout, fixture, detectChanges } = await setup();

    layout.open('filters');
    fixture.componentInstance.showFilters.set(false);
    await detectChanges();

    expect(layout.activePanel()?.panel()).toBe('info');
    expect(layout.panelName(layout.panels()[0])).toBe('info');
  });

  describe('docked', () => {
    it('opens the drawer from the large breakpoint up and hides the toggle', async () => {
      const { layout } = await setup(true);

      expect(layout.docked()).toBe(true);
      expect(layout.opened()).toBe(true);
      expect(layout.showToggle()).toBe(false);
    });

    it('switches panels in place and stays open', async () => {
      const { layout } = await setup(true);

      layout.toggle('info');
      expect(layout.activePanel()?.panel()).toBe('info');
      expect(layout.opened()).toBe(true);

      layout.toggle('info');
      layout.close();
      expect(layout.opened()).toBe(true);
    });

    it('closes the drawer when it undocks and opens it when it docks', async () => {
      const { layout, state, detectChanges } = await setup(true);

      state.next({ matches: false, breakpoints: {} });
      await detectChanges();
      expect(layout.opened()).toBe(false);
      expect(layout.showToggle()).toBe(true);

      state.next({ matches: true, breakpoints: {} });
      await detectChanges();
      expect(layout.opened()).toBe(true);
    });
  });

  it('closes the overlay drawer when another registered drawer opens', async () => {
    const { layout, detectChanges } = await setup();
    const otherOpen = signal(false);
    TestBed.runInInjectionContext(() => inject(DrawerCoordinator).register(otherOpen, () => otherOpen.set(false)));

    layout.open('info');
    await detectChanges();
    otherOpen.set(true);
    await detectChanges();

    expect(layout.opened()).toBe(false);
  });

  it('closes the overlay drawer after a path change', async () => {
    const { layout, fixture, detectChanges } = await setup(false, [
      provideRouter([{ path: '**', children: [] }]),
      provideLinkHandler(withRouterHandler()),
    ]);
    const router = fixture.debugElement.injector.get(Router);

    layout.open('info');
    await router.navigateByUrl('/?filter=1');
    await detectChanges();
    expect(layout.opened()).toBe(true);

    await router.navigateByUrl('/other');
    await detectChanges();
    expect(layout.opened()).toBe(false);
  });

  it('names panels without a panel name by index and labels them with the default message', async () => {
    const { fixture } = await render(
      `<ang-app-layout><ng-template angLayoutRegion="drawer"><p>Body</p></ng-template></ang-app-layout>`,
      { imports: [AppLayout, LayoutRegion], providers: [provideAppLayoutMessages({ drawerLabel: 'Tiroir' })] },
    );

    expect(screen.getByRole('region', { hidden: true })).toHaveAttribute('aria-label', 'Tiroir');
    const layout: AppLayout = fixture.debugElement.query(By.directive(AppLayout)).componentInstance;
    layout.toggle('0');
    expect(layout.opened()).toBe(true);
    expect(layout.panelName(layout.panels()[0])).toBe('0');
  });
});
