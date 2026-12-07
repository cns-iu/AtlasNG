import { createEnvironmentInjector, EnvironmentInjector, Injector, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  injectLocalizationContext,
  LocalizationContextRegistry,
  provideLocalizationContextFactory,
  type LocalizationContext,
} from './localization-context';

describe('LocalizationContextRegistry', () => {
  let registry: LocalizationContextRegistry;

  beforeEach(() => {
    registry = TestBed.inject(LocalizationContextRegistry);
  });

  it('returns the same context for a locale', () => {
    expect(registry.get('en-US')).toBe(registry.get('en-US'));
    expect(registry.get('en-US')).not.toBe(registry.get('sv-SE'));
  });

  it('formats numbers for the locale', () => {
    const { number } = registry.get('sv-SE');

    expect(number(1000000)).toMatch(/^1\s000\s000$/);
    expect(registry.get('en-US').number(1500, { notation: 'compact' })).toBe('1.5K');
  });

  it('reuses number formats for equal options', () => {
    const { number } = registry.get('en-US');
    const { NumberFormat } = Intl;
    const spy = vi.spyOn(Intl, 'NumberFormat').mockImplementation(function (
      ...args: ConstructorParameters<typeof NumberFormat>
    ) {
      return new NumberFormat(...args);
    } as typeof NumberFormat);

    expect(number(1500, { notation: 'compact' })).toBe('1.5K');
    expect(number(2500, { notation: 'compact' })).toBe('2.5K');
    expect(number(0.5, { style: 'percent' })).toBe('50%');
    expect(spy).toHaveBeenCalledTimes(2);
    spy.mockRestore();
  });

  it('selects plural forms with the rules of the locale', () => {
    const polish = { one: 'wynik', few: 'wyniki', many: 'wyników', other: 'wyniku' };
    const { plural } = registry.get('pl');

    expect(plural(1, polish)).toBe('wynik');
    expect(plural(3, polish)).toBe('wyniki');
    expect(plural(5, polish)).toBe('wyników');
    expect(plural(3, { other: 'results' })).toBe('results');
  });
});

describe('provideLocalizationContextFactory', () => {
  it('creates contexts with the provided factory once per locale', () => {
    const factory = vi.fn((locale: string): LocalizationContext => ({
      locale,
      number: String,
      plural: (_, { other }) => other,
    }));
    TestBed.configureTestingModule({ providers: [provideLocalizationContextFactory(factory)] });
    const registry = TestBed.inject(LocalizationContextRegistry);

    expect(registry.get('sv-SE').number(1000)).toBe('1000');
    expect(registry.get('sv-SE')).toBe(registry.get('sv-SE'));
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('ignores a factory provided in a child environment injector', () => {
    const factory = vi.fn();
    const child = createEnvironmentInjector(
      [{ provide: LOCALE_ID, useValue: 'en-US' }, provideLocalizationContextFactory(factory)],
      TestBed.inject(EnvironmentInjector),
    );

    expect(injectLocalizationContext({ injector: child })).toBe(
      TestBed.inject(LocalizationContextRegistry).get('en-US'),
    );
    expect(factory).not.toHaveBeenCalled();
  });
});

describe('injectLocalizationContext', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'sv-SE' }] });
  });

  it('injects the context of the active locale', () => {
    const expected = TestBed.inject(LocalizationContextRegistry).get('sv-SE');

    expect(TestBed.runInInjectionContext(() => injectLocalizationContext())).toBe(expected);
  });

  it('injects from a given injector outside an injection context', () => {
    const expected = TestBed.inject(LocalizationContextRegistry).get('sv-SE');

    expect(injectLocalizationContext({ injector: TestBed.inject(Injector) })).toBe(expected);
  });

  it('throws outside an injection context without an injector', () => {
    expect(() => injectLocalizationContext()).toThrow();
  });
});
