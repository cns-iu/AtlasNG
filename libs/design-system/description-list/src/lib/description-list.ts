import { Component, ViewEncapsulation } from '@angular/core';

/**
 * Styles a `<dl>` as label and value pairs in two columns, such as dataset metadata or a selected item's details.
 * Give it one `<div>` per row holding a `<dt>` and a `<dd>`, so screen readers keep each label with its value.
 *
 * The label column fits its longest label, up to `label-column-max-width` (50% by default), and values take the
 * rest; both wrap anywhere, so nothing is cut off. Style the list with the `description-list` tokens.
 *
 * @example
 * <dl angDescriptionList>
 *   <div>
 *     <dt>Organ</dt>
 *     <dd>Large Intestine</dd>
 *   </div>
 * </dl>
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'dl[angDescriptionList]',
  template: '<ng-content />',
  styleUrl: './description-list.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-description-list' },
})
export class DescriptionList {}
