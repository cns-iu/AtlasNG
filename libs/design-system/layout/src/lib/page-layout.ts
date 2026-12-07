import { Component, computed, effect, inject, input, untracked, ViewEncapsulation } from '@angular/core';
import { watchBreakpoint } from '@atlasng/cdk';
import { injectMessages } from '@atlasng/core';
import { SkipLinkTarget } from '@atlasng/design-system/links/skip-link';
import { PAGE_LAYOUT_MESSAGES, type PageLayoutMessages } from './config';
import { LayoutRegionHost, provideLayoutRegionHost } from './layout-region-host';
import { LayoutRegionSlot } from './layout-region-slot';

/** Width of a page layout's side panel column, or `none` to stack the side panel after the intro at every width. */
export type PageLayoutSidePanel = 'none' | 'default' | 'wide';

/**
 * Layout of one page. It owns the `header`, `intro`, `side-panel`, and `end` layout regions; all other projected
 * content goes in the main content column.
 *
 * Renders the `<main>` landmark, marked as the skip link target, and the side panel's `<aside>` landmark. From the
 * `medium` breakpoint (960px) up the side panel is a sticky column beside the intro, content, and end, kept clear of
 * the header with `--ang-header-shell-height`. Below that, and at every width with `sidePanel="none"`, its fills move to the content's
 * `<ng-container angLayoutRegionOutlet="side-panel" />` and keep their state; without an outlet the side panel stacks
 * after the intro. Regions without fills are hidden.
 *
 * Max width, padding, gaps, and side panel widths come from the `page-layout` tokens; change them with
 * `ds.page-layout-overrides(...)`. Localize the side panel's label with `providePageLayoutMessages`,
 * `provideDesignSystemMessages`, or the `messages` input.
 *
 * @example
 * <ang-page-layout sidePanel="wide">
 *   <ang-breadcrumbs *angLayoutRegion="'header'" />
 *   <ang-table-of-contents *angLayoutRegion="'side-panel'" />
 *   <ang-kg-explorer-metadata-view [schema]="schema()" />
 * </ang-page-layout>
 */
@Component({
  selector: 'ang-page-layout',
  imports: [LayoutRegionSlot, SkipLinkTarget],
  templateUrl: './page-layout.html',
  styleUrl: './page-layout.scss',
  providers: [provideLayoutRegionHost('header', 'intro', 'side-panel', 'end')],
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-page-layout',
    '[class.ang-page-layout--with-side-panel]': 'hasSidePanelColumn()',
    '[class.ang-page-layout--wide-side-panel]': "sidePanel() === 'wide'",
  },
})
export class PageLayout {
  /** Width of the side panel column. `none` stacks the side panel after the intro at every width. */
  readonly sidePanel = input<PageLayoutSidePanel>('default');

  /** Text of this layout. Takes precedence over provided messages. */
  readonly messages = input<Partial<PageLayoutMessages>>({});

  /** Layout region host of this page. */
  readonly #host = inject(LayoutRegionHost);
  /** Whether the viewport is at least the `medium` breakpoint wide. */
  readonly #wide = watchBreakpoint('medium');

  /** Resolved messages. */
  protected readonly resolvedMessages = injectMessages(PAGE_LAYOUT_MESSAGES, { overrides: this.messages });

  /** The `header` region. */
  protected readonly headerRegion = this.#host.region('header');
  /** The `intro` region. */
  protected readonly introRegion = this.#host.region('intro');
  /** The `side-panel` region. */
  protected readonly sidePanelRegion = this.#host.region('side-panel');
  /** The `end` region. */
  protected readonly endRegion = this.#host.region('end');

  /** Whether the side panel is a column beside the content rather than stacked or moved into the content. */
  protected readonly hasSidePanelColumn = computed(
    () => this.sidePanel() !== 'none' && this.#wide() && this.sidePanelRegion.hostFills().length > 0,
  );

  /** Moves the side panel to the content's outlet below the `medium` breakpoint, or always without a column. */
  constructor() {
    effect(() => {
      const useOutlet = this.sidePanel() === 'none' || !this.#wide();
      untracked(() => this.sidePanelRegion.useOutlet.set(useOutlet));
    });
  }
}
