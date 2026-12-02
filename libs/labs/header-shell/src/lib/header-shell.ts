import { BreakpointObserver } from '@angular/cdk/layout';
import { booleanAttribute, Component, Directive, inject, input, model, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EventScope, provideEventScope, TrackClick } from '@atlasng/analytics';
import { AnyLink, AnyLinkCommand } from '@atlasng/common';
import { injectMessages } from '@atlasng/core';
import { HelpButton } from '@atlasng/design-system/buttons/help-button';
import { NavigationButton } from '@atlasng/design-system/buttons/navigation-button';
import { SkipLink } from '@atlasng/design-system/links/skip-link';
import { HEADER_SHELL_MESSAGES, type HeaderShellMessages } from './config';

/** Navigation item rendered in the shell navigation rail. */
export interface HeaderShellNavigationItem {
  /** Stable key used for rendering and state tracking. */
  id: string;
  /** Label shown to users in desktop and mobile navigation. */
  label: string;
  /** Optional link used when the item should route directly. */
  link?: AnyLinkCommand;
  /** Optional tooltip for navigation toggle items. */
  tooltip?: string;
  /** Optional icon for the navigation item. */
  icon?: string;
  /** Whether the link is external. */
  external?: boolean;
  /** Whether to render a divider above this item, separating it from the preceding items. */
  divider?: boolean;
}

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
export class HeaderShellAction {}

/**
 * Sticky page header shell with responsive desktop/mobile navigation and dynamic icon action overflow.
 *
 * The local navigation and apps buttons expose their open state as `aria-expanded`. Set
 * `localNavigationControls` and `appsMenuControls` to the ids of the panels they open,
 * for example the `leftMenuId` and `rightMenuId` of an `ang-navigation-container`.
 *
 * The shell starts with a skip link to the element marked with `angSkipLinkTarget`, usually the page's `<main>`.
 *
 * Localize the labels and tooltips with `provideHeaderShellMessages`, `provideLabsMessages`, or the `messages` input.
 * The skip link reads the `ang-skip-link` messages from `@atlasng/design-system/links/skip-link`.
 */
@Component({
  selector: 'ang-header-shell',
  imports: [
    AnyLink,
    HelpButton,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    NavigationButton,
    EventScope,
    TrackClick,
    MatSidenavModule,
    MatFormFieldModule,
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

  /**
   * Tooltip shown on the logo link. Takes precedence over all messages while set.
   *
   * @deprecated Use the `messages` input or `provideHeaderShellMessages`.
   */
  readonly logoTooltip = input<string>();

  /**
   * Accessible name of the logo link. Takes precedence over all messages while set.
   *
   * @deprecated Use the `messages` input or `provideHeaderShellMessages`.
   */
  readonly logoLabel = input<string>();

  /** Optional help link destination when the help button acts as a link. */
  readonly helpLink = input<AnyLinkCommand>();

  /** Navigation items rendered in the desktop rail and mobile fallback. */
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
  readonly messages = input<Partial<HeaderShellMessages>>({});

  /**
   * Accessible name of the local navigation button. Takes precedence over all messages while set.
   *
   * @deprecated Use the `messages` input or `provideHeaderShellMessages`.
   */
  readonly localNavigationLabel = input<string>();

  /**
   * Accessible name of the apps button. Takes precedence over all messages while set.
   *
   * @deprecated Use the `messages` input or `provideHeaderShellMessages`.
   */
  readonly appsMenuLabel = input<string>();

  /**
   * Id of the element the skip link goes to. Prefer marking the page's main content with
   * `angSkipLinkTarget` from `@atlasng/design-system/links/skip-link`; this id takes precedence over it.
   */
  readonly skipLinkAnchorId = input<string>();

  /**
   * Accessible name of the primary navigation landmark. Takes precedence over all messages while set.
   *
   * @deprecated Use the `messages` input or `provideHeaderShellMessages`.
   */
  readonly navigationLabel = input<string>();

  /** Emits each time the local navigation toggle button is pressed. */
  readonly localNavigationClick = output();

  /** Emits each time the apps menu toggle button is pressed. */
  readonly appsMenuClick = output();

  /** Resolved messages. The deprecated label and tooltip inputs take precedence over all messages while set. */
  protected readonly resolvedMessages = injectMessages(HEADER_SHELL_MESSAGES, {
    overrides: () => {
      const messages = this.messages();
      return {
        ...messages,
        logoLabel: this.logoLabel() ?? messages.logoLabel,
        logoTooltip: this.logoTooltip() ?? messages.logoTooltip,
        localNavigationLabel: this.localNavigationLabel() ?? messages.localNavigationLabel,
        appsMenuLabel: this.appsMenuLabel() ?? messages.appsMenuLabel,
        navigationLabel: this.navigationLabel() ?? messages.navigationLabel,
      };
    },
  });

  /** Closes the local navigation whenever the viewport enters the desktop breakpoint. */
  constructor() {
    inject(BreakpointObserver)
      .observe('(min-width: 960px)')
      .pipe(takeUntilDestroyed())
      .subscribe((state) => {
        if (state.matches && this.localNavigation()) {
          this.localNavigationExpanded.set(false);
        }
      });
  }
}
