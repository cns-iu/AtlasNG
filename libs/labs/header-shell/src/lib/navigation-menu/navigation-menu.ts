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
 * Matches a link only on its own page. Fragments must match, so links that differ only by fragment, such as `/about`
 * and `/about#contact-us`, aren't current together.
 */
const PAGE_OPTIONS: AnyLinkActiveOptions = { paths: 'exact', fragment: 'exact' };

/**
 * Also matches a link on its page's child routes, so the link marks the current section. For example, `/kg-explorer`
 * matches on `/kg-explorer/gene/1`, a page with no link of its own.
 */
const SECTION_OPTIONS: AnyLinkActiveOptions = { paths: 'subset', fragment: 'exact' };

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

  /** Matching that decides whether a link gets `aria-current="page"` rather than `aria-current="true"`. */
  protected readonly pageOptions = PAGE_OPTIONS;

  /**
   * Picks how an item's link is matched against the current page to show the active indicator.
   *
   * @param item Navigation item.
   * @returns Page matching for a link to the site root, since every page is a child route of the root, and section
   * matching otherwise.
   */
  protected activeOptions(item: HeaderShellNavigationItem): AnyLinkActiveOptions {
    return isRootLink(item.link) ? PAGE_OPTIONS : SECTION_OPTIONS;
  }
}
