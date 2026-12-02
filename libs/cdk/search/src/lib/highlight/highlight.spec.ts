import { highlightSegments } from './highlight';

describe('highlightSegments', () => {
  it('splits text into matched and unmatched segments', () => {
    expect(
      highlightSegments('Left Kidney', [
        [5, 8],
        [0, 2],
      ]),
    ).toEqual([
      { text: 'Le', match: true },
      { text: 'ft ', match: false },
      { text: 'Kid', match: true },
      { text: 'ney', match: false },
    ]);
  });

  it('clamps, merges, and drops ranges', () => {
    expect(
      highlightSegments('Heart', [
        [-2, 2],
        [1, 3],
        [4, 9],
        [3, 3],
      ]),
    ).toEqual([
      { text: 'Hea', match: true },
      { text: 'r', match: false },
      { text: 't', match: true },
    ]);
  });

  it('returns the whole text without ranges and nothing for empty text', () => {
    expect(highlightSegments('Heart')).toEqual([{ text: 'Heart', match: false }]);
    expect(highlightSegments('', [[0, 1]])).toEqual([]);
  });
});
