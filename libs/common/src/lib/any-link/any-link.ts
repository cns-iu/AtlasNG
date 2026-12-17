import {
  booleanAttribute,
  computed,
  Directive,
  effect,
  ElementRef,
  HostAttributeToken,
  inject,
  InjectionToken,
  Injector,
  input,
  type Signal,
} from '@angular/core';
import type { ActivatedRoute, NavigationBehaviorOptions, Params, QueryParamsHandling, UrlTree } from '@angular/router';
import { CommonErrorCode } from '@atlasng/common/errors';
import { AngError, CUSTOM_ELEMENT_REGISTRY, omitUndefined } from '@atlasng/core';
import { LinkAttributes, LinkCommand, LinkHandler, PreparedLink } from '../link-handler/handler';
import { isAnchorLikeElement } from '../link-handler/utils/anchor-element';
import { isUrlTree } from '../link-handler/utils/url';
import { commandAttribute } from './any-link-command';

/**
 * Coerces a boolean attribute value, keeping `undefined` so an unbound input does not override the command.
 *
 * @param value Attribute or bound value.
 * @returns The coerced boolean, or `undefined` when the value is `undefined`.
 */
function optionalBooleanAttribute(value: unknown): boolean | undefined {
  return value === undefined ? undefined : booleanAttribute(value);
}

/**
 * Resolved link state of an {@link AnyLink}, which other directives on the same element can read through
 * {@link ANY_LINK} without depending on the directive class.
 */
export interface AnyLinkRef {
  /** Prepared link model, or `undefined` when no command is set. */
  readonly preparedLink: Signal<PreparedLink | undefined>;
  /** Resolved `href` host attribute value. */
  readonly hrefAttribute: Signal<string | null | undefined>;
  /** Resolved `target` host attribute value. */
  readonly targetAttribute: Signal<string | null | undefined>;
  /** Resolved `rel` host attribute value. */
  readonly relAttribute: Signal<string | null | undefined>;
  /** Resolved `download` host attribute value. */
  readonly downloadAttribute: Signal<string | null | undefined>;
}

/**
 * Provides the {@link AnyLink} on an element as an {@link AnyLinkRef}. Inject it with `{ self: true, optional: true }`
 * to read the link's resolved attributes from another directive on the same element.
 */
export const ANY_LINK = new InjectionToken<AnyLinkRef>('ANY_LINK');

/**
 * Generic navigation directive that works with both internal Angular routes and external URLs.
 */
@Directive({
  selector: '[angAnyLink]',
  providers: [{ provide: ANY_LINK, useExisting: AnyLink }],
  host: {
    '[attr.href]': 'hrefAttribute()',
    '[attr.target]': 'targetAttribute()',
    '[attr.rel]': 'relAttribute()',
    '[attr.download]': 'downloadAttribute()',
    '[attr.tabindex]': 'tabIndexAttribute()',
    '[attr.role]': 'roleAttribute()',
    '(click)': 'onClick($event)',
    '(keydown.enter)': 'onEnterKey($event)',
  },
  exportAs: 'angAnyLink',
})
export class AnyLink implements AnyLinkRef {
  /** Primary link command input. */
  readonly command = input(undefined, { alias: 'angAnyLink', transform: commandAttribute });

  /** Optional browsing context target, e.g. `_blank`. */
  readonly target = input<string>();

  /** Optional `rel` attribute value forwarded to the rendered link. */
  readonly rel = input<string>();

  /** Optional `download` attribute value forwarded to the rendered link. */
  readonly download = input<string>();

  /** Router query params used when the command resolves to an Angular route. */
  readonly queryParams = input<Params | null>();

  /** Strategy for merging provided query params with the current URL query params. */
  readonly queryParamsHandling = input<QueryParamsHandling | null>();

  /** URL fragment to apply during navigation. */
  readonly fragment = input<string>();

  /** Preserves the current fragment when true. Overrides the command's own `preserveFragment` when set. */
  readonly preserveFragment = input(undefined, { transform: optionalBooleanAttribute });

  /** Navigates without pushing a new browser history entry when true. */
  readonly skipLocationChange = input(false, { transform: booleanAttribute });

  /** Route used as a base for relative navigation commands. */
  readonly relativeTo = input<ActivatedRoute | null>();

  /** Optional browser-visible URL override for router navigation. */
  readonly browserUrl = input<UrlTree | string>();

  /** Replaces the current history entry instead of pushing a new one when true. */
  readonly replaceUrl = input(false, { transform: booleanAttribute });

  /** Optional history state object passed to the router. */
  readonly state = input<Record<string, unknown>>();

  /** Optional router navigation extras info payload. */
  readonly info = input<unknown>();

  /**
   * Router scroll behavior for this navigation when scroll restoration is enabled. `'manual'` skips the router's
   * scrolling, `'after-transition'` scrolls after `NavigationEnd`. Ignored by the routerless handler, whose
   * navigations load a new document.
   */
  readonly scroll = input<NavigationBehaviorOptions['scroll']>();

  /** Prepared link model derived from command inputs and current directive state. */
  readonly preparedLink = computed(() => {
    const command = this.command();
    if (!command) {
      return undefined;
    }

    return this.#handler.prepareLink(
      this.#getCommandWithDefaults(command),
      this.#element,
      {
        target: this.target(),
        rel: this.rel(),
        download: this.download(),
      },
      this.#injector,
    );
  });

  /** Injector used to resolve optional dependencies while preparing navigation commands. */
  readonly #injector = inject(Injector);

  /** Host DOM element the directive is attached to. */
  readonly #element = inject(ElementRef).nativeElement as Element;

  /** Link orchestration service responsible for preparing and executing navigation. */
  readonly #handler = inject<LinkHandler<PreparedLink>>(LinkHandler);

  /** Initial static `href` attribute from the host element, if present. */
  readonly #initialHref = inject(new HostAttributeToken('href'), { optional: true });

  /** Initial static `tabindex` attribute from the host element, if present. */
  readonly #initialTabIndex = inject(new HostAttributeToken('tabindex'), { optional: true });

  /** Initial static `role` attribute from the host element, if present. */
  readonly #initialRole = inject(new HostAttributeToken('role'), { optional: true });

  /** Whether the host is a native `<button>`, which already exposes its own role and keyboard activation. */
  readonly #isButtonElement = this.#element.tagName === 'BUTTON';

  /** Whether the host behaves as an anchor-like element for native link semantics. */
  readonly #isAnchorLikeElement = isAnchorLikeElement(this.#element, inject(CUSTOM_ELEMENT_REGISTRY));

  /** Resolved `href` host attribute value: the prepared link's URL on anchor-like hosts, otherwise the initial `href`. */
  readonly hrefAttribute = computed(() => {
    if (!this.#isAnchorLikeElement) {
      return this.#initialHref;
    }

    return this.preparedLink()?.href;
  });

  /** Resolved `target` host attribute value: the prepared link's attribute, falling back to the `target` input. */
  readonly targetAttribute = computed(() => this.#getAttributeValue('target'));

  /** Resolved `rel` host attribute value: the prepared link's attribute, falling back to the `rel` input. */
  readonly relAttribute = computed(() => this.#getAttributeValue('rel'));

  /** Resolved `download` host attribute value: the prepared link's attribute, falling back to the `download` input. */
  readonly downloadAttribute = computed(() => this.#getAttributeValue('download'));

  /** Resolved `tabindex` host attribute value for keyboard accessibility on non-anchor hosts. */
  protected readonly tabIndexAttribute = computed(() => {
    if (this.#initialTabIndex !== null || this.#isAnchorLikeElement) {
      return this.#initialTabIndex;
    }

    return this.preparedLink() ? '0' : null;
  });

  /** Resolved `role` host attribute value, announcing non-anchor hosts without their own role as links. */
  protected readonly roleAttribute = computed(() => {
    if (this.#initialRole !== null || this.#isAnchorLikeElement || this.#isButtonElement) {
      return this.#initialRole;
    }

    return this.preparedLink() ? 'link' : null;
  });

  /**
   * Initializes the directive and asserts against invalid input combinations in development mode.
   */
  constructor() {
    if (typeof ngDevMode === 'undefined' || ngDevMode) {
      effect(() => {
        if (
          isUrlTree(this.command()?.command) &&
          (this.queryParams() ||
            this.queryParamsHandling() ||
            this.fragment() !== undefined ||
            this.preserveFragment() ||
            this.relativeTo())
        ) {
          throw new AngError(
            CommonErrorCode.UrlTreeWithNavigationOptions,
            'Cannot configure queryParams or fragment when using a UrlTree as the angAnyLink input value.',
          );
        }
      });
    }
  }

  /**
   * Delegates click handling to `LinkHandler` when a command is configured.
   *
   * @param event Event emitted by the host click or keyboard interaction.
   * @returns `true` to keep default browser behavior, or `false` to suppress it.
   */
  protected onClick(event: Event): boolean {
    const link = this.preparedLink();
    if (!link) {
      return true;
    }

    const result = this.#handler.navigateTo(link, event, {
      skipLocationChange: this.skipLocationChange(),
      replaceUrl: this.replaceUrl(),
      info: this.info(),
      ...omitUndefined({ browserUrl: this.browserUrl(), state: this.state(), scroll: this.scroll() }),
    });

    return result ?? !this.#isAnchorLikeElement;
  }

  /**
   * Activates non-anchor, non-button hosts with the Enter key, matching native link behavior.
   *
   * Anchor-like hosts and buttons already turn Enter into a click, and key presses from descendants
   * such as nested form controls are ignored.
   *
   * @param event Keyboard event emitted by the host.
   * @returns `true` to keep default browser behavior, or `false` to suppress it.
   */
  protected onEnterKey(event: Event): boolean {
    if (this.#isAnchorLikeElement || this.#isButtonElement || event.target !== this.#element) {
      return true;
    }

    return this.onClick(event);
  }

  /**
   * Resolves an attribute value from prepared link metadata, falling back to direct input values.
   *
   * @param name Link attribute name to resolve.
   * @returns Resolved attribute value, `null`, or `undefined` when not provided.
   */
  #getAttributeValue(name: keyof LinkAttributes): string | null | undefined {
    const value = this.preparedLink()?.attributes?.[name];
    return value !== undefined ? value : this[name]();
  }

  /**
   * Merges defined directive-level router inputs onto a command.
   *
   * @param command Link command from the primary input.
   * @returns Command with configured router defaults applied.
   */
  #getCommandWithDefaults(command: LinkCommand): LinkCommand {
    const result = { ...command };

    const queryParams = this.queryParams();
    if (queryParams !== undefined) {
      result.queryParams = queryParams;
    }

    const queryParamsHandling = this.queryParamsHandling();
    if (queryParamsHandling !== undefined) {
      result.queryParamsHandling = queryParamsHandling;
    }

    const fragment = this.fragment();
    if (fragment !== undefined) {
      result.fragment = fragment;
    }

    const preserveFragment = this.preserveFragment();
    if (preserveFragment !== undefined) {
      result.preserveFragment = preserveFragment;
    }

    const relativeTo = this.relativeTo();
    if (relativeTo !== undefined) {
      result.relativeTo = relativeTo;
    }

    return result;
  }
}
