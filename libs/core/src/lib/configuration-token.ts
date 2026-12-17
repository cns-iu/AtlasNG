import { inject, InjectionToken, Provider, runInInjectionContext } from '@angular/core';
import { Simplify } from 'type-fest';
import type { ProvidableToken } from './utils/providable-token';
import { InjectorOptions, resolveInjector } from './utils/injector';
import { mergeDefined } from './utils/objects';

/**
 * Resolves a configuration type by requiring the properties supplied by its defaults.
 */
export type ConfigurationWithDefaults<TConfig extends object, TDefaults extends Partial<TConfig>> = Simplify<
  Readonly<Omit<TConfig, keyof TDefaults> & Required<Pick<TConfig, keyof TDefaults & keyof TConfig>>>
>;

/**
 * A configuration as passed to {@link ConfigurationToken.provide}. Optional properties may be `undefined`, which keeps
 * the default or, for an inheriting token, the parent's value.
 */
export type ProvidedConfiguration<TConfig extends object> = {
  [K in keyof TConfig]: TConfig[K] | (object extends Pick<TConfig, K> ? undefined : never);
};

/**
 * Options used to create a {@link ConfigurationToken}.
 */
export interface ConfigurationTokenOptions<TConfig extends object, TDefaults extends Partial<TConfig>> {
  /** Name for the underlying Angular injection token. */
  name: string;
  /** Type witness for the complete configuration shape. */
  config: TConfig;
  /** Factory for the default configuration subset. Runs in the injection context of the injector being read. */
  defaults: () => TDefaults;
  /**
   * Whether a provided configuration is merged over the configuration provided by a parent injector, so that a nested
   * provider only sets the properties it changes. Defaults to `false`: a provided configuration replaces its parent's.
   */
  inherit?: boolean;
}

/**
 * An Angular configuration token with methods for injection and provisioning. {@link ProvidableToken.inject} returns
 * the configuration with defaults applied, and {@link ProvidableToken.provide} accepts the configuration or a factory
 * that runs in an injection context, so it can `inject()` other services.
 */
export type ConfigurationToken<TConfig extends object, TDefaults extends Partial<TConfig>> = ProvidableToken<
  ProvidedConfiguration<TConfig>,
  ConfigurationWithDefaults<TConfig, TDefaults>
>;

/**
 * Resolves the configuration type a {@link ConfigurationToken} injects, i.e. its configuration with the defaulted
 * properties required.
 *
 * @example
 * ```ts
 * const config: ConfigurationOf<typeof MY_CONFIG> = MY_CONFIG.inject();
 * ```
 */
export type ConfigurationOf<TToken extends ConfigurationToken<object, object>> = ReturnType<TToken['inject']>;

/**
 * Produces a type witness for APIs that need a generic type inferred from a value.
 *
 * The returned value is only intended for type inference and must not be read at runtime.
 *
 * @returns An undefined runtime value typed as {@link T}.
 */
export function type<T>(): T {
  return undefined as T;
}

/**
 * Creates an Angular configuration token with inferred defaults.
 *
 * @param options Token name, complete configuration type witness, and defaults factory.
 * @returns Configuration token with methods for injection and provisioning.
 */
export function createConfigurationToken<TConfig extends object, const TDefaults extends Partial<TConfig>>(
  options: ConfigurationTokenOptions<TConfig, TDefaults>,
): ConfigurationToken<TConfig, TDefaults> {
  return new ConfigurationTokenImpl(options);
}

/**
 * Implementation of {@link ConfigurationToken}. Methods are arrow functions so they can be passed around unbound.
 */
class ConfigurationTokenImpl<TConfig extends object, TDefaults extends Partial<TConfig>> implements ConfigurationToken<
  TConfig,
  TDefaults
> {
  /** Underlying Angular injection token. */
  readonly token: InjectionToken<ProvidedConfiguration<TConfig>>;
  /** Options the token was created with. */
  readonly #options: ConfigurationTokenOptions<TConfig, TDefaults>;

  /**
   * Creates the token.
   *
   * @param options Token name, complete configuration type witness, and defaults factory.
   */
  constructor(options: ConfigurationTokenOptions<TConfig, TDefaults>) {
    this.token = new InjectionToken<ProvidedConfiguration<TConfig>>(options.name);
    this.#options = options;
  }

  /**
   * Injects and resolves the configuration associated with this token.
   *
   * @param options Injector to read the configuration from. Required outside an injection context.
   * @returns The configuration with defaults applied.
   */
  readonly inject = (options?: InjectorOptions): ConfigurationWithDefaults<TConfig, TDefaults> => {
    const injector = resolveInjector(this.inject, options);
    const config = injector.get(this.token, null);
    const defaults = runInInjectionContext(injector, this.#options.defaults);
    return mergeDefined<Partial<TConfig>>(defaults, config) as ConfigurationWithDefaults<TConfig, TDefaults>;
  };

  /**
   * Creates a provider for this token.
   *
   * @param config Configuration, or a factory run in an injection context that returns it.
   * @returns Provider for the token.
   */
  readonly provide = (config: ProvidedConfiguration<TConfig> | (() => ProvidedConfiguration<TConfig>)): Provider => {
    const { token } = this;
    let resolveConfig = typeof config === 'function' ? config : () => config;

    if (this.#options.inherit) {
      resolveConfig = this.#resolveWithParentConfig.bind(this, resolveConfig);
    }

    return { provide: token, useFactory: resolveConfig };
  };

  /**
   * Injects the parent configuration and merges it with the given configuration.
   *
   * @param config Factory that returns the configuration to merge with the parent.
   * @returns The merged configuration.
   */
  #resolveWithParentConfig(config: () => ProvidedConfiguration<TConfig>): ProvidedConfiguration<TConfig> {
    const parentConfig = inject(this.token, { optional: true, skipSelf: true });
    return mergeDefined<Partial<ProvidedConfiguration<TConfig>>>(
      parentConfig ?? {},
      config(),
    ) as ProvidedConfiguration<TConfig>;
  }
}
