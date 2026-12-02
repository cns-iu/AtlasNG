import { mergeRanges } from '../text/ranges';
import { SearchRange } from '../engine/types';

/** A run of text that either matched a search term or did not. */
export interface HighlightSegment {
  /** Segment text. */
  readonly text: string;
  /** Whether the segment is part of a match. */
  readonly match: boolean;
}

/**
 * Splits text into matched and unmatched segments. Ranges are clamped to the text and may be unsorted or overlap.
 *
 * @param text Text to split.
 * @param ranges Half-open `[start, end)` ranges of the matches, e.g. from `SearchMatch.ranges`.
 * @returns Consecutive segments that join back into the text. Empty text returns no segments.
 */
export function highlightSegments(text: string, ranges: readonly SearchRange[] = []): HighlightSegment[] {
  const clamped = ranges.map(([start, end]): SearchRange => [Math.max(0, start), Math.min(text.length, end)]);
  const segments: HighlightSegment[] = [];
  let offset = 0;

  for (const [start, end] of mergeRanges(clamped)) {
    if (start > offset) {
      segments.push({ text: text.slice(offset, start), match: false });
    }
    segments.push({ text: text.slice(start, end), match: true });
    offset = end;
  }
  if (offset < text.length) {
    segments.push({ text: text.slice(offset), match: false });
  }
  return segments;
}
