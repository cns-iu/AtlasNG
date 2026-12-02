import { computed, type Signal } from '@angular/core';
import type { ConditionalKeys, IsNever, RequireOneOrNone } from 'type-fest';
import { resolveInjector, type InjectorOptions } from '../utils/injector';
import { mergeDefined, shallowEqual } from '../utils/objects';
import type { SignalLike } from '../utils/signals';
import { type LocalizedMessage, type LocalizedText } from './localization';
import { injectLocalizationContext } from './localization-context';
import type { MessageToken } from './message-token';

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
