import { InjectionToken, signal, type Provider, type Signal } from '@angular/core';
import { resolveInjector, type InjectorOptions } from '../utils/injector';
import { mergeDefined, type PartialWithUndefined } from '../utils/objects';
import type { ProvidableToken } from '../utils/providable-token';
import { provideMerged, type MessageSource } from './message-source';

/** Messages of a library bundle: for each component key, the messages that replace its defaults. */
export type BundleMessages<TRegistry> = {
  readonly [K in keyof TRegistry]?: PartialWithUndefined<TRegistry[K]> | undefined;
};

/** Options of {@link createMessageBundle}. */
export interface MessageBundleOptions {
  /** Name of the underlying Angular injection token. */
  name: string;
}

/**
 * Messages of every component of a library, keyed by component and provided as a whole, for example a locale pack.
 *
 * {@link ProvidableToken.inject} returns a signal of the provided messages merged over those of parent injectors, empty
 * when none are provided. {@link ProvidableToken.provide} accepts the messages, a signal of them, or a factory run in an
 * injection context that returns either; each component's messages are merged over the ones provided by a parent
 * injector, so a nested provider only sets the text it changes.
 */
export type MessageBundle<TRegistry> = ProvidableToken<
  Signal<BundleMessages<TRegistry>>,
  Signal<BundleMessages<TRegistry>>,
  BundleMessages<TRegistry> | Signal<BundleMessages<TRegistry>>
>;

/** Signal of an empty bundle, injected when no bundle messages are provided. */
const EMPTY_BUNDLE = signal({}).asReadonly();

/**
 * Creates a {@link MessageBundle} for the messages of every component of a library. Declare the registry as an empty
 * interface in the bundle's entry point and let each component entry point add its messages with declaration merging,
 * so the bundle does not import component code.
 *
 * @example
 * ```ts
 * // my-lib/i18n
 * export interface MyLibMessages {}
 * export const MY_LIB_MESSAGES = createMessageBundle<MyLibMessages>({ name: 'MY_LIB_MESSAGES' });
 *
 * // my-lib/greeting
 * declare module '@my-org/my-lib/i18n' {
 *   interface MyLibMessages {
 *     greeting: GreetingMessages;
 *   }
 * }
 * ```
 *
 * @param options Name of the token.
 * @returns The bundle.
 */
export function createMessageBundle<TRegistry>(options: MessageBundleOptions): MessageBundle<TRegistry> {
  return new MessageBundleImpl<TRegistry>(options.name);
}

/**
 * Implementation of {@link MessageBundle}. Methods are arrow functions so they can be passed around unbound.
 */
class MessageBundleImpl<TRegistry> implements MessageBundle<TRegistry> {
  /** Underlying Angular injection token. */
  readonly token: InjectionToken<Signal<BundleMessages<TRegistry>>>;

  /**
   * Creates the bundle.
   *
   * @param name Name of the underlying Angular injection token.
   */
  constructor(name: string) {
    this.token = new InjectionToken(name);
  }

  /**
   * Injects the bundle's messages.
   *
   * @param options Injector to read the messages from. Required outside an injection context.
   * @returns Signal of the messages, empty when none are provided.
   */
  readonly inject = (options?: InjectorOptions): Signal<BundleMessages<TRegistry>> => {
    const bundle = resolveInjector(this.inject, options).get(this.token, null);
    return bundle ?? (EMPTY_BUNDLE as Signal<BundleMessages<TRegistry>>);
  };

  /**
   * Creates a provider for messages merged over the parent's, component by component.
   *
   * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
   * @returns Provider for the messages.
   */
  readonly provide = (messages: MessageSource<BundleMessages<TRegistry>>): Provider =>
    provideMerged(this.token, messages, mergeBundles);
}

/**
 * Merges the messages of a bundle over a parent bundle, component by component.
 *
 * @param parent Messages provided by a parent injector.
 * @param own Messages that take precedence.
 * @returns The merged messages.
 */
function mergeBundles<T extends object>(parent: T, own: T): T {
  const result = { ...parent } as Record<string, object | undefined>;
  for (const [key, messages] of Object.entries(own) as [string, object | undefined][]) {
    result[key] = mergeDefined(result[key] ?? {}, messages);
  }

  return result as T;
}
