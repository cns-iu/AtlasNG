import { PlatformLocation } from '@angular/common';
import { computed, DestroyRef, inject, Injector, Service, Signal, signal } from '@angular/core';
import type { IsActiveMatchOptions, NavigationBehaviorOptions } from '@angular/router';
import { CUSTOM_ELEMENT_REGISTRY, LOCATION, NAVIGATION, WINDOW } from '@atlasng/core';
import type { LinkAttributes, LinkCommand, LinkHandler, PreparedLink, UrlChangeMatchOptions } from './handler';
import { isAnchorLikeElement } from './utils/anchor-element';
import { opensNewBrowsingContext } from './utils/browsing-context';
import { RouterlessCommandSerializer } from './utils/command-serializer';
import { isUrlActive } from './utils/compare-url';
import { isSafeNavigationUrl, tryParseAbsoluteUrl, urlChangeSignal } from './utils/url';

/**
 * Link metadata prepared by the default routerless handler.
 */
export interface RouterlessPreparedLink extends PreparedLink {
  /**
   * Indicates whether the host element can use native anchor navigation.
   */
  isAnchorLikeElement: boolean;
}

/**
 * Default link handler that navigates through `window.location` without Angular Router navigation.
 *
 * Active state tracks the browser URL through `popstate` and `hashchange` events, the Navigation API's
 * `currententrychange` event when the browser supports it, and the handler's own navigations.
 */
@Service()
export class RouterlessLinkHandler implements LinkHandler<RouterlessPreparedLink> {
  /**
   * Browser location object used for hard navigations, or `undefined` when none is available,
   * for example during server-side rendering.
   */
  readonly #location = inject(LOCATION);

  /**
   * Browser window used to open links in a new browsing context, or `undefined` when none is available.
   */
  readonly #window = inject(WINDOW);

  /**
   * Platform location used to read the current URL when no browser location is available,
   * for example the request URL during server-side rendering.
   */
  readonly #platformLocation = inject(PlatformLocation);

  /**
   * Optional registry for resolving custom elements that behave like anchors.
   */
  readonly #customElementRegistry = inject(CUSTOM_ELEMENT_REGISTRY);

  /**
   * Serializer used to turn routerless command inputs into browser URLs.
   */
  readonly #commandSerializer = inject(RouterlessCommandSerializer);

  /**
   * Current browser URL, refreshed whenever the browser reports a URL change.
   */
  readonly #currentUrl = signal(this.#readUrl());

  /**
   * Starts tracking browser URL changes for reactive active-state checks.
   */
  constructor() {
    this.#listenForUrlChanges();
  }

  /**
   * Builds a `PreparedLink` from the given command and element context.
   *
   * Relative commands, `queryParamsHandling`, and `preserveFragment` depend on the current URL, so calling this from a
   * reactive context re-evaluates after each URL change. Absolute URLs do not track the current URL.
   *
   * @param command Navigation command and URL creation options.
   * @param element Host element associated with the link.
   * @param attributes Optional link attributes.
   * @param _injector Unused injector placeholder for API parity.
   * @returns Prepared link metadata used by `navigateTo`.
   */
  prepareLink(
    command: LinkCommand,
    element?: Element,
    attributes?: LinkAttributes,
    _injector?: Injector,
  ): RouterlessPreparedLink {
    if (!tryParseAbsoluteUrl(command.command)) {
      // Track URL changes so callers in a reactive context (e.g. `AnyLink.preparedLink`) refresh the href.
      this.#currentUrl();
    }

    return {
      href: this.#commandSerializer.serializeCommand(command),
      attributes,
      isAnchorLikeElement: isAnchorLikeElement(element, this.#customElementRegistry),
    };
  }

  /**
   * Navigates to a prepared link using native anchor behavior or `window.location`.
   *
   * Non-anchor hosts open the link with `window.open` (with `noopener`) when it has a `target` other than `_self` or is
   * activated with a non-primary button or a Ctrl, Meta, or Shift modifier, matching native anchors. URLs with a
   * scheme outside the safe allowlist (for example `javascript:`) are ignored. The `scroll` option is ignored
   * without a warning, since the browser handles scrolling when it loads the new document.
   *
   * @param link Prepared link to navigate to.
   * @param event Triggering event.
   * @param options Navigation behavior options.
   * @returns `true` when native navigation should continue, otherwise `false`. Always `true` without a browser location.
   */
  navigateTo(link: RouterlessPreparedLink, event: Event, options: NavigationBehaviorOptions): boolean {
    this.#checkUnsupportedOption('skipLocationChange', options.skipLocationChange);
    this.#checkUnsupportedOption('state', options.state);
    this.#checkUnsupportedOption('browserUrl', options.browserUrl);

    const location = this.#location;
    if (link.isAnchorLikeElement || !location) {
      return true;
    } else if (!isSafeNavigationUrl(link.href)) {
      if (typeof ngDevMode === 'undefined' || ngDevMode) {
        // eslint-disable-next-line no-console
        console.warn(`Refusing to navigate to the unsafe URL "${link.href}".`);
      }

      return false;
    }

    const target = link.attributes?.target;
    if (opensNewBrowsingContext(event, target)) {
      this.#window?.open(link.href, target && target !== '_self' ? target : '_blank', 'noopener');
      return false;
    }

    if (options.replaceUrl) {
      location.replace(link.href);
    } else {
      location.assign(link.href);
    }

    this.#updateCurrentUrl();
    return false;
  }

  /**
   * Tracks the browser URL (`location.href`).
   *
   * @param matchOptions URL parts that count as a change. All parts count by default.
   * @returns A signal holding the URL as of the last change that counted.
   */
  currentUrl(matchOptions?: UrlChangeMatchOptions): Signal<string> {
    return urlChangeSignal(this.#currentUrl, matchOptions);
  }

  /**
   * Checks if a prepared link is active based on the current state.
   *
   * @param link Prepared link metadata.
   * @param matchOptions Options for matching the active state.
   * @returns A signal indicating if the link is active.
   */
  isActive(link: RouterlessPreparedLink, matchOptions?: Partial<IsActiveMatchOptions>): Signal<boolean> {
    const matchOptionsWithDefaults: IsActiveMatchOptions = {
      paths: 'subset',
      queryParams: 'subset',
      fragment: 'ignored',
      matrixParams: 'ignored',
      ...matchOptions,
    };

    return computed(() => isUrlActive(link.href, this.#currentUrl(), matchOptionsWithDefaults));
  }

  /**
   * Re-reads the browser URL into the current URL signal.
   */
  #updateCurrentUrl(): void {
    this.#currentUrl.set(this.#readUrl());
  }

  /**
   * Reads the current URL from the browser location, or from the platform location when there is none.
   *
   * @returns The current URL.
   */
  #readUrl(): string {
    return this.#location?.href ?? this.#platformLocation.href;
  }

  /**
   * Registers browser listeners that refresh the current URL and removes them when the injector is destroyed.
   */
  #listenForUrlChanges(): void {
    const window = inject(WINDOW);
    const navigation = inject(NAVIGATION);
    const listener = () => this.#updateCurrentUrl();

    window?.addEventListener('popstate', listener);
    window?.addEventListener('hashchange', listener);
    navigation?.addEventListener('currententrychange', listener);

    inject(DestroyRef).onDestroy(() => {
      window?.removeEventListener('popstate', listener);
      window?.removeEventListener('hashchange', listener);
      navigation?.removeEventListener('currententrychange', listener);
    });
  }

  /**
   * Warns in development mode when router-only navigation options are used.
   *
   * @param name Unsupported option name.
   * @param value Option value to inspect.
   */
  #checkUnsupportedOption(name: string, value: unknown): void {
    if ((typeof ngDevMode === 'undefined' || ngDevMode) && value) {
      // eslint-disable-next-line no-console
      console.warn(`The "${name}" option is not supported in routerless navigation.`);
    }
  }
}
