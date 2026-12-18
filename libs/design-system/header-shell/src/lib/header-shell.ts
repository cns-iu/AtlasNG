import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EventScope, provideEventScope, TrackClick } from '@atlasng/analytics';
import { StyleLoader, watchBreakpoint } from '@atlasng/cdk';
import { AnyLink, AnyLinkActive, type AnyLinkActiveOptions, AnyLinkCommand } from '@atlasng/common';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { HelpButton } from '@atlasng/design-system/buttons/help-button';
import { type AnyIcon } from '@atlasng/design-system/icons';
import { NavigationButton } from '@atlasng/design-system/buttons/navigation-button';
import { SkipLink } from '@atlasng/design-system/links/skip-link';
import { HEADER_SHELL_MESSAGES, type HeaderShellMessages } from './config';
import { navigationItemActiveOptions } from './navigation-item-active';

/** Navigation item rendered in the header's desktop navigation and the navigation menu. */
export interface HeaderShellNavigationItem {
  /** Stable key used for rendering and state tracking. */
  id: string;
  /** Label shown to users in desktop and mobile navigation. */
  label: string;
  /** Optional link used when the item should route directly. */
  link?: AnyLinkCommand;
  /** Optional tooltip for navigation toggle items. */
  tooltip?: string;
  /** Optional icon for the navigation item. A string is an SVG icon name; pass `{ fontIcon }` for a font icon. */
  icon?: AnyIcon;
  /** Whether the link is external. */
  external?: boolean;
  /** Whether to render a divider above this item, separating it from the preceding items. */
  divider?: boolean;
}

/**
 * Style-only component that adds the global header action focus rules once per application, so they reach content
 * projected into {@link HeaderShell}. Loaded by {@link HeaderShellAction} through the {@link StyleLoader}.
 */
@Component({
  selector: 'ang-header-shell-action-styles',
  template: '',
  styleUrl: './header-shell-action.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class HeaderShellActionStyles {}

/**
 * Marks a projected element, typically a `matIconButton` or a component wrapping one, as an app-wide
 * header action. Actions render before the help and apps buttons, and the action or its focused
 * descendant gets the header's focus outline.
 * Reserve this slot for two or three app-wide actions such as a theme menu;
 * page-specific actions belong in the page itself.
 */
@Directive({
  selector: '[angHeaderShellAction]',
  host: { class: 'ang-header-shell--action' },
})
export class HeaderShellAction {
  /** Loads the header action styles. */
  constructor() {
    inject(StyleLoader).load(HeaderShellActionStyles);
  }
}

/**
 * Sticky page header with desktop navigation links from the `medium` breakpoint up, app-wide actions, and help and
 * apps buttons.
 *
 * The local navigation and apps buttons expose their open state as `aria-expanded`. Set
 * `localNavigationControls` and `appsMenuControls` to the ids of the panels they open,
 * for example the `leftMenuId` and `rightMenuId` of an `ang-navigation-container`.
 *
 * The shell starts with a skip link to the element marked with `angSkipLinkTarget`, usually the page's `<main>`.
 *
 * Localize the labels and tooltips with `provideHeaderShellMessages`, `provideDesignSystemMessages`, or the `messages` input.
 * The skip link reads the `ang-skip-link` messages from `@atlasng/design-system/links/skip-link`.
 */
@Component({
  selector: 'ang-header-shell',
  imports: [
    AnyLink,
    AnyLinkActive,
    HelpButton,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    NavigationButton,
    EventScope,
    TrackClick,
    MatDividerModule,
    SkipLink,
  ],
  templateUrl: './header-shell.html',
  styleUrl: './header-shell.scss',
  providers: [provideEventScope('header-shell')],
})
export class HeaderShell {
  /** Homepage destination used by the logo button. */
  readonly logoLink = input<AnyLinkCommand>('/');

  /** Image source URL used for the logo. */
  readonly logoSrc = input<string>();

  /** Optional help link destination when the help button acts as a link. */
  readonly helpLink = input<AnyLinkCommand>();

  /** Navigation items, shown as links from the `medium` breakpoint up. */
  readonly navigationItems = input<HeaderShellNavigationItem[]>([]);

  /** Icon used by the local-left navigation toggle trigger. */
  readonly localNavigationIcon = input<'menu' | 'tune'>('menu');

  /** Whether the page has local navigation enabled. */
  readonly localNavigation = input(false, { transform: booleanAttribute });

  /** Current local navigation open/closed state. */
  readonly localNavigationExpanded = model(false);

  /** Whether the apps menu is open. */
  readonly appsMenuExpanded = input(false, { transform: booleanAttribute });

  /** Id of the panel opened by the local navigation button, referenced by its `aria-controls`. */
  readonly localNavigationControls = input<string>();

  /** Id of the panel opened by the apps button, referenced by its `aria-controls`. */
  readonly appsMenuControls = input<string>();

  /** Text of this header shell. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<HeaderShellMessages>>({});

  /**
   * Id of the element the skip link goes to. Prefer marking the page's main content with
   * `angSkipLinkTarget` from `@atlasng/design-system/links/skip-link`; this id takes precedence over it.
   */
  readonly skipLinkAnchorId = input<string>();

  /** Emits each time the local navigation toggle button is pressed. */
  readonly localNavigationClick = output();

  /** Emits each time the apps menu toggle button is pressed. */
  readonly appsMenuClick = output();

  /** Resolved messages. */
  protected readonly resolvedMessages = injectMessages(HEADER_SHELL_MESSAGES, {
    overrides: this.messages,
  });

  /** Whether the viewport is at or above the `medium` breakpoint, where the desktop navigation shows. */
  readonly #desktop = watchBreakpoint('medium');

  /** Closes the local navigation whenever the viewport enters the desktop breakpoint. */
  constructor() {
    effect(() => {
      if (this.#desktop() && untracked(this.localNavigation)) {
        this.localNavigationExpanded.set(false);
      }
    });
  }

  /**
   * Picks how a navigation item's link is matched against the current page.
   *
   * @param item Navigation item.
   * @returns Page matching, or `null` for a link to a fragment.
   */
  protected activeOptions(item: HeaderShellNavigationItem): AnyLinkActiveOptions {
    return navigationItemActiveOptions(item);
  }
}
