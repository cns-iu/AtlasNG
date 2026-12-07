import {
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  TemplateRef,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { DrawerCoordinator, watchBreakpoint } from '@atlasng/cdk';
import { IdGenerator, LinkHandler } from '@atlasng/common';
import { injectMessages } from '@atlasng/core';
import { APP_LAYOUT_MESSAGES, type AppLayoutMessages } from './config';
import { LayoutRegionFill, LayoutRegionHost, provideLayoutRegionHost } from './layout-region-host';
import { LayoutRegionSlot } from './layout-region-slot';

/** A drawer panel: its fill, its `panel` name, or its template. */
export type AppLayoutPanelKey = LayoutRegionFill | TemplateRef<unknown> | string;

/**
 * App shell, used once around the whole app. It owns the `drawer` layout region and places the projected parts:
 *
 * - The header, `ang-header-shell` or an element marked `angAppLayoutHeader`, goes on top.
 * - The drawer runs from below the header to the bottom of the page. It is docked beside the content from the `large`
 *   breakpoint (1280px) up and opens over the content below that. It only shows while the `drawer` region has fills.
 * - Other content, such as the `router-outlet`, goes in the content column beside the drawer.
 * - The footer, `ang-footer` or an element marked `angAppLayoutFooter`, goes at the bottom of the content column, so it
 *   sits beside the drawer too.
 *
 * Each `drawer` fill is a panel named by its `panel` metadata, or by its index when it has none. The drawer shows one
 * panel at a time; the others stay attached and hidden, so they keep their scroll position and focus. While docked the
 * drawer stays open and shows the first panel until another is opened.
 *
 * Sets `--ang-header-shell-height` from its `header-height` token (3.5rem by default, the header shell's height); read it
 * in Sass with `header-height()`. Change it with `ds.app-layout-overrides((header-height: ...))` when the header is
 * taller.
 *
 * The overlay drawer is registered with the {@link DrawerCoordinator}, so it closes when another registered drawer
 * opens, and it closes when the page path changes. Pass {@link drawerId} to a toggle button's `aria-controls`.
 *
 * @example
 * <ang-app-layout>
 *   <ang-header-shell />
 *   <router-outlet />
 *   <ang-footer … />
 * </ang-app-layout>
 */
@Component({
  selector: 'ang-app-layout',
  imports: [MatSidenavModule, LayoutRegionSlot],
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.scss',
  providers: [provideLayoutRegionHost('drawer')],
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-app-layout',
    '[class.ang-app-layout--docked]': 'docked()',
    '[class.ang-app-layout--has-drawer]': 'hasDrawer()',
  },
})
export class AppLayout {
  /** Text of this layout. Takes precedence over provided messages. */
  readonly messages = input<Partial<AppLayoutMessages>>({});

  /**
   * Whether the drawer is open. Set to `true` when the drawer docks and to `false` when it undocks; while docked it
   * stays open.
   */
  readonly opened = model(false);

  /** Whether the drawer is docked beside the content, from the `large` breakpoint up. */
  readonly docked = watchBreakpoint('large');

  /** Id of the drawer, for a toggle button's `aria-controls`. */
  readonly drawerId = inject(IdGenerator).getId('ang-app-layout--drawer');

  /** The `drawer` region's fills, one panel each, in registration order. */
  readonly panels = computed(() => this.#drawer.fills());

  /** Whether the `drawer` region has at least one panel. */
  readonly hasDrawer = computed(() => this.panels().length > 0);

  /** Panel the drawer shows: the last one opened while it still exists, or the first panel. */
  readonly activePanel = computed<LayoutRegionFill | undefined>(() => {
    const panels = this.panels();
    const selected = this.#selectedPanel();
    return selected && panels.includes(selected) ? selected : panels[0];
  });

  /** Whether a header should show a drawer toggle: a drawer exists and isn't docked. */
  readonly showToggle = computed(() => this.hasDrawer() && !this.docked());

  /** Whether the drawer is shown. */
  protected readonly drawerShown = computed(() => this.hasDrawer() && this.opened());

  /** Resolved messages. */
  protected readonly resolvedMessages = injectMessages(APP_LAYOUT_MESSAGES, { overrides: this.messages });

  /** Accessible name of the drawer: the shown panel's label, or the default drawer label. */
  protected readonly drawerLabel = computed(() => this.activePanel()?.label() ?? this.resolvedMessages().drawerLabel);

  /** The `drawer` region. */
  readonly #drawer = inject(LayoutRegionHost).region('drawer');
  /** Panel last opened by {@link open} or {@link toggle}. */
  readonly #selectedPanel = signal<LayoutRegionFill | undefined>(undefined);

  /**
   * Opens the drawer when it docks and closes it when it undocks. Registers the overlay drawer with the
   * {@link DrawerCoordinator} and closes it when the page path changes; query parameter, matrix parameter, and
   * fragment changes keep it open.
   */
  constructor() {
    inject(DrawerCoordinator).register(
      () => this.drawerShown() && !this.docked(),
      () => this.close(),
    );

    let previousDocked: boolean | undefined;
    effect(() => {
      const docked = this.docked();
      // Open a drawer that starts docked; afterwards follow every docked change.
      const changed = previousDocked === undefined ? docked : previousDocked !== docked;
      if (changed) {
        untracked(() => this.opened.set(docked));
      }
      previousDocked = docked;
    });

    const pageUrl = inject(LinkHandler).currentUrl({ matrixParams: false, queryParams: false, fragment: false });
    // Read the URL now so the effect only reacts to later changes.
    let previousUrl = untracked(pageUrl);
    effect(() => {
      const url = pageUrl();
      if (url !== previousUrl) {
        previousUrl = url;
        untracked(() => this.close());
      }
    });
  }

  /**
   * Opens the drawer on a panel, or switches to the panel when the drawer is open on another. Closes the drawer when
   * it already shows the panel, unless the drawer is docked: a docked drawer stays open.
   *
   * @param panel Panel to show; defaults to the shown panel. Unknown panels are ignored.
   */
  toggle(panel?: AppLayoutPanelKey): void {
    const fill = this.#findPanel(panel);
    if (!fill) {
      return;
    } else if (this.drawerShown() && fill === this.activePanel()) {
      this.close();
    } else {
      this.#selectedPanel.set(fill);
      this.opened.set(true);
    }
  }

  /**
   * Opens the drawer on a panel.
   *
   * @param panel Panel to show; defaults to the shown panel. Unknown panels are ignored.
   */
  open(panel?: AppLayoutPanelKey): void {
    const fill = this.#findPanel(panel);
    if (fill) {
      this.#selectedPanel.set(fill);
      this.opened.set(true);
    }
  }

  /** Closes the overlay drawer. A docked drawer stays open. */
  close(): void {
    if (!this.docked()) {
      this.opened.set(false);
    }
  }

  /**
   * Returns the name of a panel: its `panel` metadata, or its index.
   *
   * @param fill Panel.
   * @returns The panel's name.
   */
  panelName(fill: LayoutRegionFill): string {
    return fill.panel() ?? String(this.panels().indexOf(fill));
  }

  /**
   * Keeps {@link opened} in sync when the drawer closes itself, for example on a backdrop click or Escape.
   *
   * @param opened Whether the drawer is open.
   */
  protected onOpenedChange(opened: boolean): void {
    // The drawer also reports closing while it has no panels; keep the state for when panels return.
    if (this.hasDrawer()) {
      this.opened.set(opened);
    }
  }

  /**
   * Finds a panel.
   *
   * @param key Fill, template, or panel name; `undefined` for the shown panel.
   * @returns The panel, or `undefined` when there is no such panel.
   */
  #findPanel(key: AppLayoutPanelKey | undefined): LayoutRegionFill | undefined {
    if (key === undefined) {
      return this.activePanel();
    } else if (key instanceof LayoutRegionFill) {
      return this.panels().includes(key) ? key : undefined;
    } else if (key instanceof TemplateRef) {
      return this.#drawer.find(key);
    }
    return this.panels().find((fill) => this.panelName(fill) === key);
  }
}
