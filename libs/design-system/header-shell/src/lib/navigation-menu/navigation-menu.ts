import { Component, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { VisuallyHidden } from '@atlasng/cdk/a11y';
import { AnyLink, AnyLinkActive, type AnyLinkActiveOptions, IdGenerator } from '@atlasng/common';
import { injectMessages } from '@atlasng/core';
import { SocialMediaButton, SocialMediaButtonDefinition } from '@atlasng/design-system/buttons/social-media-button';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import { HeaderShellNavigationItem } from '../header-shell';
import { navigationItemActiveOptions } from '../navigation-item-active';
import { NAVIGATION_MENU_MESSAGES, type NavigationMenuMessages } from './config';

/** Supported social media IDs */
const SOCIAL_MEDIA_IDS = ['linkedin', 'youtube', 'github', 'bluesky', 'instagram', 'facebook', 'x'];

/**
 * Menu used for navigation interactions across breakpoints, apps, and brands.
 *
 * Localize the social links label, the email button, and the new-tab hint with `provideNavigationMenuMessages`, `provideDesignSystemMessages`,
 * or the `messages` input.
 */
@Component({
  selector: 'ang-navigation-menu',
  imports: [
    MatDividerModule,
    MatIconModule,
    MatSidenavModule,
    MatButtonModule,
    MatExpansionModule,
    AnyLink,
    AnyLinkActive,
    ScrollArea,
    SocialMediaButton,
    TrackClick,
    VisuallyHidden,
  ],
  templateUrl: './navigation-menu.html',
  styleUrl: './navigation-menu.scss',
  providers: [provideEventScope('navigation-menu')],
})
export class NavigationMenu {
  /** Navigation items rendered in the desktop rail and mobile fallback. */
  readonly navigationItems = input<HeaderShellNavigationItem[]>();

  /** Optional email used for the contact button in the menu. */
  readonly email = input<string>();

  /** List of supported social media IDs. */
  readonly socials = input<(string | SocialMediaButtonDefinition)[]>(SOCIAL_MEDIA_IDS);

  /** Text of this navigation menu. Takes precedence over provided messages. */
  readonly messages = input<Partial<NavigationMenuMessages>>({});

  /**
   * Hidden description of external links, which open in a new tab. Takes precedence over the `newTabHint` message.
   *
   * @deprecated Use the `newTabHint` message instead, through the `messages` input or a messages provider.
   */
  readonly newTabHint = input<string>();

  /** Emits the navigation item whose link was activated, including links to the current page. */
  readonly linkClick = output<HeaderShellNavigationItem>();

  /** Id of the element holding {@link newTabHint}, referenced by external links' `aria-describedby`. */
  protected readonly newTabHintId = inject(IdGenerator).getId('ang-navigation-menu--new-tab-hint');

  /** Resolved messages, with the deprecated `newTabHint` input taking precedence over the `newTabHint` message. */
  protected readonly resolvedMessages = injectMessages(NAVIGATION_MENU_MESSAGES, {
    overrides: () => ({ ...this.messages(), newTabHint: this.newTabHint() ?? this.messages().newTabHint }),
  });

  /**
   * Picks how an item's link is matched against the current page.
   *
   * @param item Navigation item.
   * @returns Page matching, or `null` for a link to a fragment, which marks a spot on a page rather than a page, so
   * links that differ only by fragment, such as `/about` and `/about#contact-us`, aren't current together.
   */
  protected activeOptions(item: HeaderShellNavigationItem): AnyLinkActiveOptions {
    return navigationItemActiveOptions(item);
  }
}
