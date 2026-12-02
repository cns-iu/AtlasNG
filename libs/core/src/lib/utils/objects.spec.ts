import { mergeDefined } from './objects';

describe('mergeDefined', () => {
  it('replaces base values with defined overrides', () => {
    expect(mergeDefined({ a: 1, b: 2 }, { b: 3 })).toEqual({ a: 1, b: 3 });
  });

  it('keeps base values for undefined overrides', () => {
    expect(mergeDefined({ a: 1, b: 2 }, { a: undefined })).toEqual({ a: 1, b: 2 });
  });

  it('returns a copy of the base without overrides', () => {
    const base = { a: 1 };
    const result = mergeDefined(base, null);

    expect(result).toEqual(base);
    expect(result).not.toBe(base);
  });

  it('does not mutate the base', () => {
    const base = { a: 1 };
    mergeDefined(base, { a: 2 });

    expect(base).toEqual({ a: 1 });
  });
});
