import { Component, computed, input } from '@angular/core';

/** Characters that {@link SeparatorWrap} breaks after by default: the separators of URLs, IRIs, IDs, and file names. */
export const DEFAULT_SEPARATOR_WRAP_CHARACTERS: readonly string[] = ['/', '.', '_', '-', ':', '?', '=', '&', '#'];

/**
 * Splits text at its line break opportunities: after each run of break symbols, except at the end of the text.
 * Consecutive symbols such as the `://` of a URL stay together.
 *
 * @param text Text to split.
 * @param characters Symbols to break after. A string is treated as a list of its characters; a list may hold
 * symbols longer than one character. Empty symbols are ignored.
 * @returns Consecutive segments that join back into the text. Empty text returns no segments.
 */
export function separatorWrapSegments(
  text: string,
  characters: string | readonly string[] = DEFAULT_SEPARATOR_WRAP_CHARACTERS,
): string[] {
  const symbols = [...characters]
    .filter((symbol) => symbol.length > 0)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|');
  if (!symbols) {
    return text ? [text] : [];
  }

  // Shortest text ending in a run of symbols that is not followed by another symbol or the end, else the rest.
  const segment = new RegExp(`.*?(?:${symbols})+(?!${symbols}|$)|.+`, 'gs');
  return text.match(segment) ?? [];
}

/**
 * Escapes characters that have a special meaning in regular expressions.
 *
 * @param value Literal text.
 * @returns The escaped text.
 */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Renders text into its host element with a `<wbr>` after each run of break characters, so URLs, IRIs, IDs, and
 * file names wrap at readable points. Any content inside the host element is not rendered.
 *
 * The text is rendered through interpolation, so it is never parsed as HTML, and `<wbr>` adds no characters, so
 * copied text matches the original string. The component adds no styles.
 *
 * @example
 * <span [angSeparatorWrap]="iri"></span>
 * <span [angSeparatorWrap]="path" angSeparatorWrapCharacters="/"></span>
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[angSeparatorWrap]',
  // Kept on one line: whitespace around the interpolations would render as spaces in the text.
  // prettier-ignore
  template: `@for (segment of segments(); track $index) {@if (!$first) {<wbr />}<ng-container>{{ segment }}</ng-container>}`,
  host: { class: 'ang-separator-wrap' },
})
export class SeparatorWrap {
  /** Text to render. */
  readonly text = input.required<string>({ alias: 'angSeparatorWrap' });

  /** Symbols to break after, as a string of characters or a list of symbols. See {@link separatorWrapSegments}. */
  readonly characters = input<string | readonly string[]>(DEFAULT_SEPARATOR_WRAP_CHARACTERS, {
    alias: 'angSeparatorWrapCharacters',
  });

  /** Segments of the text, rendered with a `<wbr>` between each pair. */
  protected readonly segments = computed(() => separatorWrapSegments(this.text(), this.characters()));
}
