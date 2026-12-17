import { Location, PlatformLocation } from '@angular/common';
import { computed } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  DefaultUrlSerializer,
  type IsActiveMatchOptions,
  type NavigationBehaviorOptions,
  UrlSerializer,
} from '@angular/router';
import { CUSTOM_ELEMENT_REGISTRY, LOCATION, NAVIGATION, WINDOW } from '@atlasng/core';
import { LinkHandler, type LinkAttributes } from './handler';
import { RouterlessLinkHandler, type RouterlessPreparedLink } from './routerless-handler';

describe('RouterlessLinkHandler', () => {
  interface BrowserLocation {
    assign: ReturnType<typeof vi.fn<(url: string | URL) => void>>;
    href: string;
    replace: ReturnType<typeof vi.fn<(url: string | URL) => void>>;
  }

  interface AngularLocation {
    path: ReturnType<typeof vi.fn<(includeHash?: boolean) => string>>;
    prepareExternalUrl: ReturnType<typeof vi.fn<(url: string) => string>>;
  }

  interface TestContext {
    angularLocation: AngularLocation;
    browserLocation: BrowserLocation;
    customElementRegistry: { get: ReturnType<typeof vi.fn> };
    handler: RouterlessLinkHandler;
  }

  function setup(currentPath = '/current/child?existing=1#old', hasBrowserLocation = true): TestContext {
    const angularLocation = {
      path: vi.fn().mockReturnValue(currentPath),
      prepareExternalUrl: vi.fn((url: string) => `/base${url}`),
    };
    const browserLocation = {
      assign: vi.fn(),
      href: currentPath,
      replace: vi.fn(),
    };
    const customElementRegistry = {
      get: vi.fn().mockReturnValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        RouterlessLinkHandler,
        { provide: CUSTOM_ELEMENT_REGISTRY, useValue: customElementRegistry },
        { provide: LOCATION, useValue: hasBrowserLocation ? browserLocation : undefined },
        { provide: PlatformLocation, useValue: { href: `${currentPath}?platform` } },
        { provide: Location, useValue: angularLocation },
        { provide: UrlSerializer, useValue: new DefaultUrlSerializer() },
      ],
    });

    return {
      angularLocation,
      browserLocation,
      customElementRegistry,
      handler: TestBed.inject(RouterlessLinkHandler),
    };
  }

  function defaultOptions(overrides?: Partial<NavigationBehaviorOptions>): NavigationBehaviorOptions {
    return {
      info: undefined,
      replaceUrl: false,
      skipLocationChange: false,
      ...overrides,
    };
  }

  function runWithProdMode(callback: () => void): void {
    const global = globalThis as Record<string, unknown>;
    const originalNgDevMode = global['ngDevMode'];
    global['ngDevMode'] = false;
    try {
      callback();
    } finally {
      global['ngDevMode'] = originalNgDevMode;
    }
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('resolves the default LinkHandler token to RouterlessLinkHandler', () => {
    const { handler } = setup();

    expect(TestBed.inject(LinkHandler)).toBe(handler);
  });

  describe('prepareLink', () => {
    it('serializes commands into prepared links with attributes', () => {
      const { angularLocation, handler } = setup();
      const attributes: LinkAttributes = { rel: 'noopener', target: '_blank' };

      const link = handler.prepareLink({ command: '/next' }, undefined, attributes);

      expect(link).toEqual({
        href: '/base/next',
        attributes,
        isAnchorLikeElement: false,
      });
      expect(angularLocation.prepareExternalUrl).toHaveBeenCalledWith('/next');
    });

    it('refreshes relative hrefs inside a computed after the browser URL changes', () => {
      const { angularLocation, browserLocation, handler } = setup('/current');
      const href = computed(() => handler.prepareLink({ command: ['next'] }).href);
      expect(href()).toBe('/base/current/next');

      angularLocation.path.mockReturnValue('/other');
      browserLocation.href = '/other';
      window.dispatchEvent(new PopStateEvent('popstate'));

      expect(href()).toBe('/base/other/next');
    });

    it('does not track the browser URL for absolute URLs', () => {
      const { browserLocation, handler } = setup('/current');
      const prepareLink = vi.spyOn(handler, 'prepareLink');
      const href = computed(() => handler.prepareLink({ command: 'https://example.com/' }).href);
      href();

      browserLocation.href = '/other';
      window.dispatchEvent(new PopStateEvent('popstate'));
      href();

      expect(prepareLink).toHaveBeenCalledTimes(1);
    });

    it('marks native anchor hosts as anchor-like', () => {
      const { handler } = setup();

      const link = handler.prepareLink({ command: '/next' }, { tagName: 'A' } as Element);

      expect(link.isAnchorLikeElement).toBe(true);
    });

    it('marks custom elements that observe href as anchor-like', () => {
      const { customElementRegistry, handler } = setup();
      customElementRegistry.get.mockReturnValue({ observedAttributes: ['href'] });

      const link = handler.prepareLink({ command: '/next' }, { tagName: 'x-link' } as Element);

      expect(link.isAnchorLikeElement).toBe(true);
      expect(customElementRegistry.get).toHaveBeenCalledWith('x-link');
    });
  });

  describe('navigateTo', () => {
    function preparedLink(isAnchorLikeElement = false): RouterlessPreparedLink {
      return {
        href: '/base/next',
        isAnchorLikeElement,
      };
    }

    it('allows native navigation for anchor-like elements', () => {
      const { browserLocation, handler } = setup();

      const shouldContinueNativeNavigation = handler.navigateTo(
        preparedLink(true),
        new Event('click'),
        defaultOptions(),
      );

      expect(shouldContinueNativeNavigation).toBe(true);
      expect(browserLocation.assign).not.toHaveBeenCalled();
      expect(browserLocation.replace).not.toHaveBeenCalled();
    });

    it('allows native navigation without a browser location', () => {
      const { handler } = setup('/current', false);

      expect(handler.navigateTo(preparedLink(), new Event('click'), defaultOptions())).toBe(true);
    });

    it('assigns browser location for non-anchor hosts', () => {
      const { browserLocation, handler } = setup();

      const shouldContinueNativeNavigation = handler.navigateTo(preparedLink(), new Event('click'), defaultOptions());

      expect(shouldContinueNativeNavigation).toBe(false);
      expect(browserLocation.assign).toHaveBeenCalledWith('/base/next');
      expect(browserLocation.replace).not.toHaveBeenCalled();
    });

    it.each(['javascript:alert(1)', 'data:text/html,<p>x</p>'])('does not navigate to the unsafe URL %s', (href) => {
      const { browserLocation, handler } = setup();
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      const shouldContinueNativeNavigation = handler.navigateTo(
        { href, isAnchorLikeElement: false },
        new Event('click'),
        defaultOptions({ replaceUrl: href.startsWith('data:') }),
      );

      expect(shouldContinueNativeNavigation).toBe(false);
      expect(browserLocation.assign).not.toHaveBeenCalled();
      expect(browserLocation.replace).not.toHaveBeenCalled();
      expect(warnSpy).toHaveBeenCalledWith(`Refusing to navigate to the unsafe URL "${href}".`);
    });

    it('does not warn about unsafe URLs in production mode', () => {
      const { browserLocation, handler } = setup();
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      runWithProdMode(() => {
        handler.navigateTo(
          { href: 'javascript:alert(1)', isAnchorLikeElement: false },
          new Event('click'),
          defaultOptions(),
        );
      });

      expect(browserLocation.assign).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    });

    it.each([
      ['a _blank target', { target: '_blank' }, new MouseEvent('click'), '_blank'],
      ['a named target', { target: 'docs' }, new MouseEvent('click'), 'docs'],
      ['the ctrl key', undefined, new MouseEvent('click', { ctrlKey: true }), '_blank'],
      ['the meta key', undefined, new MouseEvent('click', { metaKey: true }), '_blank'],
      ['the shift key on Enter', undefined, new KeyboardEvent('keydown', { shiftKey: true }), '_blank'],
    ])('opens non-anchor hosts in a new browsing context for %s', (_name, attributes, event, target) => {
      const { browserLocation, handler } = setup();
      const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);

      const shouldContinueNativeNavigation = handler.navigateTo(
        { ...preparedLink(), attributes },
        event,
        defaultOptions(),
      );

      expect(shouldContinueNativeNavigation).toBe(false);
      expect(openSpy).toHaveBeenCalledWith('/base/next', target, 'noopener');
      expect(browserLocation.assign).not.toHaveBeenCalled();
    });

    it('navigates in place for a _self target', () => {
      const { browserLocation, handler } = setup();
      const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);

      handler.navigateTo(
        { ...preparedLink(), attributes: { target: '_self' } },
        new MouseEvent('click'),
        defaultOptions(),
      );

      expect(openSpy).not.toHaveBeenCalled();
      expect(browserLocation.assign).toHaveBeenCalledWith('/base/next');
    });

    it('does not open unsafe URLs in a new browsing context', () => {
      const { handler } = setup();
      const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      handler.navigateTo(
        { href: 'javascript:alert(1)', isAnchorLikeElement: false, attributes: { target: '_blank' } },
        new MouseEvent('click'),
        defaultOptions(),
      );

      expect(openSpy).not.toHaveBeenCalled();
    });

    it('replaces browser location when replaceUrl is true', () => {
      const { browserLocation, handler } = setup();

      const shouldContinueNativeNavigation = handler.navigateTo(
        preparedLink(),
        new Event('click'),
        defaultOptions({ replaceUrl: true }),
      );

      expect(shouldContinueNativeNavigation).toBe(false);
      expect(browserLocation.replace).toHaveBeenCalledWith('/base/next');
      expect(browserLocation.assign).not.toHaveBeenCalled();
    });

    it('warns in dev mode when router-only options are provided', () => {
      const { handler } = setup();
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      handler.navigateTo(
        preparedLink(),
        new Event('click'),
        defaultOptions({
          browserUrl: '/shadow',
          skipLocationChange: true,
          state: { from: 'test' },
        }),
      );

      expect(warnSpy).toHaveBeenCalledWith(
        'The "skipLocationChange" option is not supported in routerless navigation.',
      );
      expect(warnSpy).toHaveBeenCalledWith('The "state" option is not supported in routerless navigation.');
      expect(warnSpy).toHaveBeenCalledWith('The "browserUrl" option is not supported in routerless navigation.');
    });

    it('ignores the scroll option without warning', () => {
      const { handler, browserLocation } = setup();
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      const shouldContinueNativeNavigation = handler.navigateTo(
        preparedLink(),
        new Event('click'),
        defaultOptions({ scroll: 'manual' }),
      );

      expect(shouldContinueNativeNavigation).toBe(false);
      expect(browserLocation.assign).toHaveBeenCalledWith('/base/next');
      expect(warnSpy).not.toHaveBeenCalled();
    });

    it('does not warn in production mode for unsupported router-only options', () => {
      const { handler } = setup();
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      runWithProdMode(() => {
        handler.navigateTo(
          preparedLink(),
          new Event('click'),
          defaultOptions({
            browserUrl: '/shadow',
            skipLocationChange: true,
            state: { from: 'test' },
          }),
        );
      });

      expect(warnSpy).not.toHaveBeenCalled();
    });
  });

  describe('currentUrl', () => {
    it('updates when the browser URL changes', () => {
      const { browserLocation, handler } = setup('/current');
      const currentUrl = handler.currentUrl();

      browserLocation.href = '/other';
      window.dispatchEvent(new Event('popstate'));

      expect(currentUrl()).toBe('/other');
    });

    it('tracks query, matrix, and fragment changes by default', () => {
      const { browserLocation, handler } = setup('/current');
      const currentUrl = handler.currentUrl();

      browserLocation.href = '/current;view=list?page=2#top';
      window.dispatchEvent(new Event('hashchange'));

      expect(currentUrl()).toBe('/current;view=list?page=2#top');
    });

    it('ignores changes to disabled URL parts', () => {
      const { browserLocation, handler } = setup('/current?page=1#old');
      const currentUrl = handler.currentUrl({ matrixParams: false, queryParams: false, fragment: false });
      expect(currentUrl()).toBe('/current?page=1#old');

      browserLocation.href = '/current;view=list?page=2#new';
      window.dispatchEvent(new Event('popstate'));

      expect(currentUrl()).toBe('/current?page=1#old');
    });

    it('updates on path changes when other URL parts are disabled', () => {
      const { browserLocation, handler } = setup('/current?page=1');
      const currentUrl = handler.currentUrl({ queryParams: false, fragment: false });
      expect(currentUrl()).toBe('/current?page=1');

      browserLocation.href = '/other?page=1';
      window.dispatchEvent(new Event('popstate'));

      expect(currentUrl()).toBe('/other?page=1');
    });

    it('updates after the handler navigates', () => {
      const { browserLocation, handler } = setup('/current');
      const currentUrl = handler.currentUrl();
      browserLocation.assign.mockImplementation((url) => {
        browserLocation.href = String(url);
      });

      handler.navigateTo({ href: '/next', isAnchorLikeElement: false }, new Event('click'), defaultOptions());

      expect(currentUrl()).toBe('/next');
    });
  });

  describe('isActive', () => {
    function preparedLink(href: string): RouterlessPreparedLink {
      return {
        href,
        isAnchorLikeElement: false,
      };
    }

    it('uses subset matching while ignoring fragments and matrix parameters by default', () => {
      const { handler } = setup('/current;view=details/child?existing=1&extra=2#current');

      const active = handler.isActive(preparedLink('/current;view=summary?existing=1#target'));

      expect(active()).toBe(true);
    });

    it('returns false when the prepared link does not match the browser location', () => {
      const { handler } = setup('/current/child?existing=1');

      const active = handler.isActive(preparedLink('/other'));

      expect(active()).toBe(false);
    });

    it.each([
      ['paths', { paths: 'exact' }],
      ['query parameters', { queryParams: 'exact' }],
      ['fragments', { fragment: 'exact' }],
      ['matrix parameters', { matrixParams: 'exact' }],
    ] satisfies [string, Partial<IsActiveMatchOptions>][])(
      'applies partial options for exact %s matching',
      (_name, options) => {
        const { handler } = setup('/current;view=details/child?existing=1&extra=2#current');
        const link = preparedLink('/current;view=summary?existing=1#target');

        expect(handler.isActive(link, options)()).toBe(false);
      },
    );

    it.each(['popstate', 'hashchange'])('updates when the window dispatches %s', (type) => {
      const { browserLocation, handler } = setup('/current');
      const active = handler.isActive(preparedLink('/other'));
      expect(active()).toBe(false);

      browserLocation.href = '/other';
      window.dispatchEvent(new Event(type));

      expect(active()).toBe(true);
    });

    it('updates after its own navigations', () => {
      const { browserLocation, handler } = setup('/current');
      browserLocation.assign.mockImplementation((url) => {
        browserLocation.href = String(url);
      });
      const active = handler.isActive(preparedLink('/current#section'), { fragment: 'exact' });
      expect(active()).toBe(false);

      handler.navigateTo(preparedLink('/current#section'), new Event('click'), defaultOptions());

      expect(active()).toBe(true);
    });

    it('updates on Navigation API current entry changes when supported', () => {
      const navigation = new EventTarget() as Navigation;
      TestBed.configureTestingModule({
        providers: [{ provide: NAVIGATION, useValue: navigation }],
      });
      const { browserLocation, handler } = setup('/current');
      const active = handler.isActive(preparedLink('/other'));

      browserLocation.href = '/other';
      navigation.dispatchEvent(new Event('currententrychange'));

      expect(active()).toBe(true);
      TestBed.resetTestingModule();
      browserLocation.href = '/current';
      navigation.dispatchEvent(new Event('currententrychange'));
      expect(active()).toBe(true);
    });

    it('removes its listeners when the injector is destroyed', () => {
      const removeSpy = vi.spyOn(window, 'removeEventListener');
      setup();

      TestBed.resetTestingModule();

      expect(removeSpy).toHaveBeenCalledWith('popstate', expect.any(Function));
      expect(removeSpy).toHaveBeenCalledWith('hashchange', expect.any(Function));
    });

    it('does not track URL changes without a window', () => {
      TestBed.configureTestingModule({
        providers: [
          { provide: WINDOW, useValue: undefined },
          { provide: NAVIGATION, useValue: undefined },
        ],
      });
      const { browserLocation, handler } = setup('/current');
      const active = handler.isActive(preparedLink('/current'));

      browserLocation.href = '/other';
      window.dispatchEvent(new Event('popstate'));

      expect(active()).toBe(true);
    });

    it('compares against the platform location href without a browser location', () => {
      const { handler } = setup('/server/path', false);

      expect(handler.currentUrl()()).toBe('/server/path?platform');
      expect(handler.isActive(preparedLink('/server/path'), { paths: 'exact' })()).toBe(true);
    });

    it('compares against the injected browser location href', () => {
      const { angularLocation, browserLocation, handler } = setup('/browser/path');
      angularLocation.path.mockReturnValue('/angular/path');
      browserLocation.href = '/browser/path';

      expect(handler.isActive(preparedLink('/browser/path'), { paths: 'exact' })()).toBe(true);
      expect(handler.isActive(preparedLink('/angular/path'), { paths: 'exact' })()).toBe(false);
    });
  });
});
