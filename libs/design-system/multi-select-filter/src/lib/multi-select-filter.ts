import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition } from '@angular/cdk/overlay';
import { DecimalPipe } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EventScope, provideEventScope, TrackClick } from '@atlasng/analytics';
import { StyleLoader, watchBreakpoint } from '@atlasng/cdk';
import { Announce } from '@atlasng/cdk/a11y';
import { IdGenerator } from '@atlasng/common';
import { injectMessages, injectUnresolvedMessages, type PartialMessages } from '@atlasng/core';
import { RichTooltip, RichTooltipTrigger } from '@atlasng/design-system/rich-tooltip';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import { SearchList, SearchListOption, SearchListSort } from '@atlasng/design-system/search-list';
import { MULTI_SELECT_FILTER_MESSAGES, type MultiSelectFilterMessages } from './config';
import { MultiSelectFilterChipList } from './multi-select-filter-chip-list/multi-select-filter-chip-list';

/** Space above the search field inside the search list, in pixels. Matches the search list's top padding. */
const SEARCH_FIELD_INSET = 16;

/**
 * Origin of the full-screen search list: the top left corner of the viewport. Switching the
 * overlay's origin when the layout changes makes it reposition right away.
 */
const FULL_SCREEN_ORIGIN = { x: 0, y: 0 };

/**
 * Position of the full-screen search list at its origin. In right-to-left layouts, the overlay
 * would extend past the left edge, so it is pushed back into the viewport.
 */
const FULL_SCREEN_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'top' },
];

/**
 * Style-only component that adds the global search list panel rules once per application. The panel renders in an
 * overlay pane outside {@link MultiSelectFilter}. Loaded by {@link MultiSelectFilter} through the {@link StyleLoader}.
 */
@Component({
  selector: 'ang-multi-select-filter-panel-styles',
  template: '',
  styleUrl: './multi-select-filter-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MultiSelectFilterPanelStyles {}

/**
 * Multi-select filter: a label button that opens a {@link SearchList} flyout, a unique item
 * counter, a removable chip for every selected option, and an optional info button.
 *
 * From the `medium` breakpoint (960px), the search list opens in a panel beside the filter. The
 * panel is as tall as its options and only scrolls when they don't fit in the viewport. In short
 * viewports, it stops shrinking at 15rem.
 * On smaller screens, the same overlay fills the screen with a title, such as `Organ filters`, the
 * search field, the options, a tray with the selected options as a single row of removable chips,
 * newest first, that scrolls sideways, and a Done button. The tray animates in and out unless
 * the user prefers reduced motion. An open search list switches layouts when the viewport
 * crosses the breakpoint.
 *
 * Takes the same options as the search list. Selections are matched by option object identity,
 * and removing a chip deselects its option in the search list.
 *
 * Localize the tooltips, labels, and announcements with `provideMultiSelectFilterMessages`,
 * `provideDesignSystemMessages`, or the `messages` input. The search list reads `provideSearchListMessages`.
 */
@Component({
  selector: 'ang-multi-select-filter',
  imports: [
    Announce,
    CdkTrapFocus,
    CdkConnectedOverlay,
    CdkOverlayOrigin,
    DecimalPipe,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MultiSelectFilterChipList,
    RichTooltipTrigger,
    ScrollArea,
    SearchList,
    EventScope,
    TrackClick,
  ],
  templateUrl: './multi-select-filter.html',
  styleUrl: './multi-select-filter.scss',
  providers: [provideEventScope('multi-select-filter')],
  host: { class: 'ang-multi-select-filter' },
})
export class MultiSelectFilter<T extends SearchListOption> {
  /** Name of the filter, shown on the button that opens the search list. */
  readonly label = input.required<string>();

  /** Options of the search list. */
  readonly options = input.required<T[]>();

  /** Selected options, shown as removable chips. */
  readonly selected = model<T[]>([]);

  /** Current search term of the search list. */
  readonly search = model('');

  /** Whether the search field of the search list is hidden, e.g. for categories with few options. */
  readonly disableSearch = input(false, { transform: booleanAttribute });

  /**
   * Label of the search field of the search list, such as `Search organs`. Defaults to the search list's
   * `searchLabel` message ("Search").
   */
  readonly searchLabel = input<string>();

  /** Order of the search list options: by label (`'asc'` or `'desc'`), or `'none'` to keep the given order. */
  readonly sort = input<SearchListSort>('asc');

  /** Whether the search list panel is open. */
  readonly expanded = model(false);

  /** Number of unique items in the filter. Defaults to the number of options. */
  readonly count = input<number>();

  /** Rich tooltip opened by the info button. The info button is only shown when this is set. */
  readonly infoPanel = input<RichTooltip>();

  /**
   * Accessible label of the info button, such as `About organs`. Takes precedence over the `infoButtonLabel` message
   * ("[label] info").
   */
  readonly infoButtonLabel = input<string>();

  /**
   * Title of the full-screen search list on small screens, such as `Filter by organ`. Takes precedence over the
   * `dialogTitle` message ("[label] filters").
   */
  readonly dialogTitle = input<string>();

  /** Text of this filter. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<MultiSelectFilterMessages>>({});

  /**
   * Horizontal distance, in pixels, from the end of the filter row to the search list panel.
   * Increase it to open the panel past the edge of a container with padding, such as a drawer.
   */
  readonly panelOffsetX = input(8, { transform: numberAttribute });

  /** Origin of the full-screen search list. */
  protected readonly fullScreenOrigin = FULL_SCREEN_ORIGIN;

  /**
   * Ids of the search list panel, referenced by the label button's `aria-controls`, and of the unique
   * item counter and its hidden tooltip text, which form the label button's accessible description.
   */
  protected readonly ids = inject(IdGenerator).getIds('ang-multi-select-filter', [
    'panel',
    'counter',
    'counter-description',
  ]);

  /**
   * Positions of the search list panel. It opens to the right of the filter row with its search
   * field level with the row, and moves up when there is no room below. Where there is no room to
   * the right, it falls back to below the row, or above it. Below the `medium` breakpoint, it
   * fills the screen.
   */
  protected readonly panelPositions = computed((): ConnectedPosition[] => {
    if (!this.wide()) {
      return FULL_SCREEN_POSITIONS;
    }

    const offsetX = this.panelOffsetX();
    const offsetY = this.disableSearch() ? 0 : -SEARCH_FIELD_INSET;
    return [
      { originX: 'end', originY: 'top', overlayX: 'start', overlayY: 'top', offsetX, offsetY },
      { originX: 'end', originY: 'bottom', overlayX: 'start', overlayY: 'bottom', offsetX },
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
      { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
    ];
  });

  /**
   * Whether the viewport is at least as wide as the `medium` breakpoint (960px). The search list
   * opens in a panel beside the filter when it is, and fills the screen when it isn't.
   */
  protected readonly wide = watchBreakpoint('medium');

  /** Message functions for the per-option remove button labels. */
  readonly #messageFns = injectUnresolvedMessages(MULTI_SELECT_FILTER_MESSAGES, {
    overrides: this.messages,
    include: ['removeFilterLabel'],
  });

  /**
   * Resolved text, except the per-option remove button labels. The label and title inputs take precedence over all
   * messages.
   */
  protected readonly resolvedMessages = injectMessages(MULTI_SELECT_FILTER_MESSAGES, {
    overrides: [this.messages, this],
    params: {
      infoButtonLabel: () => ({ label: this.label() }),
      selectedCount: () => ({ count: this.selected().length }),
      dialogTitle: () => ({ label: this.label() }),
    },
    exclude: ['removeFilterLabel'],
  });

  /** Builds the accessible label of a chip's remove button for an option. */
  protected readonly removeFilterLabelFn = computed((): ((option: T) => string) => {
    const { removeFilterLabel } = this.#messageFns();
    return (option) => removeFilterLabel({ option: option.label });
  });

  /** Button that opens the search list, focused by {@link focus}. */
  private readonly labelButton = viewChild.required('labelButton', { read: MatButton });

  /** Done button of the full-screen search list, absent while the panel is closed or wide. */
  private readonly doneButton = viewChild('doneButton', { read: MatButton });

  /**
   * Selected count for screen readers to announce, updated only when the user changes the selection so selections set
   * by the app are not announced.
   */
  protected readonly announcement = signal('');

  /** Number shown by the unique item counter. */
  protected readonly displayedCount = computed(() => this.count() ?? this.options().length);

  /**
   * Selected options with the newest first, for the full-screen tray's single row of chips. The chip just
   * selected shows at the start of the row without scrolling it into view.
   */
  protected readonly selectedNewestFirst = computed(() => [...this.selected()].reverse());

  /** Loads the search list panel styles. */
  constructor() {
    inject(StyleLoader).load(MultiSelectFilterPanelStyles);
  }

  /**
   * Moves focus to the button that opens the search list, for example after an action outside the filter removes the
   * focused element.
   */
  focus(): void {
    this.labelButton().focus();
  }

  /** Toggles the search list panel. */
  protected toggle(): void {
    this.expanded.update((expanded) => !expanded);
  }

  /** Closes the search list panel. */
  protected close(): void {
    this.expanded.set(false);
  }

  /**
   * Closes the search list panel when Escape is pressed within it.
   * @param event Keydown event dispatched within the panel
   */
  protected handlePanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    }
  }

  /**
   * Updates the selection from the search list.
   * @param selected Options selected in the search list
   */
  protected updateSelected(selected: T[]): void {
    this.selected.set(selected);
    this.#announceSelectedCount();
  }

  /**
   * Deselects an option.
   * @param option Option whose chip was removed
   */
  protected removeFilter(option: T): void {
    this.selected.update((current) => current.filter((item) => item !== option));
    this.#announceSelectedCount();

    // The chip list disappears with the last chip, so move focus before it would fall to the document body.
    if (this.selected().length === 0) {
      (this.doneButton() ?? this.labelButton()).focus();
    }
  }

  /** Announces the number of selected options, for example `3 selected`, once the selection stops changing. */
  #announceSelectedCount(): void {
    this.announcement.set(this.resolvedMessages().selectedCount);
  }
}
