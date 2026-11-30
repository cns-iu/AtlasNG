import { CdkTrapFocus, LiveAnnouncer } from '@angular/cdk/a11y';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition } from '@angular/cdk/overlay';
import { DecimalPipe } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EventScope, provideEventScope, TrackClick } from '@atlasng/analytics';
import { watchBreakpoint } from '@atlasng/cdk';
import { IdGenerator } from '@atlasng/common';
import { injectLocalizationContext, injectMessages } from '@atlasng/core';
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
 * Turns a text set by an input into a message that ignores its parameters.
 *
 * @param text Text of the input, or `undefined` while it is not set.
 * @returns Message returning the text, or `undefined` while the text is not set.
 */
function fixedMessage(text: string | undefined): (() => string) | undefined {
  return text === undefined ? undefined : () => text;
}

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
  encapsulation: ViewEncapsulation.None,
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
   * Plain tooltip text of the info button. Takes precedence over the `infoTooltip` message while set.
   *
   * @deprecated Use the `messages` input or `provideMultiSelectFilterMessages`.
   */
  readonly infoTooltip = input<string>();

  /**
   * Accessible label of the info button, such as `About organs`. Takes precedence over the `infoButtonLabel` message
   * ("[label] info").
   */
  readonly infoButtonLabel = input<string>();

  /**
   * Plain tooltip text of the unique item counter. Takes precedence over the `countTooltip` message while set.
   *
   * @deprecated Use the `messages` input or `provideMultiSelectFilterMessages`.
   */
  readonly countTooltip = input<string>();

  /**
   * Accessible label of the chip set with the selected options. Takes precedence over the `selectedFiltersLabel`
   * message while set.
   *
   * @deprecated Use the `messages` input or `provideMultiSelectFilterMessages`.
   */
  readonly selectedFiltersLabel = input<string>();

  /**
   * Prefix of the accessible label of each chip's remove button, followed by the option label. While set, the
   * `removeFilterLabel` message is ignored.
   *
   * @deprecated Use the `messages` input or `provideMultiSelectFilterMessages`, whose `removeFilterLabel` can place
   *   the option label anywhere in the text.
   */
  readonly removeFilterLabel = input<string>();

  /**
   * Text announced to screen readers after the number of selected options whenever the user
   * changes the selection, for example `3 selected`. While set, the `selectedCount` message is ignored.
   *
   * @deprecated Use the `messages` input or `provideMultiSelectFilterMessages`, whose `selectedCount` can place the
   *   count anywhere in the text and pick plural forms.
   */
  readonly selectedCountText = input<string>();

  /**
   * Text of the button that closes the full-screen search list on small screens. Takes precedence over the
   * `doneLabel` message while set.
   *
   * @deprecated Use the `messages` input or `provideMultiSelectFilterMessages`.
   */
  readonly doneLabel = input<string>();

  /**
   * Title of the full-screen search list on small screens, such as `Filter by organ`. Takes precedence over the
   * `dialogTitle` message ("[label] filters").
   */
  readonly dialogTitle = input<string>();

  /** Text of this filter. Takes precedence over provided messages. */
  readonly messages = input<Partial<MultiSelectFilterMessages>>({});

  /**
   * Horizontal distance, in pixels, from the end of the filter row to the search list panel.
   * Increase it to open the panel past the edge of a container with padding, such as a drawer.
   */
  readonly panelOffsetX = input(8, { transform: numberAttribute });

  /** Origin of the full-screen search list. */
  protected readonly fullScreenOrigin = FULL_SCREEN_ORIGIN;

  /** Unique id of the search list panel, referenced by the label button's `aria-controls`. */
  protected readonly panelId = inject(IdGenerator).getId('ang-multi-select-filter--panel');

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

  /** Announces selection changes to screen readers. */
  readonly #announcer = inject(LiveAnnouncer);

  /** Localization context passed to the remove button labels. */
  readonly #context = injectLocalizationContext();

  /** Messages provided for every filter, read to build a remove button label per option. */
  readonly #providedMessages = MULTI_SELECT_FILTER_MESSAGES.inject();

  /**
   * Resolved text, except the per-option remove button labels. The label inputs, and the deprecated inputs while
   * set, take precedence over all messages.
   */
  protected readonly resolvedMessages = injectMessages(MULTI_SELECT_FILTER_MESSAGES, {
    overrides: () => {
      const messages = this.messages();
      return {
        ...messages,
        ...this.#deprecatedMessages(),
        infoTooltip: this.infoTooltip() ?? messages.infoTooltip,
        infoButtonLabel: fixedMessage(this.infoButtonLabel()) ?? messages.infoButtonLabel,
        countTooltip: this.countTooltip() ?? messages.countTooltip,
        selectedFiltersLabel: this.selectedFiltersLabel() ?? messages.selectedFiltersLabel,
        doneLabel: this.doneLabel() ?? messages.doneLabel,
        dialogTitle: fixedMessage(this.dialogTitle()) ?? messages.dialogTitle,
      };
    },
    params: {
      infoButtonLabel: () => ({ label: this.label() }),
      selectedCount: () => ({ count: this.selected().length }),
      dialogTitle: () => ({ label: this.label() }),
    },
    exclude: ['removeFilterLabel'],
  });

  /** Builds the accessible label of a chip's remove button for an option. */
  protected readonly removeFilterLabelFn = computed((): ((option: T) => string) => {
    const message = this.#deprecatedMessages().removeFilterLabel ?? this.messages().removeFilterLabel;
    const resolved = message ?? this.#providedMessages().removeFilterLabel;
    const context = this.#context;
    return (option) => resolved({ option: option.label }, context);
  });

  /** Messages built from the deprecated `removeFilterLabel` and `selectedCountText` inputs while they are set. */
  readonly #deprecatedMessages = computed((): Partial<MultiSelectFilterMessages> => {
    const removeFilterLabel = this.removeFilterLabel();
    const selectedCountText = this.selectedCountText();
    return {
      ...(removeFilterLabel === undefined
        ? {}
        : { removeFilterLabel: ({ option }) => `${removeFilterLabel} ${option}` }),
      ...(selectedCountText === undefined
        ? {}
        : { selectedCount: ({ count }, { number }) => `${number(count)} ${selectedCountText}` }),
    };
  });

  /** Number shown by the unique item counter. */
  protected readonly displayedCount = computed(() => this.count() ?? this.options().length);

  /**
   * Selected options with the newest first, for the full-screen tray's single row of chips. The chip just
   * selected shows at the start of the row without scrolling it into view.
   */
  protected readonly selectedNewestFirst = computed(() => [...this.selected()].reverse());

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
    this.announceSelectedCount();
  }

  /**
   * Deselects an option.
   * @param option Option whose chip was removed
   */
  protected removeFilter(option: T): void {
    this.selected.update((current) => current.filter((item) => item !== option));
    this.announceSelectedCount();
  }

  /** Announces the number of selected options, for example `3 selected`. */
  private announceSelectedCount(): void {
    void this.#announcer.announce(this.resolvedMessages().selectedCount);
  }
}
