import { Component, computed, ViewEncapsulation } from '@angular/core';
import { MatCheckbox } from '@angular/material/checkbox';
import { EventScope, TrackChange } from '@atlasng/analytics';
import { injectLocalizationContext } from '@atlasng/core';
import { CellDefinition, CellTemplateContext, type Row } from '@atlasng/design-system/table';
import { RequireOneOrNone, Simplify } from 'type-fest';
import { CHECKBOX_COLUMN_MESSAGES } from './config';

/**
 * Optional, mutually exclusive strategies for naming each row checkbox.
 */
export type CheckboxCellConfig<TRow extends Row = Row> = Simplify<
  RequireOneOrNone<
    {
      /** Function that derives a row label, announced with the `selectLabel` message ("Select <label>"). */
      labelFn: (row: TRow) => string;
      /** Row property whose string value is announced with the `selectLabel` message ("Select <value>"). */
      labelProp: keyof TRow;
    },
    'labelFn' | 'labelProp'
  >
>;

/**
 * Reusable Material checkbox body-cell definition.
 *
 * Configure it as a column's `cellTemplate`; do not also enable ngx-datatable's
 * `checkboxable` flag because that flag renders a second native checkbox.
 *
 * Each checkbox is named from the optional {@link CheckboxCellConfig}, or by its
 * one-based row number ("Select row 3") so screen-reader users can tell rows apart. Localize the names with
 * `provideCheckboxColumnMessages` or `provideDesignSystemMessages`.
 */
@Component({
  selector: 'ang-table-checkbox-cell-definition',
  imports: [CellTemplateContext, EventScope, MatCheckbox, TrackChange],
  template: `
    <ng-template
      let-disabled="disabled"
      let-isSelected="isSelected"
      let-onCheckboxChangeFn="onCheckboxChangeFn"
      let-row="row"
      let-rowIndex="rowIndex"
      [angCellTemplateContext]="rowType"
    >
      <div class="ang-table--checkbox-cell">
        <mat-checkbox
          angEventScope="select"
          angTrackChange
          [aria-label]="getLabel()(row, rowIndex)"
          [checked]="isSelected ?? false"
          [disabled]="disabled ?? false"
          (click)="onCheckboxChangeFn($event)"
        />
      </div>
    </ng-template>
  `,
  styleUrl: './checkbox-cell.scss',
  encapsulation: ViewEncapsulation.None,
})
export class CheckboxCellDefinition<TRow extends Row = Row> extends CellDefinition<
  TRow,
  CheckboxCellConfig<TRow> | undefined
> {
  /** Messages of the checkbox column. */
  readonly #messages = CHECKBOX_COLUMN_MESSAGES.inject();

  /** Localization context passed to the messages. */
  readonly #context = injectLocalizationContext();

  /** Label accessor selected from the mutually exclusive configuration strategy and the current messages. */
  protected readonly getLabel = computed(() => this.#createLabelAccessor());

  /**
   * Creates the label accessor for the configuration and the current messages.
   *
   * @returns Function that derives a checkbox label from a row and its zero-based index,
   * falling back to the one-based row number.
   */
  #createLabelAccessor(): (row: TRow, rowIndex: number | undefined) => string {
    const { selectLabel, selectRowLabel } = this.#messages();
    const context = this.#context;
    const { labelFn, labelProp } = this.config ?? {};
    if (labelFn !== undefined) {
      return (row: TRow) => selectLabel({ label: labelFn(row) }, context);
    } else if (labelProp !== undefined) {
      return (row: TRow) => selectLabel({ label: String(row[labelProp] ?? '') }, context);
    }

    return (_row: TRow, rowIndex: number | undefined) =>
      selectRowLabel({ rowNumber: typeof rowIndex === 'number' ? rowIndex + 1 : undefined }, context);
  }
}
