import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import { highlightSegments, type SearchRange } from '@atlasng/cdk/search';

/**
 * Renders text into its host element with the matched ranges wrapped in
 * `<mark class="ang-search-highlight--match">`. Any content inside the host element is not rendered.
 *
 * The text is rendered through interpolation, so it is never parsed as HTML. Style the matches with the
 * `search-highlight` tokens.
 *
 * @example
 * <span [angSearchHighlight]="match.value" [angSearchHighlightRanges]="match.ranges"></span>
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[angSearchHighlight]',
  // Kept on one line: whitespace around the interpolations would render as spaces in the text.
  // prettier-ignore
  template: `@for (segment of segments(); track $index) {@if (segment.match) {<mark class="ang-search-highlight--match">{{ segment.text }}</mark>} @else {<ng-container>{{ segment.text }}</ng-container>}}`,
  styleUrl: './search-highlight.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-search-highlight' },
})
export class SearchHighlight {
  /** Text to render. */
  readonly text = input.required<string>({ alias: 'angSearchHighlight' });

  /** Half-open `[start, end)` ranges of `text` to highlight. */
  readonly ranges = input<readonly SearchRange[] | undefined>(undefined, { alias: 'angSearchHighlightRanges' });

  /** Matched and unmatched runs of the text. */
  protected readonly segments = computed(() => highlightSegments(this.text(), this.ranges()));
}
