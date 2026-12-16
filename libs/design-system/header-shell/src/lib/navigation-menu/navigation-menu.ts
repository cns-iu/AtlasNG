import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { NewTabHint } from '@atlasng/cdk/a11y';
import { AnyLink, AnyLinkActive, type AnyLinkActiveOptions } from '@atlasng/common';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import {
  DEFAULT_SOCIAL_MEDIA_IDS,
  SocialMediaButton,
  SocialMediaButtonDefinition,
} from '@atlasng/design-system/buttons/social-media-button';
import { AngIconDirective } from '@atlasng/design-system/icons';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import { HeaderShellNavigationItem } from '../header-shell';
import { navigationItemActiveOptions } from '../navigation-item-active';
import { NAVIGATION_MENU_MESSAGES, type NavigationMenuMessages } from './config';

/**
 * Menu used for navigation interactions across breakpoints, apps, and brands.
 *
 * Localize the social links label and the email button with `provideNavigationMenuMessages`,
 * `provideDesignSystemMessages`, or the `messages` input, and the new-tab hint with `provideNewTabHintMessages` from
 * `@atlasng/cdk/a11y`.
 */
@Component({
  selector: 'ang-navigation-menu',
  imports: [
    AngIconDirective,
    MatDividerModule,
    MatIconModule,
    MatButtonModule,
    AnyLink,
    AnyLinkActive,
    ScrollArea,
    SocialMediaButton,
    TrackClick,
    NewTabHint,
  ],
  templateUrl: './navigation-menu.html',
  styleUrl: './navigation-menu.scss',
  providers: [provideEventScope('navigation-menu')],
})
export class NavigationMenu {
  /** Navigation items, listed as links in the menu. */
  readonly navigationItems = input<HeaderShellNavigationItem[]>();

  /** Optional email used for the contact button in the menu. */
  readonly email = input<string>();

  /** List of supported social media IDs. */
  readonly socials = input<(string | SocialMediaButtonDefinition)[]>([...DEFAULT_SOCIAL_MEDIA_IDS]);

  /** Text of this navigation menu. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<NavigationMenuMessages>>({});

  /**
   * Hidden description of external links, which open in a new tab. Takes precedence over the `newTabHint` message.
   *
   * @deprecated Localize the hint with `provideNewTabHintMessages` or `provideCdkMessages` from `@atlasng/cdk`.
   */
  readonly newTabHint = input<string>();

  /** Emits the navigation item whose link was activated, including links to the current page. */
  readonly linkClick = output<HeaderShellNavigationItem>();

  /** Resolved messages, with the deprecated `newTabHint` input taking precedence over the `newTabHint` message. */
  protected readonly resolvedMessages = injectMessages(NAVIGATION_MENU_MESSAGES, {
    overrides: [this.messages, this],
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
