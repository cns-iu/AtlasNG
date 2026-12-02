import { Component, computed, ViewEncapsulation } from '@angular/core';
import { MatCheckbox } from '@angular/material/checkbox';
import { EventScope, TrackChange } from '@atlasng/analytics';
import { injectMessages } from '@atlasng/core';
import { HeaderCellDefinition, HeaderCellTemplateContext } from '@atlasng/design-system/table';
import { CHECKBOX_COLUMN_MESSAGES } from './config';

/** Configuration for the checkbox header-cell definition. */
export interface CheckboxHeaderCellConfig {
  /** Accessible name of the select-all checkbox. Takes precedence over the `selectAllLabel` message ("Select all rows"). */
  label?: string;
}

/**
 * Reusable Material checkbox header-cell definition.
 *
 * Configure it as a column's `headerTemplate`; do not also enable
 * `headerCheckboxable`, which renders ngx-datatable's native checkbox. Localize the checkbox name with
 * `provideCheckboxColumnMessages` or `provideDesignSystemMessages`.
 */
@Component({
  selector: 'ang-table-checkbox-header-cell-definition',
  imports: [EventScope, HeaderCellTemplateContext, MatCheckbox, TrackChange],
  template: `
    <ng-template let-allRowsSelected="allRowsSelected" let-selectFn="selectFn" angHeaderCellTemplateContext>
      <div class="ang-table--checkbox-header">
        <mat-checkbox
          angEventScope="select-all"
          angTrackChange
          [aria-label]="resolvedMessages().selectAllLabel"
          [checked]="allRowsSelected ?? false"
          [indeterminate]="!allRowsSelected && someRowsSelected()"
          (change)="selectFn()"
        />
      </div>
    </ng-template>
  `,
  styleUrl: './checkbox-header-cell.scss',
  encapsulation: ViewEncapsulation.None,
})
export class CheckboxHeaderCellDefinition extends HeaderCellDefinition<CheckboxHeaderCellConfig | undefined> {
  /** Resolved name of the select-all checkbox, with the configured `label` taking precedence over the message. */
  protected readonly resolvedMessages = injectMessages(CHECKBOX_COLUMN_MESSAGES, {
    overrides: () => ({ selectAllLabel: this.config?.label }),
    exclude: ['selectLabel', 'selectRowLabel'],
  });

  /** Whether the table currently has both rows and a non-empty selection. */
  protected readonly someRowsSelected = computed(() => {
    if (this.table.selected().length === 0) {
      return false;
    }

    return (this.table.rows()?.length ?? 0) !== 0;
  });
}
