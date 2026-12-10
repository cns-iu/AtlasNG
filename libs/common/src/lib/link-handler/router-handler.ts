import { Location } from '@angular/common';
import { DestroyRef, ErrorHandler, inject, Injector, Service, Signal, signal } from '@angular/core';
import {
  ActivatedRoute,
  isActive,
  IsActiveMatchOptions,
  NavigationBehaviorOptions,
  Router,
  UrlTree,
} from '@angular/router';
import { CUSTOM_ELEMENT_REGISTRY } from '@atlasng/core';
import { LinkAttributes, LinkCommand, LinkHandler, UrlChangeMatchOptions } from './handler';
import { RouterlessLinkHandler, RouterlessPreparedLink } from './routerless-handler';
import { isAnchorLikeElement } from './utils/anchor-element';
import { opensNewBrowsingContext } from './utils/browsing-context';
import { isUrlTree, tryParseAbsoluteUrl, urlChangeSignal } from './utils/url';

/**
 * Link metadata prepared by the Angular Router-aware handler.
 */
export interface RouterPreparedLink extends RouterlessPreparedLink {
  /**
   * Parsed router URL used for Angular Router navigation.
   *
   * Omitted when the command resolves to an absolute external URL.
   */
  urlTree?: UrlTree;
}

/**
 * Link handler that supports Angular Router commands while delegating absolute URLs to the routerless handler.
 */
@Service()
export class RouterLinkHandler implements LinkHandler<RouterPreparedLink> {
  /**
   * Optional registry for resolving custom elements that behave like anchors.
   */
  readonly #customElementRegistry = inject(CUSTOM_ELEMENT_REGISTRY);

  /**
   * Angular Router instance used to build and execute route-based navigation.
   */
  readonly #router = inject(Router);

  /**
   * Angular location service used to prepare browser-visible URLs.
   */
  readonly #location = inject(Location);

  /**
   * Angular error handler for reporting navigation failures.
   */
  readonly #errorHandler = inject(ErrorHandler);

  /**
   * Injector used to create the routerless fallback on first use.
   */
  readonly #injector = inject(Injector);

  /**
   * Current browser-visible URL, refreshed whenever Angular's `Location` reports a URL change.
   */
  readonly #currentUrl = signal(this.#currentExternalUrl());

  /**
   * Starts tracking URL changes reported by Angular's `Location`.
   */
  constructor() {
    // `Location` reports external URLs for `go`/`replaceState` but internal paths for popstate,
    // so re-read the URL to store a consistent format.
    const unregister = this.#location.onUrlChange(() => this.#currentUrl.set(this.#currentExternalUrl()));
    inject(DestroyRef).onDestroy(unregister);
  }

  /**
   * Routerless fallback used for absolute URLs and new browsing contexts. Created lazily so router apps that never
   * need it do not register its URL listeners.
   *
   * @returns The routerless link handler.
   */
  get #routerlessHandler(): RouterlessLinkHandler {
    return this.#injector.get(RouterlessLinkHandler);
  }

  /**
   * Prepares a link payload that supports both absolute URLs and Angular Router commands.
   *
   * @param command Navigation command and URL creation options.
   * @param element Host element associated with the link.
   * @param attributes Optional link attributes from directive inputs.
   * @param injector Optional injector used to resolve router state for relative commands.
   * @returns Prepared link metadata used by {@link navigateTo}.
   */
  prepareLink(
    command: LinkCommand,
    element?: Element,
    attributes?: LinkAttributes,
    injector?: Injector,
  ): RouterPreparedLink {
    if (tryParseAbsoluteUrl(command.command)) {
      return this.#routerlessHandler.prepareLink(command, element, attributes, injector);
    }

    const urlTree = this.#selectUrlTree(command, injector);
    const url = this.#router.serializeUrl(urlTree);
    return {
      href: this.#location.prepareExternalUrl(url),
      attributes,
      isAnchorLikeElement: isAnchorLikeElement(element, this.#customElementRegistry),
      urlTree,
    };
  }

  /**
   * Navigates to a prepared link using Angular Router when a `UrlTree` is available.
   *
   * Preserves native browser behavior for modified clicks, non-`_self` targets, and downloads on anchor-like hosts.
   * Absolute URLs, and non-anchor hosts that ask for a new browsing context, are delegated to the routerless handler.
   *
   * @param link Prepared link metadata from {@link prepareLink}.
   * @param event Triggering DOM event.
   * @param options Angular Router navigation behavior options.
   * @returns `true` when native navigation should continue, otherwise `false` or `void`.
   */
  navigateTo(link: RouterPreparedLink, event: Event, options: NavigationBehaviorOptions): boolean | void {
    const { attributes, urlTree } = link;
    const target = attributes?.target;
    if (!urlTree || (!link.isAnchorLikeElement && opensNewBrowsingContext(event, target))) {
      return this.#routerlessHandler.navigateTo(link, event, options);
    }

    if (
      link.isAnchorLikeElement &&
      event instanceof MouseEvent &&
      (event.altKey || opensNewBrowsingContext(event, target) || typeof attributes?.download === 'string')
    ) {
      return true;
    }

    this.#router.navigateByUrl(urlTree, options).catch((error) => {
      this.#errorHandler.handleError(error);
    });

    return !link.isAnchorLikeElement;
  }

  /**
   * Tracks the browser-visible URL reported by Angular's `Location`.
   *
   * @param matchOptions URL parts that count as a change. All parts count by default.
   * @returns A signal holding the URL, in the same format as prepared link hrefs, as of the last change that counted.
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
  isActive(link: RouterPreparedLink, matchOptions?: Partial<IsActiveMatchOptions>): Signal<boolean> {
    const { urlTree } = link;
    if (!urlTree) {
      return this.#routerlessHandler.isActive(link, matchOptions);
    }

    return isActive(urlTree, this.#router, matchOptions);
  }

  /**
   * Reads the current browser-visible URL, including query parameters, fragment, and base href.
   *
   * @returns The current external URL.
   */
  #currentExternalUrl(): string {
    return this.#location.prepareExternalUrl(this.#location.path(true));
  }

  /**
   * Selects or creates the router URL tree represented by a command.
   *
   * Relative commands resolve against `command.relativeTo` when it is set (including an explicit `null`,
   * which means the root route), otherwise against the `ActivatedRoute` visible from `injector`,
   * matching Angular's `RouterLink`.
   *
   * Command-based trees read the router's last successful navigation, so calling this from a reactive context
   * re-evaluates after each navigation. `UrlTree` commands are returned as-is and do not track navigation.
   *
   * @param command Navigation command and URL creation options.
   * @param injector Optional injector used to resolve the activated route for relative commands.
   * @returns URL tree used for Angular Router navigation.
   */
  #selectUrlTree(command: LinkCommand, injector?: Injector): UrlTree {
    let { command: commandValue, relativeTo } = command;
    if (isUrlTree(commandValue)) {
      return commandValue;
    } else if (!Array.isArray(commandValue)) {
      commandValue = [commandValue];
    }

    // Track navigation so callers in a reactive context (e.g. `AnyLink.preparedLink`) rebuild the tree when the
    // activated route, query params, or fragment change without the link's inputs changing.
    this.#router.lastSuccessfulNavigation();

    if (relativeTo === undefined) {
      relativeTo = injector?.get(ActivatedRoute, null);
    }

    return this.#router.createUrlTree(commandValue, { ...command, ...(relativeTo !== undefined && { relativeTo }) });
  }
}
