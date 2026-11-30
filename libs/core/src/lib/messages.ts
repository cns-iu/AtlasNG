import { computed, inject, InjectionToken, isSignal, signal, type Provider, type Signal } from '@angular/core';
import { mergeDefined } from './configuration-token';
import { injectLocalizationContext, type LocalizedMessage, type LocalizedText } from './localization';
import type { ProvidableToken } from './providable-token';
import { resolveInjector, type InjectorOptions } from './utils/injector';
import type { SignalLike } from './utils/signals';

/**
 * Messages given to a `provide` function: the messages, a signal of them, or a factory that runs in an injection
 * context and returns either. Provide a signal, for example one created with `toSignal` from a translation library, to
 * change the text at runtime.
 */
export type MessagesSource<TMessages> = TMessages | Signal<TMessages> | (() => TMessages | Signal<TMessages>);

/** Messages of a library bundle: for each component key, the messages that replace its defaults. */
export type PartialMessagesBundle<TRegistry> = { readonly [K in keyof TRegistry]?: Partial<TRegistry[K]> };

/**
 * Messages of every component of a library, keyed by component and provided as a whole, for example a locale pack.
 *
 * {@link ProvidableToken.inject} returns a signal of the provided messages merged over those of parent injectors, empty
 * when none are provided. {@link ProvidableToken.provide} accepts the messages, a signal of them, or a factory run in an
 * injection context that returns either; each component's messages are merged over the ones provided by a parent
 * injector, so a nested provider only sets the text it changes.
 */
export type MessagesBundle<TRegistry> = ProvidableToken<
  Signal<PartialMessagesBundle<TRegistry>>,
  Signal<PartialMessagesBundle<TRegistry>>,
  PartialMessagesBundle<TRegistry> | Signal<PartialMessagesBundle<TRegistry>>
>;

/** Options of {@link createMessagesBundle}. */
export interface MessagesBundleOptions {
  /** Name of the underlying Angular injection token. */
  name: string;
}

/**
 * Messages of one component, with its defaults and the entry it reads from a {@link MessagesBundle}.
 *
 * Messages resolve, from lowest to highest precedence, from the defaults, the bundle entry, and the providers of this
 * token. {@link ProvidableToken.inject} returns a signal of the merged messages. {@link ProvidableToken.provide} accepts
 * messages that take precedence over the bundle, as a {@link MessagesSource}; nested providers merge over their
 * parent's.
 */
export type MessagesToken<TMessages> = ProvidableToken<
  Signal<Partial<TMessages>>,
  Signal<TMessages>,
  Partial<TMessages> | Signal<Partial<TMessages>>
>;

/** Options of {@link createMessagesToken}. */
export interface MessagesTokenOptions<TRegistry, TKey extends keyof TRegistry> {
  /** Name of the underlying Angular injection token. */
  name: string;
  /** Bundle of the library the component belongs to. */
  bundle: MessagesBundle<TRegistry>;
  /** Key of the component's messages in the bundle. */
  key: TKey;
  /** Default messages, usually in English. */
  defaults: TRegistry[TKey];
}

/** Keys of a messages object whose values are {@link LocalizedMessage}s, which need parameters. */
export type MessageKeys<TMessages> = {
  [K in keyof TMessages]-?: NonNullable<TMessages[K]> extends LocalizedText ? never : K;
}[keyof TMessages];

/** Parameters of a {@link LocalizedMessage}. */
export type MessageParams<TMessage> = NonNullable<TMessage> extends LocalizedMessage<infer TParams> ? TParams : never;

/** Messages resolved by {@link injectMessages}: one string per key that is not excluded. */
export type ResolvedMessages<TMessages, TExclude extends keyof TMessages = never> = {
  readonly [K in Exclude<keyof TMessages, TExclude>]-?: undefined extends TMessages[K] ? string | undefined : string;
};

/** Options of {@link injectMessages}. */
export interface InjectMessagesOptions<TMessages, TExclude extends keyof TMessages = never> extends InjectorOptions {
  /**
   * Messages of this instance, such as a component's `messages` input. They take precedence over provided messages.
   * `undefined` values are ignored.
   */
  overrides?: SignalLike<Partial<TMessages> | undefined>;
  /** Parameters of each {@link LocalizedMessage} that is not excluded. Signals they read are tracked. */
  params?: { [K in Exclude<MessageKeys<TMessages>, TExclude>]: () => MessageParams<TMessages[K]> };
  /** Keys to leave out of the result, for example to resolve them separately with `computedMessage`. */
  exclude?: readonly TExclude[];
}

/**
 * Arguments after the token of {@link injectMessages}. The options, with `params`, are required when a message that is
 * not excluded needs parameters.
 */
export type InjectMessagesArgs<TMessages, TExclude extends keyof TMessages> = [
  Exclude<MessageKeys<TMessages>, TExclude>,
] extends [never]
  ? [options?: InjectMessagesOptions<TMessages, TExclude>]
  : [
      options: InjectMessagesOptions<TMessages, TExclude> &
        Required<Pick<InjectMessagesOptions<TMessages, TExclude>, 'params'>>,
    ];

/** Signal of an empty bundle, injected when no bundle messages are provided. */
const EMPTY_BUNDLE = signal({}).asReadonly();

/**
 * Creates a {@link MessagesBundle} for the messages of every component of a library. Declare the registry as an empty
 * interface in the bundle's entry point and let each component entry point add its messages with declaration merging,
 * so the bundle does not import component code.
 *
 * @example
 * ```ts
 * // my-lib/i18n
 * export interface MyLibMessages {}
 * export const MY_LIB_MESSAGES = createMessagesBundle<MyLibMessages>({ name: 'MY_LIB_MESSAGES' });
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
export function createMessagesBundle<TRegistry>(options: MessagesBundleOptions): MessagesBundle<TRegistry> {
  return new MessagesBundleImpl<TRegistry>(options.name);
}

/**
 * Creates a {@link MessagesToken} for the messages of one component.
 *
 * @example
 * ```ts
 * export const GREETING_MESSAGES = createMessagesToken({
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
export function createMessagesToken<TRegistry, const TKey extends keyof TRegistry>(
  options: MessagesTokenOptions<TRegistry, TKey>,
): MessagesToken<TRegistry[TKey]> {
  return new MessagesTokenImpl(options);
}

/**
 * Injects the messages of a {@link MessagesToken} and resolves them to strings in a single signal, so a component needs
 * one field for all its text. Messages resolve, from lowest to highest precedence, from the token's defaults, the
 * library bundle, the token's providers, and the `overrides`.
 *
 * Every key is recomputed when any override, parameter, or signal read by a text changes. Exclude frequently changing
 * messages and resolve them separately with `computedMessage` when that matters.
 *
 * @example
 * ```ts
 * readonly messages = input<Partial<ResultsIndicatorMessages>>({});
 *
 * protected readonly text = injectMessages(RESULTS_INDICATOR_MESSAGES, {
 *   overrides: this.messages,
 *   params: { text: () => ({ value: this.value(), total: this.total() }) },
 * });
 * ```
 *
 * @param token Token of the messages.
 * @param args Options: overrides, parameters, excluded keys, and an injector. Required when messages need parameters.
 * @returns Signal of the resolved strings.
 * @throws If no injector is given outside an injection context.
 */
export function injectMessages<TMessages, const TExclude extends keyof TMessages = never>(
  token: MessagesToken<TMessages>,
  ...args: InjectMessagesArgs<TMessages, TExclude>
): Signal<ResolvedMessages<TMessages, TExclude>> {
  const [options] = args as [InjectMessagesOptions<TMessages, TExclude> | undefined];
  const injector = resolveInjector(injectMessages, options);
  const messages = token.inject({ injector });
  const context = injectLocalizationContext({ injector });
  const params = (options?.params ?? {}) as Record<string, (() => unknown) | undefined>;
  const excluded = new Set<PropertyKey>(options?.exclude);

  return computed(() => {
    const merged = mergeDefined(messages() as object, options?.overrides?.()) as Record<string, unknown>;
    const result: Record<string, string | undefined> = {};
    for (const [key, message] of Object.entries(merged)) {
      if (!excluded.has(key)) {
        // Text functions ignore the arguments, so every function can be called as a message.
        result[key] =
          typeof message === 'function'
            ? (message as LocalizedMessage<unknown>)(params[key]?.(), context)
            : (message as string | undefined);
      }
    }

    return result as ResolvedMessages<TMessages, TExclude>;
  });
}

/**
 * Implementation of {@link MessagesBundle}. Methods are arrow functions so they can be passed around unbound.
 */
class MessagesBundleImpl<TRegistry> implements MessagesBundle<TRegistry> {
  /** Underlying Angular injection token. */
  readonly token: InjectionToken<Signal<PartialMessagesBundle<TRegistry>>>;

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
  readonly inject = (options?: InjectorOptions): Signal<PartialMessagesBundle<TRegistry>> => {
    const bundle = resolveInjector(this.inject, options).get(this.token, null);
    return bundle ?? (EMPTY_BUNDLE as Signal<PartialMessagesBundle<TRegistry>>);
  };

  /**
   * Creates a provider for messages merged over the parent's, component by component.
   *
   * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
   * @returns Provider for the messages.
   */
  readonly provide = (messages: MessagesSource<PartialMessagesBundle<TRegistry>>): Provider =>
    provideMerged(this.token, messages, mergeBundles);
}

/**
 * Implementation of {@link MessagesToken}. Methods are arrow functions so they can be passed around unbound.
 */
class MessagesTokenImpl<TRegistry, TKey extends keyof TRegistry> implements MessagesToken<TRegistry[TKey]> {
  /** Underlying Angular injection token. */
  readonly token: InjectionToken<Signal<Partial<TRegistry[TKey]>>>;
  /** Name, bundle, bundle key, and defaults of the messages. */
  readonly #options: MessagesTokenOptions<TRegistry, TKey>;

  /**
   * Creates the token.
   *
   * @param options Name, bundle, bundle key, and defaults of the messages.
   */
  constructor(options: MessagesTokenOptions<TRegistry, TKey>) {
    this.token = new InjectionToken(options.name);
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
  readonly provide = (messages: MessagesSource<Partial<TRegistry[TKey]>>): Provider =>
    provideMerged(this.token, messages, mergeDefined);
}

/**
 * Creates a provider of a signal of messages that is merged over the signal provided by a parent injector.
 *
 * @param token Token to provide.
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @param merge Merges the provided messages over the parent's.
 * @returns Provider for the token.
 */
function provideMerged<T extends object>(
  token: InjectionToken<Signal<T>>,
  messages: MessagesSource<T>,
  merge: (parent: T, own: T) => T,
): Provider {
  return {
    provide: token,
    useFactory: (): Signal<T> => {
      const parent = inject(token, { optional: true, skipSelf: true });
      const value = typeof messages === 'function' && !isSignal(messages) ? messages() : messages;
      const own = isSignal(value) ? value : signal(value).asReadonly();

      return parent ? computed(() => merge(parent(), own())) : own;
    },
  };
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
