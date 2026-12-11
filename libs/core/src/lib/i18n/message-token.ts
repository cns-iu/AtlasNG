import { computed, InjectionToken, type Provider, type Signal } from '@angular/core';
import { resolveInjector, type InjectorOptions } from '../utils/injector';
import { mergeDefined, type PartialWithUndefined } from '../utils/objects';
import type { ProvidableToken } from '../utils/providable-token';
import type { MessageBundle } from './message-bundle';
import { provideMerged, type MessageSource } from './message-source';

/** Options of {@link createMessageToken}. */
export interface MessageTokenOptions<TRegistry, TKey extends keyof TRegistry> {
  /** Name of the underlying Angular injection token. */
  name: string;
  /** Bundle of the library the component belongs to. */
  bundle: MessageBundle<TRegistry>;
  /** Key of the component's messages in the bundle. */
  key: TKey;
  /** Default messages, usually in English. Every key needs one, including keys the interface declares optional. */
  defaults: Required<TRegistry[TKey]>;
}

/**
 * Messages of one component, with its defaults and the entry it reads from a {@link MessageBundle}.
 *
 * Messages resolve, from lowest to highest precedence, from the defaults, the bundle entry, and the providers of this
 * token. {@link ProvidableToken.inject} returns a signal of the merged messages. {@link ProvidableToken.provide} accepts
 * messages that take precedence over the bundle, as a {@link MessageSource}; nested providers merge over their
 * parent's.
 */
export interface MessageToken<TMessages> extends ProvidableToken<
  Signal<PartialWithUndefined<TMessages>>,
  Signal<TMessages>,
  PartialWithUndefined<TMessages> | Signal<PartialWithUndefined<TMessages>>
> {
  /** Every message key, taken from the defaults. Overrides of other keys are ignored. */
  readonly keys: readonly (keyof TMessages)[];
}

/**
 * Creates a {@link MessageToken} for the messages of one component.
 *
 * @example
 * ```ts
 * export const GREETING_MESSAGES = createMessageToken({
 *   name: 'GREETING_MESSAGES',
 *   bundle: MY_LIB_MESSAGES,
 *   key: 'greeting',
 *   defaults: { hello: 'Hello', count: ({ count }, { number }) => `${number(count)} visitors` },
 * });
 * ```
 *
 * @param options Name, bundle, bundle key, and defaults of the messages.
 * @returns The token.
 */
export function createMessageToken<TRegistry, const TKey extends keyof TRegistry>(
  options: MessageTokenOptions<TRegistry, TKey>,
): MessageToken<TRegistry[TKey]> {
  return new MessageTokenImpl(options);
}

/**
 * Implementation of {@link MessageToken}. Methods are arrow functions so they can be passed around unbound.
 */
class MessageTokenImpl<TRegistry, TKey extends keyof TRegistry> implements MessageToken<TRegistry[TKey]> {
  /** Underlying Angular injection token. */
  readonly token: InjectionToken<Signal<PartialWithUndefined<TRegistry[TKey]>>>;
  /** Every message key, taken from the defaults. */
  readonly keys: readonly (keyof TRegistry[TKey])[];
  /** Name, bundle, bundle key, and defaults of the messages. */
  readonly #options: MessageTokenOptions<TRegistry, TKey>;

  /**
   * Creates the token.
   *
   * @param options Name, bundle, bundle key, and defaults of the messages.
   */
  constructor(options: MessageTokenOptions<TRegistry, TKey>) {
    this.token = new InjectionToken(options.name);
    this.keys = Object.keys(options.defaults) as (keyof TRegistry[TKey])[];
    this.#options = options;
  }

  /**
   * Injects the defaults, the bundle entry, and the provided messages, merged in that order.
   *
   * @param options Injector to read the messages from. Required outside an injection context.
   * @returns Signal of the messages.
   */
  readonly inject = (options?: InjectorOptions): Signal<TRegistry[TKey]> => {
    const { bundle, key, defaults } = this.#options;
    const injector = resolveInjector(this.inject, options);
    const bundled = bundle.inject({ injector });
    const provided = injector.get(this.token, null);

    return computed(() => {
      const base = mergeDefined(defaults as object, bundled()[key]);
      return mergeDefined(base, provided?.()) as TRegistry[TKey];
    });
  };

  /**
   * Creates a provider for messages merged over the parent's.
   *
   * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
   * @returns Provider for the messages.
   */
  readonly provide = (messages: MessageSource<PartialWithUndefined<TRegistry[TKey]>>): Provider =>
    provideMerged(this.token, messages, mergeDefined);
}
