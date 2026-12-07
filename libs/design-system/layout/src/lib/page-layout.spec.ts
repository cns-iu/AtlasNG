import { BreakpointObserver, type BreakpointState } from '@angular/cdk/layout';
import { Provider } from '@angular/core';
import { By } from '@angular/platform-browser';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { BehaviorSubject } from 'rxjs';
import { providePageLayoutMessages } from './config';
import { LayoutRegion } from './layout-region';
import { LayoutRegionOutlet } from './layout-region-outlet';
import { PageLayout } from './page-layout';

const imports = [PageLayout, LayoutRegion, LayoutRegionOutlet];

const REGIONS = `
  <nav *angLayoutRegion="'header'" aria-label="Breadcrumbs">Breadcrumbs</nav>
  <p *angLayoutRegion="'intro'">Intro</p>
  <div *angLayoutRegion="'side-panel'"><label>Version <input /></label></div>
  <p *angLayoutRegion="'end'">End</p>
  <p>Main content</p>
`;

describe('PageLayout', () => {
  async function setup(template: string, wide = true, providers: Provider[] = []) {
    const user = userEvent.setup();
    const state = new BehaviorSubject<BreakpointState>({ matches: wide, breakpoints: {} });
    const observer = { observe: vi.fn(() => state), isMatched: vi.fn(() => state.value.matches) };
    const result = await render(template, {
      imports,
      providers: [{ provide: BreakpointObserver, useValue: observer }, ...providers],
    });
    const detectChanges = async () => {
      result.fixture.detectChanges();
      await result.fixture.whenStable();
    };
    const host = () => result.fixture.debugElement.query(By.directive(PageLayout)).nativeElement as HTMLElement;

    return { ...result, user, state, detectChanges, host };
  }

  it('renders the regions and content in the main and side panel landmarks', async () => {
    const { host } = await setup(`<ang-page-layout>${REGIONS}</ang-page-layout>`);
    const main = screen.getByRole('main');

    expect(main).toHaveAttribute('id');
    expect(within(main).getByRole('navigation', { name: 'Breadcrumbs' })).toBeInTheDocument();
    expect(within(main).getByText('Intro')).toBeVisible();
    expect(within(main).getByText('Main content')).toBeVisible();
    expect(within(main).getByText('End')).toBeVisible();
    expect(within(screen.getByRole('complementary', { name: 'Side panel' })).getByRole('textbox')).toBeVisible();
    expect(host()).toHaveClass('ang-page-layout--with-side-panel');
    expect(host()).not.toHaveClass('ang-page-layout--wide-side-panel');
  });

  it('hides empty regions and the side panel without fills', async () => {
    const { host } = await setup(`<ang-page-layout><p>Main content</p></ang-page-layout>`);

    expect(screen.getByRole('main')).toHaveTextContent('Main content');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(host()).not.toHaveClass('ang-page-layout--with-side-panel');
  });

  it('uses the wide side panel column', async () => {
    const { host } = await setup(`<ang-page-layout sidePanel="wide">${REGIONS}</ang-page-layout>`);

    expect(host()).toHaveClass('ang-page-layout--with-side-panel ang-page-layout--wide-side-panel');
  });

  it('moves the side panel into the content outlet below the medium breakpoint and keeps its state', async () => {
    const { user, state, detectChanges, host } = await setup(`
      <ang-page-layout>
        ${REGIONS}
        <section aria-label="Content outlet"><ng-container angLayoutRegionOutlet="side-panel" /></section>
      </ang-page-layout>
    `);
    const input = screen.getByRole('textbox');
    await user.type(input, 'v2');

    state.next({ matches: false, breakpoints: {} });
    await detectChanges();

    expect(within(screen.getByRole('region', { name: 'Content outlet' })).getByRole('textbox')).toBe(input);
    expect(input).toHaveValue('v2');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(host()).not.toHaveClass('ang-page-layout--with-side-panel');

    state.next({ matches: true, breakpoints: {} });
    await detectChanges();

    expect(within(screen.getByRole('complementary')).getByRole('textbox')).toBe(input);
  });

  it('stacks the side panel after the intro below the medium breakpoint without an outlet', async () => {
    const { host } = await setup(`<ang-page-layout>${REGIONS}</ang-page-layout>`, false);

    expect(within(screen.getByRole('complementary')).getByRole('textbox')).toBeVisible();
    expect(host()).not.toHaveClass('ang-page-layout--with-side-panel');
  });

  it('moves the side panel into the outlet at every width without a side panel column', async () => {
    await setup(`
      <ang-page-layout sidePanel="none">
        ${REGIONS}
        <section aria-label="Content outlet"><ng-container angLayoutRegionOutlet="side-panel" /></section>
      </ang-page-layout>
    `);

    expect(within(screen.getByRole('region', { name: 'Content outlet' })).getByRole('textbox')).toBeVisible();
  });

  it('localizes the side panel label', async () => {
    await setup(`<ang-page-layout>${REGIONS}</ang-page-layout>`, true, [
      providePageLayoutMessages({ sidePanelLabel: 'Panneau latéral' }),
    ]);

    expect(screen.getByRole('complementary', { name: 'Panneau latéral' })).toBeInTheDocument();
  });
});
