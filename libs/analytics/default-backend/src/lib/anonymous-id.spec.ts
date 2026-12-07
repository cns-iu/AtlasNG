import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import {
  ANONYMOUS_ID_KEY,
  ANONYMOUS_ID_STORAGE_KEY,
  ANONYMOUS_ID_STORAGE_KEYS,
  generateAnonymousId,
} from './anonymous-id';

describe('generateAnonymousId', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns a 32 character lowercase hexadecimal string', () => {
    expect(generateAnonymousId()).toMatch(/^[0-9a-f]{32}$/);
  });

  it('returns a different ID on each call', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateAnonymousId()));

    expect(ids.size).toBe(100);
  });

  it('fills 16 bytes with crypto.getRandomValues', () => {
    const spy = vi.spyOn(crypto, 'getRandomValues');

    generateAnonymousId();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toBeInstanceOf(Uint8Array);
    expect((spy.mock.calls[0][0] as Uint8Array).length).toBe(16);
  });

  it('zero-pads every byte to two hex digits', () => {
    vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
      (array as Uint8Array).set([0, 1, 15, 16, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10]);
      return array;
    });

    expect(generateAnonymousId()).toBe('00010f10ff000000000000000000000a');
  });

  it('does not depend on crypto.randomUUID', () => {
    vi.spyOn(crypto, 'randomUUID').mockImplementation(() => {
      throw new Error('randomUUID is unavailable outside secure contexts');
    });

    expect(generateAnonymousId()).toMatch(/^[0-9a-f]{32}$/);
  });
});

describe('ANONYMOUS_ID_STORAGE_KEYS', () => {
  it('registers the anonymous ID under the statistics category with generateAnonymousId', () => {
    expect(ANONYMOUS_ID_STORAGE_KEYS[ANONYMOUS_ID_KEY]).toEqual({
      key: ANONYMOUS_ID_STORAGE_KEY,
      category: AnalyticsEventCategory.Statistics,
      generate: generateAnonymousId,
    });
  });
});
