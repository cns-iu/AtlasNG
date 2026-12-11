import {
  APP_BASE_HREF,
  BrowserPlatformLocation,
  Location,
  LocationStrategy,
  PathLocationStrategy,
  PlatformLocation,
} from '@angular/common';
import { Component, Directive, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CUSTOM_ELEMENT_REGISTRY } from '@atlasng/core';
import { fireEvent, render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { LinkHandler, type LinkAttributes, type LinkCommand, type PreparedLink } from '../link-handler/handler';
import { provideLinkHandler, withCustomHandler, withRouterHandler } from '../link-handler/providers';
import { ANY_LINK, AnyLink } from './any-link';

class MockLinkHandler implements LinkHandler {
  readonly currentUrl = vi.fn(() => signal(''));

  readonly prepareLink = vi.fn(
    (_command: LinkCommand, _element?: Element, attributes?: LinkAttributes): PreparedLink => ({
      href: '/resolved',
      attributes,
    }),
  );

  readonly navigateTo = vi.fn((): boolean | void => false);

  readonly isActive = vi.fn(() => signal(false));
}

@Directive({ selector: '[angAnyLinkReader]', exportAs: 'reader' })
class AnyLinkReader {
  readonly link = inject(ANY_LINK, { self: true });
}

@Component({
  selector: 'ang-any-link-production-host',
  imports: [AnyLink],
  template: '<a [angAnyLink]="command" [queryParams]="queryParams">test link</a>',
})
class AnyLinkProductionHost {
  readonly command = new UrlTree();
  readonly queryParams = { source: 'test' };
}

@Component({
  selector: 'ang-any-link-routed-host',
  imports: [AnyLink],
  template: `
    <a [angAnyLink]="['posts']">relative link</a>
    <a angAnyLink="/search" queryParamsHandling="merge" [queryParams]="{ page: 2 }">merge link</a>
    <a angAnyLink="/docs" preserveFragment>fragment link</a>
  `,
})
class AnyLinkRoutedHost {}

describe('AnyLink', () => {
  async function setup(
    template: string,
    componentProperties: Record<string, unknown> = { command: '/next' },
    configureHandler?: (handler: MockLinkHandler) => void,
  ) {
    const user = userEvent.setup();
    const handler = new MockLinkHandler();
    configureHandler?.(handler);

    const customElementRegistry = {
      get: vi.fn().mockReturnValue(undefined),
    };

    const result = await render(template, {
      imports: [AnyLink],
      componentProperties,
      providers: [
        { provide: CUSTOM_ELEMENT_REGISTRY, useValue: customElementRegistry },
        provideLinkHandler(withCustomHandler(() => handler)),
      ],
    });

    return { ...result, user, handler };
  }

  function runWithProdMode<T>(callback: () => T): T {
    const global = globalThis as Record<string, unknown>;
    const originalNgDevMode = global['ngDevMode'];
    global['ngDevMode'] = false;
    try {
      return callback();
    } finally {
      global['ngDevMode'] = originalNgDevMode;
    }
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('throws an error when the input combination is invalid', async () => {
    const result = setup('<a data-testid="any-link" [angAnyLink]="command" [relativeTo]="relativeTo"></a>', {
      command: new UrlTree(),
      relativeTo: {},
    });

    await expect(result).rejects.toThrowErrorMatchingInlineSnapshot(
      `[AngError: ANG1002: Cannot configure queryParams or fragment when using a UrlTree as the angAnyLink input value.]`,
    );
  });

  it('does not throw an error for invalid input combinations in production mode', async () => {
    const handler = new MockLinkHandler();
    TestBed.configureTestingModule({
      imports: [AnyLinkProductionHost],
      providers: [
        { provide: CUSTOM_ELEMENT_REGISTRY, useValue: { get: vi.fn().mockReturnValue(undefined) } },
        provideLinkHandler(withCustomHandler(() => handler)),
      ],
    });
    await TestBed.compileComponents();

    runWithProdMode(() => {
      expect(() => {
        const fixture = TestBed.createComponent(AnyLinkProductionHost);
        fixture.detectChanges();
      }).not.toThrow();
    });
  });

  it('sets href from the prepared link for anchor elements', async () => {
    await setup('<a data-testid="any-link" [angAnyLink]="command">go</a>', undefined, (handler) => {
      handler.prepareLink.mockReturnValue({
        href: '/prepared',
      });
    });

    expect(screen.getByTestId('any-link')).toHaveAttribute('href', '/prepared');
  });

  it('preserves initial href for non-anchor hosts', async () => {
    await setup('<div data-testid="any-link" href="/initial" [angAnyLink]="command"></div>');

    expect(screen.getByTestId('any-link')).toHaveAttribute('href', '/initial');
  });

  it('uses prepared attributes when provided and allows null to remove an attribute', async () => {
    await setup(
      '<a data-testid="any-link" [angAnyLink]="command" [target]="target" [rel]="rel" [download]="download"></a>',
      {
        command: '/next',
        target: '_self',
        rel: 'nofollow',
        download: 'initial.txt',
      },
      (handler) => {
        handler.prepareLink.mockReturnValue({
          href: '/prepared',
          attributes: {
            target: '_blank',
            rel: null,
            download: 'prepared.txt',
          },
        });
      },
    );

    const element = screen.getByTestId('any-link');
    expect(element).toHaveAttribute('target', '_blank');
    expect(element).not.toHaveAttribute('rel');
    expect(element).toHaveAttribute('download', 'prepared.txt');
  });

  it('falls back to directive inputs when prepared attributes are undefined', async () => {
    await setup(
      '<a data-testid="any-link" [angAnyLink]="command" [target]="target" [rel]="rel" [download]="download"></a>',
      {
        command: '/next',
        target: '_blank',
        rel: 'noopener',
        download: 'report.csv',
      },
    );

    const element = screen.getByTestId('any-link');
    expect(element).toHaveAttribute('target', '_blank');
    expect(element).toHaveAttribute('rel', 'noopener');
    expect(element).toHaveAttribute('download', 'report.csv');
  });

  it('provides its resolved attributes through ANY_LINK', async () => {
    const { fixture } = await render(
      '<a angAnyLinkReader #reader="reader" angAnyLink="/next" target="_blank" rel="nofollow" download="a.txt"></a>',
      {
        imports: [AnyLink, AnyLinkReader],
        providers: [provideLinkHandler(withCustomHandler(() => new MockLinkHandler()))],
      },
    );

    const { link } = fixture.debugElement.children[0].references['reader'] as AnyLinkReader;
    expect(link.preparedLink()?.href).toBe('/resolved');
    expect(link.hrefAttribute()).toBe('/resolved');
    expect(link.targetAttribute()).toBe('_blank');
    expect(link.relAttribute()).toBe('nofollow');
    expect(link.downloadAttribute()).toBe('a.txt');
  });

  it('merges defined router inputs onto LinkCommand object inputs', async () => {
    const queryParams = { next: '2' };
    const commandRelativeTo = { snapshot: 'command-route' };
    const relativeTo = { snapshot: 'input-route' };
    const { handler } = await setup(
      `<a data-testid="any-link" [angAnyLink]="command" [queryParams]="queryParams"
          [queryParamsHandling]="queryParamsHandling" [fragment]="fragment"
          [preserveFragment]="preserveFragment" [relativeTo]="relativeTo"></a>`,
      {
        command: {
          command: '/from-command',
          fragment: 'old',
          preserveFragment: false,
          queryParams: { old: '1' },
          queryParamsHandling: 'preserve',
          relativeTo: commandRelativeTo,
        },
        fragment: 'new',
        preserveFragment: true,
        queryParams,
        queryParamsHandling: 'merge',
        relativeTo,
      },
    );

    expect(handler.prepareLink).toHaveBeenCalledWith(
      {
        command: '/from-command',
        fragment: 'new',
        preserveFragment: true,
        queryParams,
        queryParamsHandling: 'merge',
        relativeTo,
      },
      screen.getByTestId('any-link'),
      { download: undefined, rel: undefined, target: undefined },
      expect.anything(),
    );
  });

  it('keeps the LinkCommand preserveFragment when the input is unbound', async () => {
    const { handler } = await setup('<a [angAnyLink]="command"></a>', {
      command: { command: '/from-command', preserveFragment: true },
    });

    expect(handler.prepareLink).toHaveBeenCalledWith(
      { command: '/from-command', preserveFragment: true },
      expect.anything(),
      expect.anything(),
      expect.anything(),
    );
  });

  it('sets tabindex=0 for non-anchor hosts with a prepared link and no initial tabindex', async () => {
    await setup('<div data-testid="any-link" [angAnyLink]="command"></div>');

    expect(screen.getByTestId('any-link')).toHaveAttribute('tabindex', '0');
  });

  it('removes tabindex for non-anchor hosts when there is no prepared link and no initial tabindex', async () => {
    await setup('<div data-testid="any-link" [angAnyLink]="command"></div>', { command: undefined });

    expect(screen.getByTestId('any-link')).not.toHaveAttribute('tabindex');
  });

  it('preserves initial tabindex on non-anchor hosts', async () => {
    await setup('<div data-testid="any-link" tabindex="-1" [angAnyLink]="command"></div>');

    expect(screen.getByTestId('any-link')).toHaveAttribute('tabindex', '-1');
  });

  it('sets role=link on non-anchor hosts with a prepared link', async () => {
    await setup('<div data-testid="any-link" [angAnyLink]="command"></div>');

    expect(screen.getByRole('link')).toBe(screen.getByTestId('any-link'));
  });

  it('does not set a role when there is no prepared link', async () => {
    await setup('<div data-testid="any-link" [angAnyLink]="command"></div>', { command: undefined });

    expect(screen.getByTestId('any-link')).not.toHaveAttribute('role');
  });

  it('preserves an initial role on non-anchor hosts', async () => {
    await setup('<div data-testid="any-link" role="menuitem" [angAnyLink]="command"></div>');

    expect(screen.getByTestId('any-link')).toHaveAttribute('role', 'menuitem');
  });

  it('does not add a role to anchor or button hosts', async () => {
    await setup(`
      <a data-testid="anchor" [angAnyLink]="command"></a>
      <button data-testid="button" [angAnyLink]="command"></button>
    `);

    expect(screen.getByTestId('anchor')).not.toHaveAttribute('role');
    expect(screen.getByTestId('button')).not.toHaveAttribute('role');
  });

  it('navigates when Enter is pressed on a focused non-anchor host', async () => {
    const { user, handler } = await setup('<div data-testid="any-link" [angAnyLink]="command"></div>');

    screen.getByRole('link').focus();
    await user.keyboard('{Enter}');

    expect(handler.navigateTo).toHaveBeenCalledTimes(1);
    expect(handler.navigateTo).toHaveBeenCalledWith(
      expect.objectContaining({ href: '/resolved' }),
      expect.any(KeyboardEvent),
      expect.anything(),
    );
  });

  it('ignores Enter key presses from descendants of non-anchor hosts', async () => {
    const { user, handler } = await setup(
      '<div [angAnyLink]="command"><input data-testid="nested" aria-label="nested" /></div>',
    );

    screen.getByTestId('nested').focus();
    await user.keyboard('{Enter}');

    expect(handler.navigateTo).not.toHaveBeenCalled();
  });

  it('leaves Enter handling to native behavior on button hosts', async () => {
    const { user, handler } = await setup('<button data-testid="any-link" [angAnyLink]="command"></button>');

    screen.getByTestId('any-link').focus();
    await user.keyboard('{Enter}');

    expect(handler.navigateTo).toHaveBeenCalledTimes(1);
    expect(handler.navigateTo).toHaveBeenCalledWith(expect.anything(), expect.any(MouseEvent), expect.anything());
  });

  it('returns native click behavior when no command is configured', async () => {
    const { user, handler } = await setup('<a data-testid="any-link" [angAnyLink]="command"></a>', {
      command: undefined,
    });
    const element = screen.getByTestId('any-link');

    await user.click(element);

    expect(handler.navigateTo).not.toHaveBeenCalled();
  });

  it('delegates click navigation with options and prevents default for anchor fallback behavior', async () => {
    const { handler } = await setup(
      `<a data-testid="any-link" [angAnyLink]="command" [skipLocationChange]="skipLocationChange"
          [browserUrl]="browserUrl" [replaceUrl]="replaceUrl" [state]="state" [info]="info" [scroll]="scroll"></a>`,
      {
        command: '/next',
        skipLocationChange: true,
        browserUrl: '/browser-url',
        replaceUrl: true,
        state: { from: 'test' },
        info: { source: 'spec' },
        scroll: 'manual',
      },
    );
    handler.navigateTo.mockReturnValue(undefined);

    const element = screen.getByTestId('any-link');
    const event = new MouseEvent('click');
    const preventDefaultSpy = vi.spyOn(event, 'preventDefault');

    fireEvent(element, event);

    expect(handler.navigateTo).toHaveBeenCalledWith(
      expect.objectContaining({ href: '/resolved' }),
      expect.any(MouseEvent),
      {
        skipLocationChange: true,
        browserUrl: '/browser-url',
        replaceUrl: true,
        state: { from: 'test' },
        info: { source: 'spec' },
        scroll: 'manual',
      },
    );
    expect(preventDefaultSpy).toHaveBeenCalledTimes(1);
  });

  it('omits the scroll option when the input is unset', async () => {
    const { user, handler } = await setup('<a data-testid="any-link" [angAnyLink]="command"></a>', {
      command: '/next',
    });

    await user.click(screen.getByTestId('any-link'));

    expect(handler.navigateTo).toHaveBeenCalledWith(
      expect.anything(),
      expect.any(MouseEvent),
      expect.not.objectContaining({ scroll: expect.anything() }),
    );
  });

  describe('with the routerless handler', () => {
    async function setupRouterless(path: string) {
      history.replaceState(null, '', path);
      return render(AnyLinkRoutedHost, {
        // Testing Library always provides a router, which reacts to popstate; let it match any URL
        routes: [{ path: '**', children: [] }],
        providers: [
          Location,
          { provide: APP_BASE_HREF, useValue: '/' },
          { provide: LocationStrategy, useClass: PathLocationStrategy },
          { provide: PlatformLocation, useClass: BrowserPlatformLocation },
        ],
      });
    }

    function changeUrl(view: Awaited<ReturnType<typeof setupRouterless>>, path: string) {
      history.pushState(null, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
      view.detectChanges();
    }

    afterEach(() => {
      history.replaceState(null, '', '/');
    });

    it('updates relative hrefs after the URL changes', async () => {
      const view = await setupRouterless('/user/1');
      expect(screen.getByRole('link', { name: 'relative link' })).toHaveAttribute('href', '/user/1/posts');

      changeUrl(view, '/user/2');
      expect(screen.getByRole('link', { name: 'relative link' })).toHaveAttribute('href', '/user/2/posts');
    });

    it('updates merged query params after the URL changes', async () => {
      const view = await setupRouterless('/user/1?sort=name');
      expect(screen.getByRole('link', { name: 'merge link' })).toHaveAttribute('href', '/search?sort=name&page=2');

      changeUrl(view, '/user/1?sort=date');
      expect(screen.getByRole('link', { name: 'merge link' })).toHaveAttribute('href', '/search?sort=date&page=2');
    });

    it('updates preserved fragments after the URL changes', async () => {
      const view = await setupRouterless('/user/1#intro');
      expect(screen.getByRole('link', { name: 'fragment link' })).toHaveAttribute('href', '/docs#intro');

      changeUrl(view, '/user/1#usage');
      expect(screen.getByRole('link', { name: 'fragment link' })).toHaveAttribute('href', '/docs#usage');
    });
  });

  describe('with the router handler', () => {
    async function setupRouter() {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([{ path: 'user/:id', component: AnyLinkRoutedHost }]),
          provideLinkHandler(withRouterHandler()),
        ],
      });

      return RouterTestingHarness.create();
    }

    it('updates relative hrefs when a reused route navigates to new params', async () => {
      const harness = await setupRouter();

      await harness.navigateByUrl('/user/1');
      expect(screen.getByRole('link', { name: 'relative link' })).toHaveAttribute('href', '/user/1/posts');

      await harness.navigateByUrl('/user/2');
      expect(screen.getByRole('link', { name: 'relative link' })).toHaveAttribute('href', '/user/2/posts');
    });

    it('updates merged query params when the current query changes', async () => {
      const harness = await setupRouter();

      await harness.navigateByUrl('/user/1?sort=name');
      expect(screen.getByRole('link', { name: 'merge link' })).toHaveAttribute('href', '/search?sort=name&page=2');

      await harness.navigateByUrl('/user/1?sort=date');
      expect(screen.getByRole('link', { name: 'merge link' })).toHaveAttribute('href', '/search?sort=date&page=2');
    });
  });
});
