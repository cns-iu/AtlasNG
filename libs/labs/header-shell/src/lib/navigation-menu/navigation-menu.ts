import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { AnyLink, AnyLinkActive, type AnyLinkActiveOptions, type AnyLinkCommand } from '@atlasng/common';
import { SocialMediaButton, SocialMediaButtonDefinition } from '@atlasng/design-system/buttons/social-media-button';
import { HeaderShellNavigationItem } from '../header-shell';

/** Supported social media IDs */
const SOCIAL_MEDIA_IDS = ['linkedin', 'youtube', 'github', 'bluesky', 'instagram', 'facebook', 'x'];

/**
 * Marks a link as current on its page and the page's child routes. Fragments must match, so links that differ only by
 * fragment, such as `/about` and `/about#contact-us`, aren't current together.
 */
const ACTIVE_OPTIONS: AnyLinkActiveOptions = { paths: 'subset', fragment: 'exact' };

/** Marks a link to a site's root as current only on the home page, since every page is a child route of the root. */
const ROOT_ACTIVE_OPTIONS: AnyLinkActiveOptions = { paths: 'exact', fragment: 'exact' };

/**
 * Checks whether a link points at the root of a site, such as `/` or `https://example.com`.
 *
 * @param link Link of a navigation item.
 * @returns Whether the link's path is empty.
 */
function isRootLink(link: AnyLinkCommand): boolean {
  const command = link !== null && typeof link === 'object' && 'command' in link ? link.command : link;
  if (Array.isArray(command)) {
    return command.every((segment) => segment === '' || segment === '/');
  } else if (typeof command !== 'string') {
    return false;
  }

  const path = URL.canParse(command) ? new URL(command).pathname : command.split(/[?#]/)[0];
  return path.replaceAll('/', '') === '';
}

/**
 * Menu used for navigation interactions across breakpoints, apps, and brands.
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
    SocialMediaButton,
    TrackClick,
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

  /** Accessible name of the social media link group. */
  readonly socialsLabel = input('Social media links');

  /** Emits the navigation item whose link was activated, including links to the current page. */
  readonly linkClick = output<HeaderShellNavigationItem>();

  /**
   * Picks how an item's link is matched against the current page.
   *
   * @param item Navigation item.
   * @returns Exact matching for a link to the site root, and matching that includes child routes otherwise.
   */
  protected activeOptions(item: HeaderShellNavigationItem): AnyLinkActiveOptions {
    return isRootLink(item.link) ? ROOT_ACTIVE_OPTIONS : ACTIVE_OPTIONS;
  }
}
