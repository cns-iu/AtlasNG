import { Component, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { LayoutContent } from './layout-content';
import { LayoutHost, provideLayoutHost } from './layout-host';
import { LayoutInlineSlot } from './layout-inline-slot';
import { LayoutSlot, LayoutSlotPriority } from './layout-slot';

@Component({
  selector: 'ang-test-app-layout',
  imports: [LayoutSlot],
  template: `
    <aside aria-label="Drawer"><ng-container *angLayoutSlot="'drawer'" /></aside>
    <ng-content />
  `,
  providers: [provideLayoutHost('drawer')],
})
class TestAppLayout {
  readonly drawer = inject(LayoutHost).region('drawer');
  readonly slot = viewChild.required(LayoutSlot);
}

@Component({
  selector: 'ang-test-page-layout',
  imports: [LayoutSlot],
  template: `
    <section aria-label="Header"><ng-container *angLayoutSlot="'header'" /></section>
    <main><ng-content /></main>
    <aside aria-label="Side panel">
      <ng-template angLayoutSlot="side-panel" [angLayoutSlotDisabled]="sidePanelDisabled()" />
    </aside>
  `,
  providers: [provideLayoutHost('header', 'side-panel')],
})
class TestPageLayout {
  readonly sidePanelDisabled = signal(false);
  readonly header = inject(LayoutHost).region('header');
  readonly sidePanel = inject(LayoutHost).region('side-panel');
}

@Component({
  selector: 'ang-test-bare-layout',
  template: `<ng-content />`,
  providers: [provideLayoutHost('header')],
})
class TestBareLayout {}

const imports = [TestAppLayout, TestPageLayout, TestBareLayout, LayoutContent, LayoutSlot, LayoutInlineSlot];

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

function region(name: string): HTMLElement {
  return screen.getByRole('region', { name });
}

describe('LayoutContent', () => {
  afterEach(() => vi.restoreAllMocks());

  it('renders in place without a host, and nowhere with inline: false', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await render(
      `<p *angLayoutContent="'header'">Title</p>
      <p *angLayoutContent="'header'; inline: false">Hidden</p>`,
      { imports },
    );

    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
  });

  it('renders in place in a host without slots', async () => {
    await render(`<ang-test-bare-layout><p *angLayoutContent="'header'">Title</p></ang-test-bare-layout>`, {
      imports,
    });

    expect(screen.getByText('Title')).toBeInTheDocument();
  });

  it('goes to the nearest host that owns the region', async () => {
    await render(
      `<ang-test-app-layout><ang-test-page-layout><p *angLayoutContent="'header'">Title</p></ang-test-page-layout></ang-test-app-layout>`,
      { imports },
    );

    expect(within(region('Header')).getByText('Title')).toBeInTheDocument();
    expect(within(screen.getByRole('main')).queryByText('Title')).not.toBeInTheDocument();
  });

  it('passes hosts that do not own the region', async () => {
    await render(
      `<ang-test-app-layout><ang-test-page-layout>
        <ng-template angLayoutContent="drawer" [angLayoutContentData]="{ panel: 'filters' }"><p>Filters</p></ng-template>
      </ang-test-page-layout></ang-test-app-layout>`,
      { imports },
    );

    expect(within(screen.getByRole('complementary', { name: 'Drawer' })).getByText('Filters')).toBeInTheDocument();
  });

  it('keeps contents in registration order and removes destroyed contents', async () => {
    const { fixture } = await render(
      `<ang-test-page-layout>
        @if (showFirst()) { <p *angLayoutContent="'header'">First</p> }
        @if (true) { <p *angLayoutContent="'header'">Second</p> }
      </ang-test-page-layout>`,
      { imports, componentProperties: { showFirst: signal(true) } },
    );
    const texts = () =>
      within(region('Header'))
        .queryAllByText(/First|Second/)
        .map((element) => element.textContent);
    expect(texts()).toEqual(['First', 'Second']);

    fixture.componentInstance.showFirst.set(false);
    await fixture.whenStable();
    expect(texts()).toEqual(['Second']);
    expect(pageLayout(fixture).header.contents()).toHaveLength(1);

    fixture.componentInstance.showFirst.set(true);
    await fixture.whenStable();
    expect(texts()).toEqual(['Second', 'First']);
  });

  it('moves to another region when the name changes', async () => {
    const { fixture } = await render(
      `<ang-test-page-layout><p *angLayoutContent="name()">Content</p></ang-test-page-layout>`,
      { imports, componentProperties: { name: signal('header') } },
    );

    fixture.componentInstance.name.set('side-panel');
    await fixture.whenStable();

    expect(within(screen.getByRole('complementary', { name: 'Side panel' })).getByText('Content')).toBeInTheDocument();
    expect(within(region('Header')).queryByText('Content')).not.toBeInTheDocument();
  });

  it('warns in dev mode when no host owns the region and renders in place', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await render(`<ang-test-page-layout><p *angLayoutContent="'drawer'">Filters</p></ang-test-page-layout>`, {
      imports,
    });

    expect(within(screen.getByRole('main')).getByText('Filters')).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(
      expect.stringMatching(/^angLayoutContent: no layout host owns the region "drawer"/),
    );
  });

  it('does not warn in production mode', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { fixture } = await render(
      `<ang-test-page-layout><p *angLayoutContent="'drawer'">Filters</p></ang-test-page-layout>`,
      { imports, detectChangesOnRender: false },
    );
    runWithProdMode(() => fixture.detectChanges());

    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('Slot selection', () => {
  afterEach(() => vi.restoreAllMocks());

  async function setup() {
    const result = await render(
      `<ang-test-page-layout>
        <section aria-label="Place">
          <ng-template angLayoutContent="side-panel" [angLayoutContentInline]="inline()">
            <input aria-label="Filter contents" />
          </ng-template>
        </section>
        <section aria-label="First inline">
          <ng-container *angLayoutInlineSlot="'side-panel'; disabled: firstDisabled()" />
        </section>
        <section aria-label="Second inline">
          <ng-container *angLayoutInlineSlot="'side-panel'; disabled: secondDisabled()" />
        </section>
      </ang-test-page-layout>`,
      {
        imports,
        componentProperties: { inline: signal(true), firstDisabled: signal(false), secondDisabled: signal(false) },
      },
    );
    const page = pageLayout(result.fixture);
    const props = result.fixture.componentInstance;
    const landmarks = [
      screen.getByRole('complementary', { name: 'Side panel' }),
      region('First inline'),
      region('Second inline'),
      region('Place'),
    ];
    const location = () =>
      landmarks.find((landmark) => within(landmark).queryByRole('textbox'))?.getAttribute('aria-label') ?? null;
    const update = async (change: () => void) => {
      change();
      await result.fixture.whenStable();
    };
    return { ...result, page, props, location, update };
  }

  it('prefers the layout slot, then the first enabled inline slot, then the own position', async () => {
    const { page, props, location, update } = await setup();
    expect(location()).toBe('Side panel');

    await update(() => page.sidePanelDisabled.set(true));
    expect(location()).toBe('First inline');

    await update(() => props.firstDisabled.set(true));
    expect(location()).toBe('Second inline');

    await update(() => props.firstDisabled.set(false));
    expect(location()).toBe('First inline');

    await update(() => {
      props.firstDisabled.set(true);
      props.secondDisabled.set(true);
    });
    expect(location()).toBe('Place');
  });

  it('keeps the content state while it moves, and while it is detached', async () => {
    const { page, props, location, update } = await setup();
    const input = screen.getByRole('textbox', { name: 'Filter contents' });
    await userEvent.type(input, 'kidney');

    await update(() => page.sidePanelDisabled.set(true));
    await update(() => {
      props.firstDisabled.set(true);
      props.secondDisabled.set(true);
    });
    expect(location()).toBe('Place');

    await update(() => props.inline.set(false));
    expect(location()).toBeNull();
    expect(page.sidePanel.contents()[0].slot()).toBeUndefined();

    await update(() => page.sidePanelDisabled.set(false));
    expect(location()).toBe('Side panel');
    expect(screen.getByRole('textbox', { name: 'Filter contents' })).toBe(input);
    expect(input).toHaveValue('kidney');
  });

  it('exposes slots and their priorities through the region', async () => {
    const { page } = await setup();

    expect(page.sidePanel.slots().map((slot) => slot.priority)).toEqual([
      LayoutSlotPriority.InlineSlot,
      LayoutSlotPriority.InlineSlot,
      LayoutSlotPriority.Slot,
    ]);
    expect(page.sidePanel.hasInlineSlot()).toBe(true);
    expect(page.header.hasInlineSlot()).toBe(false);
    expect(page.sidePanel.isEmpty()).toBe(false);
    expect(page.header.isEmpty()).toBe(true);
  });

  it('unregisters slots on destroy', async () => {
    const { fixture } = await render(
      `<ang-test-page-layout>
        <p *angLayoutContent="'header'">Contents</p>
        @if (showSlot()) { <section aria-label="Inline"><ng-container *angLayoutInlineSlot="'header'" /></section> }
      </ang-test-page-layout>`,
      { imports, componentProperties: { showSlot: signal(true) } },
    );
    const page = pageLayout(fixture);
    expect(page.header.slots()).toHaveLength(2);

    fixture.componentInstance.showSlot.set(false);
    await fixture.whenStable();
    expect(page.header.slots()).toHaveLength(1);
    expect(within(region('Header')).getByText('Contents')).toBeInTheDocument();
  });
});

describe('Content data', () => {
  it('is readable through the slot, the region, and find', async () => {
    @Component({
      imports: [TestAppLayout, LayoutContent],
      template: `
        <ang-test-app-layout>
          <div *angLayoutContent="'drawer'; data: { panel: 'filters', label: label() }">Filters</div>
          <ng-template angLayoutContent="drawer" [angLayoutContentData]="{ panel: 'help' }" #help>Help</ng-template>
        </ang-test-app-layout>
      `,
    })
    class TestView {
      readonly label = signal('Filters');
      readonly layout = viewChild.required(TestAppLayout);
      readonly help = viewChild.required('help', { read: TemplateRef });
    }

    const { fixture } = await render(TestView);
    const view = fixture.componentInstance;
    const drawer = view.layout().drawer;
    const slot = view.layout().slot();
    const panel = (name: string) => drawer.find((content) => (content.data() as { panel: string }).panel === name);

    expect(slot.contents()).toEqual(drawer.contents());
    expect(slot.contents().map((content) => content.data())).toEqual([
      { panel: 'filters', label: 'Filters' },
      { panel: 'help' },
    ]);
    expect(drawer.find(view.help())).toBe(panel('help'));
    expect(panel('help')?.slot()).toBe(slot);
    expect(panel('missing')).toBeUndefined();

    view.label.set('Refine');
    await fixture.whenStable();
    expect(panel('filters')?.data()).toEqual({ panel: 'filters', label: 'Refine' });
  });

  it('exposes the own position as the selected slot without a host', async () => {
    @Component({
      imports: [LayoutContent],
      template: `<p *angLayoutContent="'header'; data: 'title'">Title</p>`,
    })
    class TestView {
      readonly content = viewChild.required(LayoutContent);
    }

    const { fixture } = await render(TestView);
    const directive = fixture.componentInstance.content();

    expect(directive.content.slot()).toBe(directive.position);
    expect(directive.position.priority).toBe(LayoutSlotPriority.Content);
    expect(directive.position.contents()).toEqual([directive.content]);
    expect(directive.content.data()).toBe('title');
  });
});

describe('LayoutSlot and LayoutInlineSlot', () => {
  afterEach(() => vi.restoreAllMocks());

  it('render nothing without a host and warn when no host owns the region', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await render(
      `<ng-container *angLayoutSlot="'side-panel'" />
      <ng-container *angLayoutInlineSlot="'side-panel'" />
      <ang-test-app-layout>
        <ng-container *angLayoutSlot="'side-panel'" />
        <ng-container *angLayoutInlineSlot="'side-panel'" />
      </ang-test-app-layout>`,
      { imports },
    );

    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/^angLayoutSlot: .*the slot stays empty/));
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/^angLayoutInlineSlot: .*the slot stays empty/));
  });
});

describe('LayoutHost', () => {
  it('resolves its own regions and throws for others', () => {
    const host = TestBed.runInInjectionContext(() => new LayoutHost(['drawer']));

    expect(host.parent).toBeNull();
    expect(host.resolve('drawer')).toBe(host.region('drawer'));
    expect(host.resolve('header')).toBeUndefined();
    expect(() => host.region('header')).toThrow(/ANG4005.*"header"/);
    expect(runWithProdMode(() => getError(() => host.region('header')))).toMatch(/ANG4005$/);
  });
});
