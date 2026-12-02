import { computed, inject, InjectionToken, isSignal, signal, type Provider, type Signal } from '@angular/core';
import type { ConditionalKeys, IsNever, RequireOneOrNone } from 'type-fest';
import { resolveInjector, type InjectorOptions } from '../utils/injector';
import { mergeDefined, shallowEqual } from '../utils/objects';
import type { ProvidableToken } from '../utils/providable-token';
import type { SignalLike } from '../utils/signals';
import { type LocalizedMessage, type LocalizedText } from './localization';
import { injectLocalizationContext } from './localization-context';

/**
 * Messages given to a `provide` function: the messages, a signal of them, or a factory that runs in an injection
 * context and returns either. Provide a signal, for example one created with `toSignal` from a translation library, to
 * change the text at runtime.
 */
export type MessageSource<TMessages> = TMessages | Signal<TMessages> | (() => TMessages | Signal<TMessages>);

/** Messages of a library bundle: for each component key, the messages that replace its defaults. */
export type BundleMessages<TRegistry> = { readonly [K in keyof TRegistry]?: Partial<TRegistry[K]> };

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

/** Options of {@link createMessageToken}. */
export interface MessageTokenOptions<TRegistry, TKey extends keyof TRegistry> {
  /** Name of the underlying Angular injection token. */
  name: string;
  /** Bundle of the library the component belongs to. */
  bundle: MessageBundle<TRegistry>;
  /** Key of the component's messages in the bundle. */
  key: TKey;
  /** Default messages, usually in English. */
  defaults: TRegistry[TKey];
}

/**
 * Messages of one component, with its defaults and the entry it reads from a {@link MessageBundle}.
 *
 * Messages resolve, from lowest to highest precedence, from the defaults, the bundle entry, and the providers of this
 * token. {@link ProvidableToken.inject} returns a signal of the merged messages. {@link ProvidableToken.provide} accepts
 * messages that take precedence over the bundle, as a {@link MessageSource}; nested providers merge over their
 * parent's.
 */
export type MessageToken<TMessages> = ProvidableToken<
  Signal<Partial<TMessages>>,
  Signal<TMessages>,
  Partial<TMessages> | Signal<Partial<TMessages>>
>;

/** Keys of a messages object whose values are {@link LocalizedMessage}s, which need parameters. */
export type MessageKeys<TMessages> = Exclude<keyof TMessages, ConditionalKeys<TMessages, LocalizedText | undefined>>;

/** Parameters of a {@link LocalizedMessage}. */
export type MessageParams<TMessage> = NonNullable<TMessage> extends LocalizedMessage<infer TParams> ? TParams : never;

/**
 * Keys selected by the `include` and `exclude` options: the included keys when given, otherwise every key that is not
 * excluded.
 */
export type SelectedMessageKeys<
  TMessages,
  TInclude extends keyof TMessages = never,
  TExclude extends keyof TMessages = never,
> = IsNever<TInclude> extends true ? Exclude<keyof TMessages, TExclude> : TInclude;

/** Messages resolved by {@link injectMessages}: one string per selected key. */
export type ResolvedMessages<TMessages, TKeys extends keyof TMessages = keyof TMessages> = {
  readonly [K in Extract<TKeys, PropertyKey>]: undefined extends TMessages[K] ? string | undefined : string;
};

/**
 * Message returned by {@link injectUnresolvedMessages}, with the localization context bound: a function of the
 * parameters for a {@link LocalizedMessage}, and a function without parameters for a {@link LocalizedText}.
 */
export type UnresolvedMessage<TMessage> =
  NonNullable<TMessage> extends LocalizedText
    ? () => string
    : NonNullable<TMessage> extends LocalizedMessage<infer TParams>
      ? (params: TParams) => string
      : never;

/** Messages returned by {@link injectUnresolvedMessages}: one {@link UnresolvedMessage} per selected key. */
export type UnresolvedMessages<TMessages, TKeys extends keyof TMessages = keyof TMessages> = {
  readonly [K in Extract<TKeys, PropertyKey>]: undefined extends TMessages[K]
    ? UnresolvedMessage<TMessages[K]> | undefined
    : UnresolvedMessage<TMessages[K]>;
};

/** Options of {@link injectUnresolvedMessages}. `include` and `exclude` cannot be combined. */
export type InjectUnresolvedMessagesOptions<
  TMessages,
  TInclude extends keyof TMessages = never,
  TExclude extends keyof TMessages = never,
> = InjectorOptions &
  RequireOneOrNone<
    {
      /**
       * Messages of this instance, such as a component's `messages` input. They take precedence over provided
       * messages. `undefined` values are ignored.
       */
      overrides?: SignalLike<Partial<TMessages> | undefined>;
      /** Keys to keep in the result, leaving out every other key. */
      include: readonly TInclude[];
      /** Keys to leave out of the result, for example to resolve them separately. */
      exclude: readonly TExclude[];
    },
    'include' | 'exclude'
  >;

/** Parameters of each selected {@link LocalizedMessage}. Signals they read are tracked. */
export type MessageParamsOptions<TMessages, TKeys extends keyof TMessages> = {
  [K in Extract<TKeys, MessageKeys<TMessages>>]: () => MessageParams<TMessages[K]>;
};

/** Options of {@link injectMessages}. `include` and `exclude` cannot be combined. */
export type InjectMessagesOptions<
  TMessages,
  TInclude extends keyof TMessages = never,
  TExclude extends keyof TMessages = never,
> = InjectUnresolvedMessagesOptions<TMessages, TInclude, TExclude> & {
  /** Parameters of each selected {@link LocalizedMessage}. Signals they read are tracked. */
  params?: MessageParamsOptions<TMessages, SelectedMessageKeys<TMessages, TInclude, TExclude>>;
};

/**
 * Arguments after the token of {@link injectMessages}. The options, with `params`, are required when a selected
 * message needs parameters.
 */
type InjectMessagesArgs<TMessages, TInclude extends keyof TMessages, TExclude extends keyof TMessages> =
  IsNever<Extract<SelectedMessageKeys<TMessages, TInclude, TExclude>, MessageKeys<TMessages>>> extends true
    ? [options?: InjectMessagesOptions<TMessages, TInclude, TExclude>]
    : [
        options: InjectMessagesOptions<TMessages, TInclude, TExclude> & {
          params: MessageParamsOptions<TMessages, SelectedMessageKeys<TMessages, TInclude, TExclude>>;
        },
      ];

/** Runtime shape of the options of {@link injectUnresolvedMessages} and {@link injectMessages}. */
interface MessageOptions extends InjectorOptions {
  /** Messages of this instance. */
  overrides?: SignalLike<object | undefined>;
  /** Keys to keep. */
  include?: readonly PropertyKey[];
  /** Keys to leave out. */
  exclude?: readonly PropertyKey[];
  /** Parameters of each message. */
  params?: object;
}

/** Value of a key in a messages object: a text, or a message that needs parameters. */
type MessageValue = LocalizedText | LocalizedMessage<unknown>;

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
 * Injects the messages of a {@link MessageToken} as functions with the localization context bound, for messages a
 * component builds itself, for example once per row or option. Messages resolve, from lowest to highest precedence,
 * from the token's defaults, the library bundle, the token's providers, and the `overrides`.
 *
 * A {@link LocalizedMessage} becomes a function of its parameters and a {@link LocalizedText} a function without
 * parameters. Call them in a reactive context, such as `computed()`, to track the signals they read. A function keeps
 * its identity until its message changes.
 *
 * @example
 * ```ts
 * readonly #messageFns = injectUnresolvedMessages(MULTI_SELECT_FILTER_MESSAGES, {
 *   overrides: this.messages,
 *   include: ['removeFilterLabel'],
 * });
 *
 * protected readonly removeLabels = computed(() =>
 *   this.selected().map((option) => this.#messageFns().removeFilterLabel({ option: option.label })),
 * );
 * ```
 *
 * @param token Token of the messages.
 * @param options Overrides, included or excluded keys, and an injector.
 * @returns Signal of the message functions.
 * @throws If no injector is given outside an injection context.
 */
export function injectUnresolvedMessages<
  TMessages extends object,
  const TInclude extends keyof TMessages = never,
  const TExclude extends keyof TMessages = never,
>(
  token: MessageToken<TMessages>,
  options?: InjectUnresolvedMessagesOptions<TMessages, TInclude, TExclude>,
): Signal<UnresolvedMessages<TMessages, SelectedMessageKeys<TMessages, TInclude, TExclude>>>;
/**
 * Implementation of {@link injectUnresolvedMessages}.
 *
 * @param token Token of the messages.
 * @param options Overrides, included or excluded keys, and an injector.
 * @returns Signal of the message functions.
 */
export function injectUnresolvedMessages(
  token: MessageToken<object>,
  options: MessageOptions = {},
): Signal<Record<string, (params?: unknown) => string>> {
  const injector = resolveInjector(injectUnresolvedMessages, options);
  const messages = token.inject({ injector });
  const context = injectLocalizationContext({ injector });
  const isSelected = createKeyFilter(options);
  const bound = new Map<string, { message: MessageValue; fn: (params?: unknown) => string }>();
  const bind = (key: string, message: MessageValue) => {
    const cached = bound.get(key);
    if (cached?.message === message) {
      return cached.fn;
    }

    const fn = typeof message === 'function' ? (params?: unknown) => message(params, context) : () => message;
    bound.set(key, { message, fn });
    return fn;
  };

  return computed(
    () => {
      const result: Record<string, (params?: unknown) => string> = {};
      for (const [key, message] of mergedEntries(messages(), options.overrides?.())) {
        if (isSelected(key)) {
          result[key] = bind(key, message);
        }
      }

      return result;
    },
    { equal: shallowEqual },
  );
}

/**
 * Injects the messages of a {@link MessageToken} and resolves them to strings in a single signal, so a component needs
 * one field for all its text. Messages resolve, from lowest to highest precedence, from the token's defaults, the
 * library bundle, the token's providers, and the `overrides`.
 *
 * Each {@link LocalizedMessage} is resolved separately, so a change to its parameters does not resolve the other
 * messages again. The signal does not notify when the resolved strings are unchanged.
 *
 * @example
 * ```ts
 * readonly messages = input<Partial<ResultsIndicatorMessages>>({});
 *
 * protected readonly resolvedMessages = injectMessages(RESULTS_INDICATOR_MESSAGES, {
 *   overrides: this.messages,
 *   params: { summary: () => ({ value: this.value(), total: this.total() }) },
 * });
 * ```
 *
 * @param token Token of the messages.
 * @param args Options: overrides, parameters, included or excluded keys, and an injector. Required when a selected
 *   message needs parameters.
 * @returns Signal of the resolved strings.
 * @throws If no injector is given outside an injection context.
 */
export function injectMessages<
  TMessages extends object,
  const TInclude extends keyof TMessages = never,
  const TExclude extends keyof TMessages = never,
>(
  token: MessageToken<TMessages>,
  ...args: InjectMessagesArgs<TMessages, TInclude, TExclude>
): Signal<ResolvedMessages<TMessages, SelectedMessageKeys<TMessages, TInclude, TExclude>>>;
/**
 * Implementation of {@link injectMessages}. Texts resolve together in one signal and each message with parameters in
 * a signal of its own, so components without such messages create a single signal.
 *
 * @param token Token of the messages.
 * @param options Overrides, parameters, included or excluded keys, and an injector.
 * @returns Signal of the resolved strings.
 */
export function injectMessages(
  token: MessageToken<object>,
  options: MessageOptions = {},
): Signal<Record<string, string | undefined>> {
  const injector = resolveInjector(injectMessages, options);
  const messages = token.inject({ injector }) as Signal<Record<string, MessageValue | undefined>>;
  const overrides = options.overrides as SignalLike<Record<string, MessageValue | undefined> | undefined> | undefined;
  const context = injectLocalizationContext({ injector });
  const isSelected = createKeyFilter(options);
  const paramFns = Object.entries((options.params ?? {}) as Record<string, () => unknown>).filter(([key]) =>
    isSelected(key),
  );
  const paramKeys = new Set(paramFns.map(([key]) => key));

  const texts = computed(
    () => {
      const result: Record<string, string> = {};
      for (const [key, text] of mergedEntries(messages(), overrides?.())) {
        if (isSelected(key) && !paramKeys.has(key)) {
          result[key] = typeof text === 'function' ? text(undefined, context) : text;
        }
      }

      return result;
    },
    { equal: shallowEqual },
  );

  if (paramFns.length === 0) {
    return texts;
  }

  const resolvedParamMessages = paramFns.map(([key, params]) => {
    const resolved = computed(() => {
      const message = overrides?.()?.[key] ?? messages()[key];
      return typeof message === 'function' ? message(params(), context) : message;
    });

    return [key, resolved] as const;
  });

  return computed(
    () => {
      const result: Record<string, string | undefined> = { ...texts() };
      for (const [key, resolved] of resolvedParamMessages) {
        const value = resolved();
        if (value !== undefined) {
          result[key] = value;
        }
      }

      return result;
    },
    { equal: shallowEqual },
  );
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
 * Implementation of {@link MessageToken}. Methods are arrow functions so they can be passed around unbound.
 */
class MessageTokenImpl<TRegistry, TKey extends keyof TRegistry> implements MessageToken<TRegistry[TKey]> {
  /** Underlying Angular injection token. */
  readonly token: InjectionToken<Signal<Partial<TRegistry[TKey]>>>;
  /** Name, bundle, bundle key, and defaults of the messages. */
  readonly #options: MessageTokenOptions<TRegistry, TKey>;

  /**
   * Creates the token.
   *
   * @param options Name, bundle, bundle key, and defaults of the messages.
   */
  constructor(options: MessageTokenOptions<TRegistry, TKey>) {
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
  readonly provide = (messages: MessageSource<Partial<TRegistry[TKey]>>): Provider =>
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
  messages: MessageSource<T>,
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

/**
 * Merges messages with their overrides and lists the entries whose value is defined.
 *
 * @param messages Provided messages.
 * @param overrides Messages that take precedence. `undefined` values are ignored.
 * @returns The defined entries of the merged messages.
 */
function mergedEntries(messages: object, overrides: object | undefined): [string, MessageValue][] {
  const merged = mergeDefined(messages, overrides) as Record<string, MessageValue | undefined>;
  return Object.entries(merged).filter((entry): entry is [string, MessageValue] => entry[1] !== undefined);
}

/**
 * Creates a predicate for the keys selected by the `include` and `exclude` options. `include` wins when both are given,
 * which the types prevent.
 *
 * @param options Included or excluded keys.
 * @returns Whether a key is selected.
 */
function createKeyFilter(options: Pick<MessageOptions, 'include' | 'exclude'>): (key: string) => boolean {
  if (options.include) {
    const included = new Set<PropertyKey>(options.include);
    return (key) => included.has(key);
  }

  const excluded = new Set<PropertyKey>(options.exclude);
  return (key) => !excluded.has(key);
}
