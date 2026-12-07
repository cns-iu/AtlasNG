import { mapObject, mergeDefined, mergeDefinedIf, shallowEqual } from './objects';

describe('mergeDefined', () => {
  it('replaces base values with defined overrides', () => {
    expect(mergeDefined({ a: 1, b: 2 }, { b: 3 })).toEqual({ a: 1, b: 3 });
  });

  it('keeps base values for undefined overrides', () => {
    expect(mergeDefined({ a: 1, b: 2 }, { a: undefined })).toEqual({ a: 1, b: 2 });
  });

  it('ignores inherited override keys', () => {
    const overrides = Object.create({ b: 3 }) as { b?: number };

    expect(mergeDefined({ a: 1, b: 2 }, overrides)).toEqual({ a: 1, b: 2 });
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

describe('shallowEqual', () => {
  it('compares own values with Object.is', () => {
    const fn = () => 'a';

    expect(shallowEqual({ a: 1, fn }, { a: 1, fn })).toBe(true);
    expect(shallowEqual({ a: NaN }, { a: NaN })).toBe(true);
    expect(shallowEqual({ fn }, { fn: () => 'a' })).toBe(false);
  });

  it('detects different keys', () => {
    expect(shallowEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(shallowEqual({ a: undefined }, { b: undefined })).toBe(false);
  });
});

describe('mapObject', () => {
  it('maps values with their keys', () => {
    expect(mapObject({ a: 1, b: 2 }, (value, key) => `${key}${value * 2}`)).toEqual({ a: 'a2', b: 'b4' });
  });
});

describe('mergeDefinedIf', () => {
  it('merges defined values in order, keeping accepted keys', () => {
    const result = mergeDefinedIf<Record<string, number>>(
      [{ a: 1, b: 2, c: 3 }, undefined, { a: 10, b: undefined as unknown as number, d: 4 }],
      (_, key) => key !== 'c',
    );

    expect(result).toEqual({ a: 10, b: 2, d: 4 });
  });

  it('passes values to the predicate', () => {
    expect(mergeDefinedIf<Record<string, number>>([{ a: 1, b: 2 }], (value) => value > 1)).toEqual({ b: 2 });
  });
});
