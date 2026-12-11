import { Component, computed, input, model, output, signal, viewChildren } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatFormField, MatLabel, MatPrefix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatOption, MatSelect } from '@angular/material/select';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { type BreadcrumbItem, Breadcrumbs } from '@atlasng/design-system/buttons/breadcrumbs';
import { MultiSelectFilter } from '@atlasng/design-system/multi-select-filter';
import type { SearchListOption } from '@atlasng/design-system/search-list';
import type { Row } from '@atlasng/design-system/table';
import type {
  KgExplorerFilterSelections,
  KgExplorerResolvedFilter,
  KgExplorerViewOption,
  KgExplorerViewSetting,
  KgExplorerViewSettingValues,
} from '../models';
import { KG_EXPLORER_TABLE_VIEW_MESSAGES, type KgExplorerTableViewMessages } from '../table-view/config';

/** Selection of filters without an entry in the selections, shared so their chips are not re-rendered. */
const NO_SELECTION: SearchListOption[] = [];

/**
 * Distance, in pixels, from the end of a filter row to its search list panel: the filter drawer's
 * 20px end padding and the side navigation's 1px border, plus the 9px gap between the drawer and the panel in Figma.
 */
const FILTER_PANEL_OFFSET_X = 30;

/** Change of the selected options of one filter. */
export interface KgExplorerFilterSelectionChange<TRow extends Row = Row> {
  /** Filter whose selection changed. */
  filter: KgExplorerResolvedFilter<TRow>;
  /** New selected options of the filter. */
  selected: SearchListOption[];
}

/**
 * Filter drawer of the knowledge graph explorer table view.
 *
 * Shows, from top to bottom and each only when it has content: breadcrumbs, a
 * heading with supporting text, a "Customize view" section with a button
 * toggle of {@link viewToggleOptions} and a select for each of {@link viewSettings},
 * and a "Filters" section with a multi-select filter for each of
 * {@link filters}. The view customizations are only reported through the
 * models and outputs; the consumer applies them.
 *
 * Its text comes from the table view messages.
 */
@Component({
  selector: 'ang-kg-explorer-filter-drawer',
  imports: [
    Breadcrumbs,
    MatButton,
    MatButtonToggle,
    MatButtonToggleGroup,
    MatFormField,
    MatIcon,
    MatLabel,
    MatOption,
    MatPrefix,
    MatSelect,
    MultiSelectFilter,
  ],
  templateUrl: './filter-drawer.html',
  styleUrl: './filter-drawer.scss',
  host: {
    class: 'ang-kg-explorer-filter-drawer',
  },
})
export class KgExplorerFilterDrawer<TRow extends Row = Row> {
  /** Breadcrumb trail shown at the top of the drawer. Hidden when empty. */
  readonly breadcrumbs = input<BreadcrumbItem[]>([]);

  /** Heading shown below the breadcrumbs. */
  readonly heading = input<string>();

  /** Supporting text shown below the heading. */
  readonly description = input<string>();

  /** Options of the view button toggle. Hidden when empty. */
  readonly viewToggleOptions = input<KgExplorerViewOption[]>([]);

  /** Value of the picked toggle option. */
  readonly activeToggle = model<string>();

  /** Selects shown below the view button toggle, such as "View as", "Sort by" or "Group by". */
  readonly viewSettings = input<KgExplorerViewSetting[]>([]);

  /** Picked value of each view setting, keyed by setting id. */
  readonly viewSettingValues = model<KgExplorerViewSettingValues>({});

  /** Filters with their resolved options, in display order. */
  readonly filters = input<KgExplorerResolvedFilter<TRow>[]>([]);

  /** Selected options of each filter, keyed by filter id. */
  readonly filterSelections = input<KgExplorerFilterSelections>({});

  /** Text of the table view this drawer belongs to. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<KgExplorerTableViewMessages>>({});

  /** Emits when the user changes the selected options of a filter. */
  readonly selectionChange = output<KgExplorerFilterSelectionChange<TRow>>();

  /** Emits when the user clicks the clear filters button. */
  readonly clearClick = output<void>();

  /** Emits when the user clicks the reset button of the view customizations, shown after the user changes them. */
  readonly resetClick = output<void>();

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(KG_EXPLORER_TABLE_VIEW_MESSAGES, {
    overrides: this.messages,
    exclude: ['resultsCounter'],
  });

  /** Distance from the end of a filter row to its search list panel, which opens past the drawer. */
  protected readonly filterPanelOffsetX = FILTER_PANEL_OFFSET_X;

  /** View toggle options, in display order. */
  private readonly viewToggles = viewChildren(MatButtonToggle);

  /** View setting selects, in display order. */
  private readonly viewSettingSelects = viewChildren(MatSelect);

  /** Multi-select filters, in display order. */
  private readonly filterControls = viewChildren(MultiSelectFilter);

  /** Whether the "Customize view" section is shown. */
  protected readonly hasCustomizations = computed(
    () => this.viewToggleOptions().length > 0 || this.viewSettings().length > 0,
  );

  /**
   * Whether the user changed the view option or a view setting since the drawer was created or last reset; the
   * reset button is only shown then.
   */
  protected readonly viewChanged = signal(false);

  /** Whether the view toggle and view settings match what the reset button restores. */
  protected readonly matchesDefaults = computed(() => {
    const toggle = this.activeToggle();
    const toggleIsDefault = !toggle || toggle === this.viewToggleOptions()[0]?.value;
    return toggleIsDefault && Object.values(this.viewSettingValues()).every((value) => value === undefined);
  });

  /** Whether the reset button is shown: after a user change, and only while the view differs from the defaults. */
  protected readonly showReset = computed(() => this.viewChanged() && !this.matchesDefaults());

  /** Whether any filter has a selected option; the clear filters button is only shown then. */
  protected readonly hasSelection = computed(() =>
    Object.values(this.filterSelections()).some((selected) => selected.length > 0),
  );

  /**
   * Looks up the selected options of a filter.
   *
   * @param filter Filter to look up.
   * @returns The selected options, or an empty selection when the filter has none.
   */
  protected selectionFor(filter: KgExplorerResolvedFilter<TRow>): SearchListOption[] {
    return this.filterSelections()[filter.id] ?? NO_SELECTION;
  }

  /**
   * Stores the picked value of a view setting.
   *
   * @param setting Setting whose value changed.
   * @param value Picked value.
   */
  protected setViewSetting(setting: KgExplorerViewSetting, value: string | undefined): void {
    this.viewSettingValues.update((values) => ({ ...values, [setting.id]: value }));
    this.viewChanged.set(true);
  }

  /**
   * Stores the picked option for the view toggle.
   *
   * @param value Value of the picked view option.
   */
  protected setViewToggle(value: string | undefined): void {
    this.activeToggle.set(value);
    this.viewChanged.set(true);
  }

  /**
   * Hides the reset button, asks the consumer to reset the view customizations, and moves focus to the first view
   * control, so keyboard focus is not lost with the button.
   */
  protected resetView(): void {
    this.activeToggle.set(this.viewToggleOptions()[0]?.value ?? '');
    this.viewSettingValues.set({});
    this.viewChanged.set(false);
    this.resetClick.emit();

    const firstToggle = this.viewToggles()[0];
    if (firstToggle) {
      firstToggle.focus();
    } else {
      this.viewSettingSelects()[0]?.focus();
    }
  }

  /**
   * Asks the consumer to clear the filters and moves focus to the first filter, so keyboard focus is not lost with
   * the clear filters button.
   */
  protected clearFilters(): void {
    this.clearClick.emit();
    this.filterControls()[0]?.focus();
  }
}
