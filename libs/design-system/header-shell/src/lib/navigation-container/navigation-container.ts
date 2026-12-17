import { Component, effect, inject, input, model, untracked, ViewEncapsulation } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { DrawerCoordinator } from '@atlasng/cdk';
import { IdGenerator, LinkHandler } from '@atlasng/common';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { SocialMediaButtonDefinition } from '@atlasng/design-system/buttons/social-media-button';
import { HeaderShellNavigationItem } from '../header-shell';
import { NavigationMenu } from '../navigation-menu/navigation-menu';
import { NAVIGATION_CONTAINER_MESSAGES, type NavigationContainerMessages } from './config';

/**
 * Drawer container component containing the navigation menus.
 * Each drawer is a labelled `navigation` landmark; pass `leftMenuId` and `rightMenuId` to the
 * header buttons' `aria-controls`.
 *
 * Fills the visible window below a 3.5rem header shell. Put the header shell and this container in a
 * full-height flex column, such as `height: 100dvh`, to fill the space left below a header of any height.
 *
 * Sets `--ang-header-shell-height` to the height of the header shell above it, so page content can
 * keep sticky elements clear of the header.
 *
 * Localize the drawer labels with `provideNavigationContainerMessages`, `provideDesignSystemMessages`, or the `messages` input.
 * The menus read the `ang-navigation-menu` messages.
 */
@Component({
  selector: 'ang-navigation-container',
  imports: [MatSidenavModule, NavigationMenu],
  templateUrl: './navigation-container.html',
  styleUrl: './navigation-container.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-navigation-container' },
})
export class NavigationContainer {
  /** Navigation items for the left menu. */
  readonly leftNavigationItems = input<HeaderShellNavigationItem[]>();
  /** Navigation items for the right menu. */
  readonly rightNavigationItems = input<HeaderShellNavigationItem[]>();
  /** Email for the contact button. */
  readonly email = input<string>();
  /** List of supported social media IDs. */
  readonly socials = input<(string | SocialMediaButtonDefinition)[]>([]);

  /** Text of this navigation container. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<NavigationContainerMessages>>({});

  /** Ids of the left and right navigation drawers. */
  readonly #ids = inject(IdGenerator).getIds('ang-navigation-container', ['left-menu', 'right-menu']);

  /** Id of the left navigation drawer. */
  readonly leftMenuId = this.#ids.leftMenu;
  /** Id of the right navigation drawer. */
  readonly rightMenuId = this.#ids.rightMenu;

  /** Opened state of the left navigation menu. */
  readonly leftMenuOpen = model(false);
  /** Opened state of the right navigation menu. */
  readonly rightMenuOpen = model(false);

  /** Resolved messages. */
  protected readonly resolvedMessages = injectMessages(NAVIGATION_CONTAINER_MESSAGES, {
    overrides: this.messages,
  });

  /**
   * Closes both drawers whenever the page path changes, including browser back and forward.
   * Query parameter, matrix parameter, and fragment changes keep the drawers open.
   * Also registers the menus with the {@link DrawerCoordinator}.
   */
  constructor() {
    inject(DrawerCoordinator).register(
      () => this.leftMenuOpen() || this.rightMenuOpen(),
      () => {
        this.leftMenuOpen.set(false);
        this.rightMenuOpen.set(false);
      },
    );

    const pageUrl = inject(LinkHandler).currentUrl({ matrixParams: false, queryParams: false, fragment: false });
    // Read the URL now so the effect only reacts to later changes, even when its first run happens after one,
    // and an initially open drawer bound by the parent stays open.
    let previousUrl = untracked(pageUrl);
    effect(() => {
      const url = pageUrl();
      if (url === previousUrl) {
        return;
      }

      previousUrl = url;
      untracked(() => {
        this.leftMenuOpen.set(false);
        this.rightMenuOpen.set(false);
      });
    });
  }

  /**
   * Toggles the right navigation menu and ensures the left menu is closed.
   */
  toggleAppsMenu() {
    this.rightMenuOpen.set(!this.rightMenuOpen());
    this.leftMenuOpen.set(false);
  }

  /**
   * Toggles the left navigation menu and ensures the right menu is closed.
   */
  toggleLocalNavigation() {
    this.leftMenuOpen.set(!this.leftMenuOpen());
    this.rightMenuOpen.set(false);
  }
}
