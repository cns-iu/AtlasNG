import { booleanAttribute, Component, input, output, ViewEncapsulation } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { EventScope, TrackClick } from '@atlasng/analytics';
import { SearchListOption } from '@atlasng/design-system/search-list';

/**
 * Removable chips for the options selected in a multi-select filter.
 *
 * By default, the chips wrap onto as many rows as they need. A chip wider than the list truncates
 * its label, so each chip shows its full label in a tooltip. In a single row, the chips don't wrap
 * or truncate, so the list can sit in a horizontal scroll area.
 */
@Component({
  selector: 'ang-multi-select-filter-chip-list',
  imports: [EventScope, MatChipsModule, MatIconModule, MatTooltip, TrackClick],
  templateUrl: './multi-select-filter-chip-list.html',
  styleUrl: './multi-select-filter-chip-list.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-multi-select-filter-chip-list',
    '[attr.aria-label]': 'null',
    '[class.ang-multi-select-filter-chip-list--single-row]': 'singleRow()',
  },
})
export class MultiSelectFilterChipList<T extends SearchListOption> {
  /** Selected options, shown as chips in the given order. */
  readonly options = input.required<T[]>();

  /** Accessible name of the list. */
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });

  /** Builds the accessible label of each chip's remove button from its option. */
  readonly removeLabel = input.required<(option: T) => string>();

  /** Whether the chips stay in a single row instead of wrapping. */
  readonly singleRow = input(false, { transform: booleanAttribute });

  /** Emits the option whose chip was removed. */
  readonly removed = output<T>();
}
