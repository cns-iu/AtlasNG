import type { InjectionToken, Provider } from '@angular/core';
import type { InjectorOptions } from './utils/injector';

/**
 * An Angular injection token with methods to inject and provide its value, the shared shape of configuration tokens and
 * messages.
 *
 * `TInjected` is what {@link ProvidableToken.inject} returns, for example the value with defaults applied, and
 * `TProvided` is what {@link ProvidableToken.provide} accepts when it differs from the stored value.
 */
export interface ProvidableToken<TValue, TInjected = TValue, TProvided = TValue> {
  /** Underlying Angular injection token. */
  readonly token: InjectionToken<TValue>;
  /**
   * Injects the value from the given injector or the current injection context.
   *
   * @param options Injector to read the value from. Required outside an injection context.
   * @returns The injected value.
   */
  inject(options?: InjectorOptions): TInjected;
  /**
   * Creates a provider for the token.
   *
   * @param value Value, or a factory run in an injection context that returns it, so it can `inject()` other services.
   * @returns Provider for the token.
   */
  provide(value: TProvided | (() => TProvided)): Provider;
}
