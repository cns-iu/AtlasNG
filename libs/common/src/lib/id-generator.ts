import { APP_ID, inject, isDevMode, makeStateKey, Service, TransferState } from '@angular/core';
import { createConfigurationToken, type } from '@atlasng/core';
import type { CamelCase } from 'type-fest';

/**
 * Configures how IDs are composed by {@link IdGenerator}.
 */
export interface IdGeneratorConfig {
  /**
   * An infix to include in generated IDs.
   * If `true`, a random hexadecimal infix will be used. With server-side rendering, the server's infix
   * is transferred to the browser so that hydrated IDs match.
   * If `false`, no infix will be included.
   */
  infix?: string | boolean;
}

/** Configuration token for {@link IdGenerator}. */
export const ID_GENERATOR_CONFIG = createConfigurationToken({
  name: 'ID_GENERATOR_CONFIG',
  config: type<IdGeneratorConfig>(),
  defaults: () => ({
    // Enabled by default in production builds
    infix: !isDevMode(),
  }),
});

/** Transfer state key of the random infix generated on the server. */
const RANDOM_INFIX_KEY = makeStateKey<string>('atlasng-id-generator-infix');

/** Matches the words of a kebab-case, snake_case, or camelCase string, splitting uppercase runs like `XMLHttp`. */
const WORD_PATTERN = /[A-Z]+(?![a-z])|[A-Z]?[a-z0-9]+/g;

/**
 * Converts a string to camelCase at runtime, matching type-fest's {@link CamelCase} with default options.
 * Supports kebab-case, snake_case, and camelCase input.
 *
 * @param value String to convert.
 * @returns The camelCased string.
 */
function camelCase<S extends string>(value: S): CamelCase<S> {
  const words = value.match(WORD_PATTERN) ?? [];
  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      return index === 0 ? lower : lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join('') as CamelCase<S>;
}

/**
 * Provides the {@link IdGeneratorConfig} for the application.
 *
 * @param config Configuration values to provide.
 * @returns Provider for the configuration.
 */
export const provideIdGeneratorConfig = ID_GENERATOR_CONFIG.provide;

/**
 * Generates stable, incrementing DOM-safe IDs.
 */
@Service()
export class IdGenerator {
  /** Configuration for the ID generator. */
  readonly #config = ID_GENERATOR_CONFIG.inject();

  /** Angular application ID. */
  readonly #appId = inject(APP_ID);

  /** Transfer state carrying the random infix from the server to the browser. */
  readonly #transferState = inject(TransferState);

  /** Infix for the ID generator or `false` when disabled. */
  readonly #infix = this.#config.infix === true ? this.#getRandomInfix() : this.#config.infix;

  /** Monotonic counter that guarantees uniqueness within this service instance. */
  #counter = 0;

  /**
   * Builds a unique ID using the provided prefix and generator configuration.
   *
   * @param prefix Prefix for the ID.
   * @param suffix Optional suffix appended after the counter value.
   * @returns A hyphen-delimited identifier.
   */
  getId(prefix: string, suffix?: string): string {
    return this.#composeId(prefix, suffix, this.#counter++);
  }

  /**
   * Builds a set of related IDs that share one counter value, keyed by the camelCased suffix.
   * Suffixes may be kebab-case, snake_case, or camelCase; use the record overload for other forms.
   *
   * @example
   * ```ts
   * inject(IdGenerator).getIds('ang-card', ['label', 'help-text']);
   * // { label: 'ang-card-0-label', helpText: 'ang-card-0-help-text' }
   * ```
   *
   * @param prefix Prefix for the IDs.
   * @param suffixes Suffixes appended to each ID.
   * @returns The IDs keyed by camelCased suffix.
   */
  getIds<const S extends string>(prefix: string, suffixes: readonly S[]): Record<CamelCase<S>, string>;

  /**
   * Builds a set of related IDs that share one counter value, keyed like the given record.
   *
   * @example
   * ```ts
   * inject(IdGenerator).getIds('ang-card', { title: 'heading' });
   * // { title: 'ang-card-0-heading' }
   * ```
   *
   * @param prefix Prefix for the IDs.
   * @param suffixes Suffix appended to the ID for each key.
   * @returns The IDs keyed like `suffixes`.
   */
  getIds<K extends string>(prefix: string, suffixes: Record<K, string>): Record<K, string>;

  /**
   * Implements the {@link IdGenerator.getIds} overloads.
   *
   * @param prefix Prefix for the IDs.
   * @param suffixes Suffix list or record of suffixes by key.
   * @returns The IDs keyed by camelCased suffix or record key.
   */
  getIds(prefix: string, suffixes: readonly string[] | Record<string, string>): Record<string, string> {
    const counter = this.#counter++;
    const entries = Array.isArray(suffixes)
      ? suffixes.map((suffix) => [camelCase(suffix), suffix])
      : Object.entries(suffixes);

    return Object.fromEntries(entries.map(([key, suffix]) => [key, this.#composeId(prefix, suffix, counter)]));
  }

  /**
   * Joins the prefix, non-default application ID, infix, counter value, and suffix into an ID.
   *
   * @param prefix Prefix for the ID.
   * @param suffix Suffix appended after the counter value, if any.
   * @param counter Counter value for the ID.
   * @returns A hyphen-delimited identifier.
   */
  #composeId(prefix: string, suffix: string | undefined, counter: number): string {
    const parts = [prefix];

    if (this.#appId !== 'ng') {
      parts.push(this.#appId);
    }
    if (this.#infix) {
      parts.push(this.#infix);
    }

    parts.push(`${counter}`);
    if (suffix) {
      parts.push(suffix);
    }

    return parts.join('-');
  }

  /**
   * Reuses the random infix transferred from the server, or creates a new one and stores it for transfer.
   * Transfer state is scoped by application ID, so applications on the same page keep separate infixes.
   *
   * @returns A random hexadecimal infix.
   */
  #getRandomInfix(): string {
    const RANDOM_INFIX_MAX = 0xffffff;
    const length = RANDOM_INFIX_MAX.toString(16).length;
    const infix =
      this.#transferState.get(RANDOM_INFIX_KEY, null) ??
      Math.floor(RANDOM_INFIX_MAX * Math.random())
        .toString(16)
        .padStart(length, '0');

    this.#transferState.set(RANDOM_INFIX_KEY, infix);
    return infix;
  }
}
