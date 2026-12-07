import {
  EnvironmentProviders,
  inject,
  InjectionToken,
  LOCALE_ID,
  makeEnvironmentProviders,
  Service,
} from '@angular/core';
import { Simplify } from 'type-fest';
import { InjectorOptions, resolveInjector } from '../utils/injector';

/** Plural forms of a text, keyed by CLDR plural category. `other` is required as the fallback. */
export type PluralForms = Simplify<Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }>;

/** Locale-aware helpers passed to every {@link LocalizedMessage}. */
export interface LocalizationContext {
  /** Locale the helpers format for. */
  readonly locale: string;
  /**
   * Formats a number for the locale with `Intl.NumberFormat`.
   *
   * @param value Number to format.
   * @param options Formatting options, for example `{ notation: 'compact' }`.
   * @returns The formatted number.
   */
  number(value: number, options?: Intl.NumberFormatOptions): string;
  /**
   * Selects the plural form of a text for a count with `Intl.PluralRules`.
   *
   * @param count Count that selects the form.
   * @param forms Forms by plural category. Categories without a form fall back to `other`.
   * @returns The selected form.
   */
  plural(count: number, forms: PluralForms): string;
}

/** Factory that creates the {@link LocalizationContext} of a locale. Defaults to the built-in context. */
const LOCALIZATION_CONTEXT_FACTORY = new InjectionToken<(locale: string) => LocalizationContext>(
  'LOCALIZATION_CONTEXT_FACTORY',
  {
    providedIn: 'root',
    factory: () => (locale) => new LocalizationContextImpl(locale),
  },
);

/**
 * Caches the {@link LocalizationContext} of each locale, created with the root factory, so each locale creates its
 * formatters once per application.
 */
@Service()
export class LocalizationContextRegistry {
  /** Factory that creates contexts. */
  readonly #factory = inject(LOCALIZATION_CONTEXT_FACTORY);
  /** Created contexts by locale. */
  readonly #contexts = new Map<string, LocalizationContext>();

  /**
   * Returns the context of a locale, creating it on first use.
   *
   * @param locale Locale to format for.
   * @returns The localization context.
   */
  get(locale: string): LocalizationContext {
    let context = this.#contexts.get(locale);
    if (!context) {
      context = this.#factory(locale);
      this.#contexts.set(locale, context);
    }

    return context;
  }
}

/**
 * Provides a factory that creates the {@link LocalizationContext} of a locale, for example to add helpers or change how
 * numbers are formatted. Provide it in the application providers: contexts are cached at the root, so a factory provided
 * in a route's providers is ignored.
 *
 * @param factory Creates the context of a locale.
 * @returns Environment providers for the factory.
 */
export function provideLocalizationContextFactory(
  factory: (locale: string) => LocalizationContext,
): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: LOCALIZATION_CONTEXT_FACTORY, useValue: factory }]);
}

/**
 * Injects the localization context of the active `LOCALE_ID`.
 *
 * @param options Injector to read the locale from. Required outside an injection context.
 * @returns The localization context.
 * @throws If no injector is given outside an injection context.
 */
export function injectLocalizationContext(options?: InjectorOptions): LocalizationContext {
  const injector = resolveInjector(injectLocalizationContext, options);
  const locale = injector.get(LOCALE_ID);
  const registry = injector.get(LocalizationContextRegistry);
  return registry.get(locale);
}

/**
 * {@link LocalizationContext} of a locale. Creates its default formatters once, so instances are cached per locale by
 * {@link LocalizationContextRegistry}. Methods are arrow functions so messages can destructure them from the context.
 */
class LocalizationContextImpl implements LocalizationContext {
  /** Number format of the locale without options. */
  readonly #numberFormat: Intl.NumberFormat;
  /** Number formats of the locale by serialized options. */
  readonly #numberFormats = new Map<string, Intl.NumberFormat>();
  /** Plural rules of the locale. */
  readonly #pluralRules: Intl.PluralRules;

  /**
   * Creates the context and the default formatters of a locale.
   *
   * @param locale Locale to format for.
   */
  constructor(readonly locale: string) {
    this.#numberFormat = new Intl.NumberFormat(locale);
    this.#pluralRules = new Intl.PluralRules(locale);
  }

  /**
   * Formats a number for the locale. Formats with options are created once per distinct options and cached.
   *
   * @param value Number to format.
   * @param options Formatting options, for example `{ notation: 'compact' }`.
   * @returns The formatted number.
   */
  readonly number = (value: number, options?: Intl.NumberFormatOptions): string => {
    const format = options ? this.#numberFormatFor(options) : this.#numberFormat;
    return format.format(value);
  };

  /**
   * Selects the plural form of a text for a count.
   *
   * @param count Count that selects the form.
   * @param forms Forms by plural category. Categories without a form fall back to `other`.
   * @returns The selected form.
   */
  readonly plural = (count: number, forms: PluralForms): string => {
    return forms[this.#pluralRules.select(count)] ?? forms.other;
  };

  /**
   * Returns the cached number format for options, creating it on first use.
   *
   * @param options Formatting options.
   * @returns The number format.
   */
  #numberFormatFor(options: Intl.NumberFormatOptions): Intl.NumberFormat {
    const key = JSON.stringify(options);
    let format = this.#numberFormats.get(key);
    if (!format) {
      format = new Intl.NumberFormat(this.locale, options);
      this.#numberFormats.set(key, format);
    }

    return format;
  }
}
