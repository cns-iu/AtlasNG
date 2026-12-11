import { computed, isSignal, type Injector, type Signal } from '@angular/core';
import type { AllUnionFields, ConditionalKeys, IsNever, RequireOneOrNone, Simplify } from 'type-fest';
import { resolveInjector, type InjectorOptions } from '../utils/injector';
import { mapObject, mergeDefinedIf, shallowEqual } from '../utils/objects';
import type { SignalLike } from '../utils/signals';
import { resolveText, type LocalizedMessage, type LocalizedText } from './localization';
import { injectLocalizationContext, type LocalizationContext } from './localization-context';
import type { MessageToken } from './message-token';

/** Type of a value that may be `null` or `undefined`. */
type Nullish<T> = T | null | undefined;

/** Value of a key in a messages object: a text, or a message that needs parameters. */
type MessageValue = LocalizedText | LocalizedMessage<unknown>;

/** Messages of any token, as handled at runtime. */
type AnyMessages = Record<string, MessageValue>;

/** Keys of a messages object whose values are {@link LocalizedMessage}s, which need parameters. */
export type MessageKeys<TMessages> = Exclude<keyof TMessages, ConditionalKeys<TMessages, LocalizedText>>;

/** Parameters of a {@link LocalizedMessage}. */
export type MessageParams<TMessage> = TMessage extends LocalizedMessage<infer TParams> ? TParams : never;

/**
 * Keys selected by the `include` and `exclude` options: the included keys when given, otherwise every key that is not
 * excluded.
 */
export type SelectedMessageKeys<
  TMessages,
  TInclude extends keyof TMessages = never,
  TExclude extends keyof TMessages = never,
> = IsNever<TInclude> extends true ? Exclude<keyof TMessages, TExclude> : TInclude;

/**
 * Message returned by {@link injectUnresolvedMessages}, with the localization context bound: a function of the
 * parameters for a {@link LocalizedMessage}, and a function without parameters for a {@link LocalizedText}.
 */
export type UnresolvedMessage<TMessage> = TMessage extends LocalizedText
  ? () => string
  : TMessage extends LocalizedMessage<infer TParams>
    ? (params: TParams) => string
    : never;

/** Messages returned by {@link injectUnresolvedMessages}: one {@link UnresolvedMessage} per selected key. */
export type UnresolvedMessages<TMessages, TKeys extends keyof TMessages = keyof TMessages> = {
  readonly [K in TKeys]: UnresolvedMessage<TMessages[K]>;
};

/** Messages resolved by {@link injectMessages}: one string per selected key. */
export type ResolvedMessages<TMessages, TKeys extends keyof TMessages = keyof TMessages> = {
  readonly [K in TKeys]: string;
};

/**
 * Some messages of a component, as its `messages` input and a signal of a {@link MessageOverrides} entry take them.
 * `null` and `undefined` values are skipped, so the message falls back to the provided one, which lets a template bind
 * optional values, as in `[messages]="{ title: maybeTitle }"`.
 */
export type PartialMessages<TMessages> = {
  readonly [K in keyof TMessages]?: Nullish<TMessages[K]>;
};

/**
 * Overrides of some messages with a message or an Angular signal per key. A signal may return a string for a message
 * with parameters, which then ignores them.
 */
type PerKeyMessageOverrides<TMessages> = {
  readonly [K in keyof TMessages]?: Nullish<TMessages[K] | Signal<Nullish<TMessages[K] | string>>>;
};

/**
 * Messages of one instance that take precedence over provided messages, passed alone or in an array where later entries
 * win. Keys that are not message keys are ignored, and `null` or `undefined` values are not set, so the message falls
 * back to the earlier entries and the provided messages.
 *
 * - A signal or function returning {@link PartialMessages}, such as a component's `messages` input.
 * - {@link PerKeyMessageOverrides}, such as `{ label: this.ariaLabel }` with an ARIA input typed `string | null`, or the
 *   component itself when its inputs are named after message keys. Only Angular signals are read; other functions are
 *   messages.
 */
export type MessageOverrides<TMessages> =
  SignalLike<Nullish<PartialMessages<TMessages>>> | PerKeyMessageOverrides<TMessages>;

/**
 * One {@link MessageOverrides} or several, later ones winning. The tuple member makes TypeScript type an array literal
 * as a tuple, so a component can pass `this` in a field initializer without a circular reference.
 */
type MessageOverridesOption<TMessages> =
  | MessageOverrides<TMessages>
  | readonly MessageOverrides<TMessages>[]
  | readonly [MessageOverrides<TMessages>, ...MessageOverrides<TMessages>[]];

/** Options of {@link injectUnresolvedMessages}. `include` and `exclude` are mutually exclusive. */
export type InjectUnresolvedMessagesOptions<
  TMessages,
  TInclude extends keyof TMessages = never,
  TExclude extends keyof TMessages = never,
> = Simplify<
  InjectorOptions &
    RequireOneOrNone<
      {
        /** Messages of this instance, which take precedence over provided messages. See {@link MessageOverrides}. */
        overrides?: MessageOverridesOption<NoInfer<TMessages>>;
        /** Keys to keep in the result, leaving out every other key. */
        include: readonly TInclude[];
        /** Keys to leave out of the result, for example to resolve them separately. */
        exclude: readonly TExclude[];
      },
      'include' | 'exclude'
    >
>;

/** Parameters of each selected {@link LocalizedMessage}. Signals they read are tracked. */
export type MessageParamsOptions<TMessages, TKeys extends keyof TMessages> = {
  [K in Extract<TKeys, MessageKeys<TMessages>>]: () => MessageParams<TMessages[K]>;
};

/** Options of {@link injectMessages}. `include` and `exclude` are mutually exclusive. */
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
type MessageOptions = AllUnionFields<InjectMessagesOptions<Record<string, MessageValue>, string, string>>;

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
 *   overrides: [this.messages, { removeFilterLabel: this.removeLabel }],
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
  token: MessageToken<AnyMessages>,
  options: MessageOptions = {},
): Signal<Record<string, BoundMessage>> {
  const injector = resolveInjector(injectUnresolvedMessages, options);
  const messages = new SelectedMessages(injector, token, options);
  const binder = new MessageBinder(injectLocalizationContext({ injector }));

  return computed(() => mapObject(messages.merge(), (message, key) => binder.bind(key, message)), {
    equal: shallowEqual,
  });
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
 * readonly label = input<string>();
 * readonly messages = input<PartialMessages<ResultsIndicatorMessages>>({});
 *
 * // `this.label` overrides the `label` message, and `this.messages` the others.
 * protected readonly resolvedMessages = injectMessages(RESULTS_INDICATOR_MESSAGES, {
 *   overrides: [this.messages, this],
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
  token: MessageToken<AnyMessages>,
  options: MessageOptions = {},
): Signal<Record<string, string>> {
  const injector = resolveInjector(injectMessages, options);
  const messages = new SelectedMessages(injector, token, options);
  const paramFns = messages.select(options.params ?? {});
  const paramKeys = new Set(Object.keys(paramFns));
  if (paramKeys.size === 0) {
    return computedTexts(messages);
  }

  const context = injectLocalizationContext({ injector });
  const texts = computedTexts(messages, paramKeys);
  const paramMessages = mapObject(paramFns, (params, key) => computedParamMessage(messages, key, params, context));

  return computed(() => ({ ...texts(), ...mapObject(paramMessages, (message) => message()) }));
}

/** Message with its localization context bound, as returned by {@link injectUnresolvedMessages}. */
type BoundMessage = (params?: unknown) => string;

/**
 * Merged messages of a token and its overrides, limited to the keys selected by the `include` and `exclude` options.
 */
class SelectedMessages {
  /** Messages provided for the token. */
  readonly #provided: Signal<AnyMessages>;
  /** Merged overrides of this instance, memoized so function entries run once per change. */
  readonly #overrides: Signal<Partial<AnyMessages>> | undefined;
  /** Whether a key is selected. */
  readonly #isSelected: (key: string) => boolean;

  /**
   * Creates the selection.
   *
   * @param injector Injector to read the token from.
   * @param token Token of the messages.
   * @param options Overrides, and included or excluded keys.
   */
  constructor(injector: Injector, token: MessageToken<AnyMessages>, options: MessageOptions) {
    this.#provided = token.inject({ injector });
    this.#overrides = computedOverrides(token.keys, options.overrides);
    this.#isSelected = createKeyFilter(options);
  }

  /**
   * Merges the overrides over the provided messages, keeping the selected keys. Call it in a reactive context.
   *
   * @param skip Selected keys to leave out as well.
   * @returns The merged messages.
   */
  merge(skip?: ReadonlySet<string>): AnyMessages {
    const isKept = skip ? (key: string) => this.#isSelected(key) && !skip.has(key) : this.#isSelected;
    return mergeDefinedIf<AnyMessages>([this.#provided(), this.#overrides?.()], (_, key) => isKept(key)) as AnyMessages;
  }

  /**
   * Reads one merged message without merging the others. Call it in a reactive context.
   *
   * @param key Key of the message.
   * @returns The override when defined, otherwise the provided message.
   */
  get(key: string): MessageValue {
    return this.#overrides?.()[key] ?? this.#provided()[key];
  }

  /**
   * Keeps the selected keys of an object, such as the `params` option.
   *
   * @param values Values keyed by message key.
   * @returns The values of the selected keys.
   */
  select<T>(values: Record<string, T>): Record<string, T> {
    return Object.fromEntries(Object.entries(values).filter(([key]) => this.#isSelected(key)));
  }
}

/**
 * Creates a signal of the overrides merged in order, later entries winning and `null` or `undefined` values skipped.
 * Signals are only read inside it, so inputs, including required ones, may be passed before they are set.
 *
 * @param keys Message keys of the token. Other keys are ignored.
 * @param overrides The `overrides` option.
 * @returns Signal of the set overrides, or `undefined` without overrides.
 */
function computedOverrides(
  keys: readonly string[],
  overrides: MessageOptions['overrides'],
): Signal<Partial<AnyMessages>> | undefined {
  const entries: readonly MessageOverrides<AnyMessages>[] =
    overrides === undefined ? [] : Array.isArray(overrides) ? overrides : [overrides];
  if (entries.length === 0) {
    return undefined;
  }

  return computed(
    () => {
      const result: Partial<AnyMessages> = {};
      for (const entry of entries) {
        const perKey = typeof entry !== 'function';
        const values = perKey ? entry : entry();
        if (!values) {
          continue;
        }

        for (const key of keys) {
          const value = values[key];
          const message = perKey && isSignal(value) ? value() : value;
          if (message !== undefined && message !== null) {
            result[key] = message as MessageValue;
          }
        }
      }

      return result;
    },
    { equal: shallowEqual },
  );
}

/**
 * Binds messages to a localization context, keeping the bound function of a key until its message changes.
 */
class MessageBinder {
  /** Context passed to the messages. */
  readonly #context: LocalizationContext;
  /** Bound function and the message it was created from, per key. */
  readonly #bound = new Map<string, { readonly message: MessageValue; readonly fn: BoundMessage }>();

  /**
   * Creates the binder.
   *
   * @param context Context passed to the messages.
   */
  constructor(context: LocalizationContext) {
    this.#context = context;
  }

  /**
   * Returns the bound function of a message.
   *
   * @param key Key of the message.
   * @param message Current message of the key.
   * @returns The cached function when the message is unchanged, otherwise a new one.
   */
  bind(key: string, message: MessageValue): BoundMessage {
    const cached = this.#bound.get(key);
    if (cached?.message === message) {
      return cached.fn;
    }

    const fn: BoundMessage = typeof message === 'function' ? (params) => message(params, this.#context) : () => message;
    this.#bound.set(key, { message, fn });
    return fn;
  }
}

/**
 * Creates a signal of the selected texts, resolved together.
 *
 * @param messages Selected messages.
 * @param skip Keys of messages with parameters, resolved separately.
 * @returns Signal of the resolved texts.
 */
function computedTexts(messages: SelectedMessages, skip?: ReadonlySet<string>): Signal<Record<string, string>> {
  // Only keys without params remain, and the types require params for every message.
  return computed(() => mapObject(messages.merge(skip), (text) => resolveText(text as LocalizedText)), {
    equal: shallowEqual,
  });
}

/**
 * Creates a signal of one message resolved with its parameters.
 *
 * @param messages Selected messages.
 * @param key Key of the message.
 * @param params Parameters of the message. Signals it reads are tracked.
 * @param context Context passed to the message.
 * @returns Signal of the resolved message.
 */
function computedParamMessage(
  messages: SelectedMessages,
  key: string,
  params: () => unknown,
  context: LocalizationContext,
): Signal<string> {
  return computed(() => {
    const message = messages.get(key);
    return typeof message === 'function' ? message(params(), context) : message;
  });
}

/**
 * Creates a predicate for the keys selected by the `include` and `exclude` options. `include` wins when both are given,
 * which the types prevent.
 *
 * @param options Included or excluded keys.
 * @returns Whether a key is selected.
 */
function createKeyFilter({ include, exclude }: MessageOptions): (key: string) => boolean {
  if (include) {
    const included = new Set<string>(include);
    return (key) => included.has(key);
  } else if (exclude) {
    const excluded = new Set<string>(exclude);
    return (key) => !excluded.has(key);
  }

  return () => true;
}
