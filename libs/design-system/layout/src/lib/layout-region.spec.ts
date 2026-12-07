import { Component, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { LayoutRegion } from './layout-region';
import { LayoutRegionFill, LayoutRegionHost, provideLayoutRegionHost } from './layout-region-host';
import { LayoutRegionOutlet } from './layout-region-outlet';
import { LayoutRegionSlot } from './layout-region-slot';

@Component({
  selector: 'ang-test-app-layout',
  imports: [LayoutRegionSlot],
  template: `
    <aside aria-label="Drawer"><ng-container [angLayoutRegionSlot]="drawer.hostFills()" /></aside>
    <ng-content />
  `,
  providers: [provideLayoutRegionHost('drawer')],
})
class TestAppLayout {
  readonly host = inject(LayoutRegionHost);
  readonly drawer = this.host.region('drawer');
}

@Component({
  selector: 'ang-test-page-layout',
  imports: [LayoutRegionSlot],
  template: `
    <section aria-label="Header"><ng-container [angLayoutRegionSlot]="header.hostFills()" /></section>
    <main><ng-content /></main>
    <aside aria-label="Side panel"><ng-container [angLayoutRegionSlot]="sidePanel.hostFills()" /></aside>
  `,
  providers: [provideLayoutRegionHost('header', 'side-panel')],
})
class TestPageLayout {
  readonly host = inject(LayoutRegionHost);
  readonly header = this.host.region('header');
  readonly sidePanel = this.host.region('side-panel');
}

const imports = [TestAppLayout, TestPageLayout, LayoutRegion, LayoutRegionOutlet, LayoutRegionSlot];

function runWithProdMode<T>(callback: () => T): T {
  const global = globalThis as Record<string, unknown>;
  const original = global['ngDevMode'];
  global['ngDevMode'] = false;
  try {
    return callback();
  } finally {
    global['ngDevMode'] = original;
  }
}

function pageLayout(fixture: ComponentFixture<unknown>): TestPageLayout {
  return fixture.debugElement.query(By.directive(TestPageLayout)).componentInstance;
}

function getError(callback: () => unknown): string {
  try {
    callback();
  } catch (error) {
    return (error as Error).message;
  }
  return '';
}

describe('LayoutRegion', () => {
  afterEach(() => vi.restoreAllMocks());

  it('renders in place without a host', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await render(`<p *angLayoutRegion="'header'">Title</p>`, { imports });

    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
  });

  it('fills the nearest host that owns the region', async () => {
    await render(
      `<ang-test-app-layout><ang-test-page-layout><p *angLayoutRegion="'header'">Title</p></ang-test-page-layout></ang-test-app-layout>`,
      { imports },
    );

    expect(within(screen.getByRole('region', { name: 'Header' })).getByText('Title')).toBeInTheDocument();
    expect(within(screen.getByRole('main')).queryByText('Title')).not.toBeInTheDocument();
  });

  it('walks past hosts that do not own the region', async () => {
    await render(
      `<ang-test-app-layout><ang-test-page-layout>
        <ng-template angLayoutRegion="drawer" panel="filters"><p>Filters</p></ng-template>
      </ang-test-page-layout></ang-test-app-layout>`,
      { imports },
    );

    expect(within(screen.getByRole('complementary', { name: 'Drawer' })).getByText('Filters')).toBeInTheDocument();
  });

  it('keeps fills in registration order and removes destroyed fills', async () => {
    const { fixture } = await render(
      `<ang-test-page-layout>
        @if (showFirst()) { <p *angLayoutRegion="'header'">First</p> }
        @if (true) { <p *angLayoutRegion="'header'">Second</p> }
      </ang-test-page-layout>`,
      { imports, componentProperties: { showFirst: signal(true) } },
    );
    const header = screen.getByRole('region', { name: 'Header' });
    const texts = () =>
      within(header)
        .queryAllByText(/First|Second/)
        .map((element) => element.textContent);
    expect(texts()).toEqual(['First', 'Second']);

    fixture.componentInstance.showFirst.set(false);
    await fixture.whenStable();
    expect(texts()).toEqual(['Second']);

    fixture.componentInstance.showFirst.set(true);
    await fixture.whenStable();
    expect(texts()).toEqual(['Second', 'First']);
  });

  it('moves to another region when the name changes', async () => {
    const { fixture } = await render(
      `<ang-test-page-layout><p *angLayoutRegion="region()">Content</p></ang-test-page-layout>`,
      { imports, componentProperties: { region: signal('header') } },
    );

    fixture.componentInstance.region.set('side-panel');
    await fixture.whenStable();

    expect(within(screen.getByRole('complementary', { name: 'Side panel' })).getByText('Content')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Header' })).queryByText('Content')).not.toBeInTheDocument();
  });

  it('warns in dev mode when no host owns the region and renders in place', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await render(`<ang-test-page-layout><p *angLayoutRegion="'drawer'">Filters</p></ang-test-page-layout>`, {
      imports,
    });

    expect(within(screen.getByRole('main')).getByText('Filters')).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no layout host owns the region "drawer"'));
  });

  it('does not warn in production mode', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { fixture } = await render(
      `<ang-test-page-layout><p *angLayoutRegion="'drawer'">Filters</p></ang-test-page-layout>`,
      { imports, detectChangesOnRender: false },
    );
    runWithProdMode(() => fixture.detectChanges());

    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
  });

  it('exposes metadata signals and finds fills by panel or template', async () => {
    @Component({
      imports: [TestAppLayout, LayoutRegion],
      template: `
        <ang-test-app-layout>
          <ng-template angLayoutRegion="drawer" panel="filters" icon="tune" [label]="label()" #filters>
            <p>Filters</p>
          </ng-template>
        </ang-test-app-layout>
      `,
    })
    class TestView {
      readonly label = signal('Filters');
      readonly layout = viewChild.required(TestAppLayout);
      readonly region = viewChild.required(LayoutRegion);
      readonly filters = viewChild.required('filters', { read: TemplateRef });
    }

    const { fixture } = await render(TestView);
    const view = fixture.componentInstance;
    const fill = view.layout().drawer.find('filters');

    expect(fill).toBe(view.region().fill);
    expect(view.layout().drawer.find(view.filters())).toBe(fill);
    expect(view.layout().drawer.find('missing')).toBeUndefined();
    expect([fill?.panel(), fill?.label(), fill?.icon()]).toEqual(['filters', 'Filters', 'tune']);

    view.label.set('Refine');
    await fixture.whenStable();
    expect(fill?.label()).toBe('Refine');
  });
});

describe('LayoutRegionOutlet', () => {
  afterEach(() => vi.restoreAllMocks());

  async function setup() {
    const result = await render(
      `<ang-test-page-layout>
        <ng-template angLayoutRegion="side-panel"><input aria-label="Filter contents" /></ng-template>
        <section aria-label="First outlet"><ng-container angLayoutRegionOutlet="side-panel" /></section>
        <section aria-label="Second outlet"><ng-container angLayoutRegionOutlet="side-panel" /></section>
      </ang-test-page-layout>`,
      { imports },
    );
    return { ...result, page: pageLayout(result.fixture) };
  }

  it('registers outlets with the owning region', async () => {
    const { page } = await setup();

    expect(page.sidePanel.outlet()).toBeInstanceOf(LayoutRegionOutlet);
    expect(page.sidePanel.inOutlet()).toBe(false);
    expect(page.header.outlet()).toBeUndefined();
  });

  it('moves fills between the host slot and the first outlet and keeps their state', async () => {
    const { fixture, page } = await setup();
    const input = screen.getByRole('textbox', { name: 'Filter contents' });
    await userEvent.type(input, 'kidney');
    expect(within(screen.getByRole('complementary', { name: 'Side panel' })).getByRole('textbox')).toBe(input);

    page.sidePanel.useOutlet.set(true);
    await fixture.whenStable();
    expect(within(screen.getByRole('region', { name: 'First outlet' })).getByRole('textbox')).toBe(input);
    expect(within(screen.getByRole('region', { name: 'Second outlet' })).queryByRole('textbox')).toBeNull();
    expect(within(screen.getByRole('complementary', { name: 'Side panel' })).queryByRole('textbox')).toBeNull();

    page.sidePanel.useOutlet.set(false);
    await fixture.whenStable();
    expect(within(screen.getByRole('complementary', { name: 'Side panel' })).getByRole('textbox')).toBe(input);
    expect(input).toHaveValue('kidney');
  });

  it('falls back to the host slot when the outlet is destroyed', async () => {
    const { fixture } = await render(
      `<ang-test-page-layout>
        <p *angLayoutRegion="'side-panel'">Contents</p>
        @if (showOutlet()) { <ng-container angLayoutRegionOutlet="side-panel" /> }
      </ang-test-page-layout>`,
      { imports, componentProperties: { showOutlet: signal(true) } },
    );
    const page = pageLayout(fixture);
    page.sidePanel.useOutlet.set(true);
    await fixture.whenStable();
    expect(within(screen.getByRole('main')).getByText('Contents')).toBeInTheDocument();

    fixture.componentInstance.showOutlet.set(false);
    await fixture.whenStable();
    expect(page.sidePanel.outlet()).toBeUndefined();
    expect(within(screen.getByRole('complementary', { name: 'Side panel' })).getByText('Contents')).toBeInTheDocument();
  });

  it('renders nothing without a host and warns when no host owns the region', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await render(
      `<ng-container angLayoutRegionOutlet="side-panel" />
      <ang-test-app-layout><ng-container angLayoutRegionOutlet="side-panel" /></ang-test-app-layout>`,
      { imports },
    );

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('the outlet stays empty'));
  });
});

describe('LayoutRegionHost', () => {
  it('resolves its own regions and throws for others', () => {
    const host = TestBed.runInInjectionContext(() => new LayoutRegionHost(['drawer']));

    expect(host.parent).toBeNull();
    expect(host.resolve('drawer')).toBe(host.region('drawer'));
    expect(host.resolve('header')).toBeUndefined();
    expect(() => host.region('header')).toThrow(/ANG4005.*"header"/);
    expect(runWithProdMode(() => getError(() => host.region('header')))).toMatch(/ANG4005$/);
  });
});

describe('LayoutRegionSlot', () => {
  it('renders a single fill or a list in order, and nothing for null', async () => {
    @Component({
      imports: [LayoutRegionSlot],
      template: `
        <ng-template #first><p>First</p></ng-template>
        <ng-template #second><p>Second</p></ng-template>
        <section aria-label="Slot"><ng-container [angLayoutRegionSlot]="fills()" /></section>
      `,
    })
    class TestSlot {
      readonly first = viewChild.required('first', { read: TemplateRef });
      readonly second = viewChild.required('second', { read: TemplateRef });
      readonly fills = signal<LayoutRegionFill[] | LayoutRegionFill | null>(null);
    }

    const metadata = { panel: signal(undefined), label: signal(undefined), icon: signal(undefined) };
    const { fixture } = await render(TestSlot);
    const slot = fixture.componentInstance;
    const first = new LayoutRegionFill(slot.first(), metadata);
    const second = new LayoutRegionFill(slot.second(), metadata);
    const texts = () =>
      within(screen.getByRole('region', { name: 'Slot' }))
        .queryAllByText(/First|Second/)
        .map((element) => element.textContent);
    expect(texts()).toEqual([]);

    slot.fills.set(first);
    await fixture.whenStable();
    expect(texts()).toEqual(['First']);

    slot.fills.set([first, second]);
    await fixture.whenStable();
    expect(texts()).toEqual(['First', 'Second']);

    slot.fills.set([second, first]);
    await fixture.whenStable();
    expect(texts()).toEqual(['Second', 'First']);

    slot.fills.set(null);
    await fixture.whenStable();
    expect(texts()).toEqual([]);
  });
});
