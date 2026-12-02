import {
  afterNextRender,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { DrawerCoordinator, watchBreakpoint } from '@atlasng/cdk';
import { injectMessages } from '@atlasng/core';
import type { SearchListOption } from '@atlasng/design-system/search-list';
import type { Row, SortPropDir, TableColumn } from '@atlasng/design-system/table';
import type { VersionControlFileFormat } from '@atlasng/design-system/version-control';
import { KgExplorerDownloadCellDefinition, type KgExplorerDownloadCellConfig } from '../download-cell/download-cell';
import { KgExplorerDownloadHeaderCellDefinition } from '../download-cell/download-header-cell';
import type {
  KgExplorerDownloadRequest,
  KgExplorerFilter,
  KgExplorerFilterSelections,
  KgExplorerResolvedFilter,
  KgExplorerViewSettingValues,
} from '../models';
import { KgExplorerTablePanel } from '../table-panel/table-panel';
import { createRowFilter, deriveFilterOptions } from '../utils/filtering';
import { pickDefined } from '../utils/pick-defined';
import {
  KG_EXPLORER_TABLE_VIEW_CONFIG,
  KG_EXPLORER_TABLE_VIEW_MESSAGES,
  type KgExplorerFilterDrawerConfig,
  type KgExplorerTableViewConfig,
  type KgExplorerTableViewMessages,
} from './config';
import { KgExplorerFilterDrawer } from '../filter-drawer/filter-drawer';
import { ScrollArea } from '@atlasng/design-system/scroll-area';

/**
 * Milliseconds after which Material's drawer container enables its transitions. A drawer opened earlier
 * appears without sliding, so a docked filter menu waits this long after the first render before opening.
 */
const DRAWER_TRANSITIONS_DELAY = 200;

/**
 * White-label knowledge graph explorer in table view with a filter drawer, a
 * searchable and sortable results table, and per-row downloads.
 *
 * The filter drawer shows the optional breadcrumbs, heading, and description of
 * the `filterOptions` of {@link config}, an optional "Customize view" section
 * built from their `viewOptions` and `viewSettings`, and a multi-select filter for each of
 * {@link filters}. View customizations are only reported through
 * {@link view}, {@link viewSettingValues}, and {@link resetView}; the consumer
 * applies them.
 * Filters with a `field` or `matches` narrow the rows after they are searched,
 * without rebuilding the search index; for other filters, read
 * {@link filterSelections} and pass the matching {@link items}. The menu is
 * docked from the `filtersDockBreakpoint` of {@link config} up (the large
 * breakpoint by default) and becomes a drawer controlled by {@link filtersOpen}
 * on smaller screens. The drawer has no built-in trigger; apps add their own
 * filter toggle button, such as in the header shell's action slot.
 * Projected content, such as a footer, is rendered at the end of the table and
 * scrolls with it.
 *
 * Search, download, and visibility options are set through {@link config},
 * which is merged over the defaults provided with `provideKgExplorerTableView`.
 *
 * Localize the table view and filter drawer text with `provideKgExplorerTableViewMessages`,
 * `provideKgExplorerMessages`, or the `messages` input.
 */
@Component({
  selector: 'ang-kg-explorer-table-view',
  imports: [
    KgExplorerFilterDrawer,
    KgExplorerTablePanel,
    MatSidenav,
    MatSidenavContainer,
    MatSidenavContent,
    ScrollArea,
  ],
  templateUrl: './table-view.html',
  styleUrl: './table-view.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-kg-explorer-table-view',
  },
})
export class KgExplorerTableView<
  TRow extends Row = Row,
  TFormat extends VersionControlFileFormat = VersionControlFileFormat,
> {
  /** Digital objects listed in the table. */
  readonly items = input<TRow[]>([]);

  /**
   * Table columns, built for example with the `kgExplorer*Column` helpers. Reuse
   * the array between changes so cell templates stay cached.
   */
  readonly columns = input.required<TableColumn<TRow>[]>();

  /** Filters displayed in the filter menu, in display order. */
  readonly filters = input<readonly KgExplorerFilter<TRow>[]>([]);

  /** Selected options of each filter, keyed by filter id. Reset when the user clears the results. */
  readonly filterSelections = model<KgExplorerFilterSelections>({});

  /** Current search term. */
  readonly search = model('');

  /** Currently applied column sorts. */
  readonly sorts = model<SortPropDir[]>([]);

  /**
   * Whether the filter menu is open. Set to `true` when the menu starts docked
   * or docks at the large breakpoint, and to `false` when it becomes a drawer again.
   */
  readonly filtersOpen = model(false);

  /** Value of the picked toggle option. */
  readonly activeToggle = model<string>();

  /** Picked value of each view setting, keyed by setting id. */
  readonly viewSettingValues = model<KgExplorerViewSettingValues>({});

  /**
   * Search, download, and visibility options. Omitted options use the values
   * provided with `provideKgExplorerTableView` and then the built-in defaults.
   */
  readonly config = input<KgExplorerTableViewConfig<TRow, TFormat>>({});

  /** Text of this table view and its filter drawer. Takes precedence over provided messages. */
  readonly messages = input<Partial<KgExplorerTableViewMessages>>({});

  /** Emits when a user picks a download format for a row. */
  readonly download = output<KgExplorerDownloadRequest<TRow, TFormat>>();

  /** Emits when a user resets the view customizations from the filter drawer. */
  readonly resetView = output<void>();

  /** Defaults provided with `provideKgExplorerTableView`, with the built-in defaults applied. */
  private readonly defaults = KG_EXPLORER_TABLE_VIEW_CONFIG.inject() as KgExplorerTableViewConfig<TRow, TFormat>;

  /** The {@link config} input merged over the provided defaults. */
  protected readonly resolvedConfig = computed((): KgExplorerTableViewConfig<TRow, TFormat> => {
    const config = this.config();
    return {
      ...this.defaults,
      ...pickDefined(config),
      filterOptions: {
        ...pickDefined(this.defaults.filterOptions ?? {}),
        ...pickDefined(config.filterOptions ?? {}),
      },
    };
  });

  /** Filter drawer options of the {@link resolvedConfig}. */
  protected readonly filterOptions = computed(
    (): KgExplorerFilterDrawerConfig => this.resolvedConfig().filterOptions ?? {},
  );

  /** Filters with the options of their search lists, derived from the items where a filter has none. */
  protected readonly resolvedFilters = computed((): KgExplorerResolvedFilter<TRow>[] => {
    const items = this.items();
    return this.filters().map((filter) => ({
      ...filter,
      options: filter.options ?? (filter.field === undefined ? [] : deriveFilterOptions(items, filter.field)),
    }));
  });

  /**
   * Selected options of each filter, with selections replaced by the listed option of the same label so that
   * selections created elsewhere, or before the options were derived again, stay checked in the list.
   */
  protected readonly resolvedSelections = computed((): KgExplorerFilterSelections => {
    const selections = this.filterSelections();
    const resolved: Record<string, SearchListOption[]> = {};
    for (const { id, options } of this.resolvedFilters()) {
      const selected = selections[id];
      if (selected && selected.length > 0) {
        const byLabel = new Map(options.map((option) => [option.label, option]));
        resolved[id] = selected.map((option) => byLabel.get(option.label) ?? option);
      }
    }
    return resolved;
  });

  /** Predicate for the rows matching the filter selections; `undefined` when no filter restricts the rows. */
  protected readonly rowFilter = computed(() => createRowFilter(this.filters(), this.filterSelections()));

  /** File formats of the download column, or `undefined` when there is no download column. */
  private readonly downloadFormats = computed(() => this.resolvedConfig().downloadFormats);

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(KG_EXPLORER_TABLE_VIEW_MESSAGES, {
    overrides: this.messages,
    exclude: ['resultsCounter'],
  });

  /** Accessible name of the download column's header. */
  private readonly downloadColumnLabel = computed(() => this.resolvedMessages().downloadColumnLabel);

  /** Names the row of each download button: a row key or a function. */
  private readonly downloadLabel = computed(() => this.resolvedConfig().downloadLabel);

  /** Whether the filter menu is docked beside the table. */
  protected readonly docked = watchBreakpoint(() => this.resolvedConfig().filtersDockBreakpoint ?? 'large');

  /** Whether the page has rendered and Material animates drawer toggles, so a docked menu can slide open. */
  private readonly ready = signal(false);

  /** Docked state that {@link filtersOpen} last followed; `undefined` before the first sync. */
  private syncedDocked?: boolean;

  /**
   * Opens the filter menu when it is or becomes docked, and closes the drawer when it undocks.
   * While undocked, the filter drawer is registered with the {@link DrawerCoordinator}, so opening it
   * closes the navigation drawers and opening a navigation drawer closes it.
   */
  constructor() {
    inject(DrawerCoordinator).register(
      () => this.filtersOpen() && !this.docked(),
      () => this.filtersOpen.set(false),
    );

    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const timeout = setTimeout(() => this.ready.set(true), DRAWER_TRANSITIONS_DELAY);
      destroyRef.onDestroy(() => clearTimeout(timeout));
    });
    effect(() => this.syncFiltersOpen());

    effect(() => {
      // Reset the active toggle to the first option when the config changes, so that a removed option is not selected.
      this.activeToggle.set(this.resolvedConfig().filterOptions?.viewToggleOptions?.[0]?.value ?? '');
    });
  }

  /**
   * Once {@link ready}, opens a menu that starts docked, and afterwards opens or closes it whenever it docks
   * or undocks. A menu that starts as a drawer keeps the given {@link filtersOpen}.
   */
  private syncFiltersOpen(): void {
    if (!this.ready()) {
      return;
    }

    const docked = this.docked();
    const changed = this.syncedDocked === undefined ? docked : this.syncedDocked !== docked;
    this.syncedDocked = docked;
    if (changed) {
      untracked(() => this.filtersOpen.set(docked));
    }
  }

  /** Download column, recreated only when its formats or labels change; `undefined` without download formats. */
  private readonly downloadColumn = computed((): TableColumn<TRow> | undefined => {
    const formats = this.downloadFormats();
    const label = this.downloadLabel();
    // The configuration token defaults `downloadLabel` to `title`, so its check only narrows the type.
    if (formats === undefined || label === undefined) {
      return undefined;
    }

    return {
      name: this.downloadColumnLabel(),
      prop: '$$download',
      width: 40,
      flexGrow: 0,
      sortable: false,
      headerTemplate: KgExplorerDownloadHeaderCellDefinition,
      cellTemplate: KgExplorerDownloadCellDefinition,
      cellConfig: {
        formats,
        download: (item, format) => this.download.emit({ item, format }),
        ...(typeof label === 'function' ? { labelFn: label } : { labelProp: label }),
      } satisfies KgExplorerDownloadCellConfig<TRow, TFormat>,
    };
  });

  /** Columns displayed by the table, including the optional download column. */
  protected readonly resolvedColumns = computed(() => {
    const downloadColumn = this.downloadColumn();
    return downloadColumn ? [downloadColumn, ...this.columns()] : this.columns();
  });

  /**
   * Updates the selected options of a filter.
   *
   * @param filter Filter whose selection changed.
   * @param selected New selected options.
   */
  protected select(filter: KgExplorerFilter<TRow>, selected: SearchListOption[]): void {
    this.filterSelections.update((selections) => ({ ...selections, [filter.id]: selected }));
  }

  /** Resets the filter selections. */
  protected clearAllFilters(): void {
    this.filterSelections.set({});
  }
}
