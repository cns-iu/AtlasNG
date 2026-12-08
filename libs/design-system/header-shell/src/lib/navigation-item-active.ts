import type { AnyLinkActiveOptions, AnyLinkCommand } from '@atlasng/common';
import type { HeaderShellNavigationItem } from './header-shell';

/** Matches a link only on its own page, not on its child routes. */
const PAGE_OPTIONS: AnyLinkActiveOptions = { paths: 'exact' };

/**
 * Checks whether a link points at a fragment, such as `/about#contact-us`.
 *
 * @param link Link of a navigation item.
 * @returns Whether the link has a fragment.
 */
function hasFragment(link: AnyLinkCommand): boolean {
  if (typeof link === 'string') {
    return link.includes('#');
  } else if (link && 'command' in link) {
    return !!link.fragment || hasFragment(link.command);
  }

  return !!link && 'fragment' in link && link.fragment !== null;
}

/**
 * Picks how a navigation item's link is matched against the current page.
 *
 * @param item Navigation item.
 * @returns Page matching, or `null` for a link to a fragment, which marks a spot on a page rather than a page, so
 * links that differ only by fragment, such as `/about` and `/about#contact-us`, aren't current together.
 */
export function navigationItemActiveOptions(item: HeaderShellNavigationItem): AnyLinkActiveOptions {
  return hasFragment(item.link) ? null : PAGE_OPTIONS;
}
