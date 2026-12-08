import type { Row } from '@atlasng/design-system/table';

/** Ways a cell configuration can name each row: a function or a row property. */
export interface RowLabelConfig<TRow extends Row> {
  /** Function that derives a label from the row. */
  labelFn?: (row: TRow) => string;
  /** Row property whose string value is used as the label. */
  labelProp?: keyof TRow;
}

/**
 * Creates a function that reads a row's label from `labelFn` or, failing that, `labelProp`.
 *
 * @param config Cell configuration with the label strategy.
 * @returns Label accessor, or `undefined` when the configuration sets neither strategy.
 */
export function createRowLabelAccessor<TRow extends Row>(
  config: RowLabelConfig<TRow> | undefined,
): ((row: TRow) => string) | undefined {
  const { labelFn, labelProp } = config ?? {};
  if (labelFn !== undefined) {
    return labelFn;
  } else if (labelProp !== undefined) {
    return (row) => String(row[labelProp] ?? '');
  }

  return undefined;
}
