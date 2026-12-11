# @atlasng/core

The foundation layer of AtlasNG. It provides injection tokens for browser globals, a small helper for building typed, defaults-aware configuration tokens, and a coded error class. Most AtlasNG libraries build on it, and it has no dependencies on other `@atlasng/*` packages.

## Installation

```bash
npm install @atlasng/core
```

## Usage

### Browser tokens

Inject browser globals through tokens instead of referencing them directly. The tokens resolve through Angular's `DOCUMENT`, so they can be replaced in tests and during server-side rendering. When no window is available (for example during server-side rendering without a DOM), `WINDOW` and the tokens derived from it resolve to `undefined`.

| Token                     | Value                                                                           |
| ------------------------- | ------------------------------------------------------------------------------- |
| `DOCUMENT`                | Re-export of Angular's `DOCUMENT` token                                         |
| `WINDOW`                  | The global `window` object, or `undefined` when none is available               |
| `LOCATION`                | `document.location`, else `window.location`, or `undefined` when neither exists |
| `LOCAL_STORAGE`           | `localStorage`, or `undefined` when storage is blocked or there is no window    |
| `SESSION_STORAGE`         | `sessionStorage`, or `undefined` when storage is blocked or there is no window  |
| `SAFE_LOCAL_STORAGE`      | `SafeStorage` wrapping `LOCAL_STORAGE`                                          |
| `SAFE_SESSION_STORAGE`    | `SafeStorage` wrapping `SESSION_STORAGE`                                        |
| `NAVIGATION`              | The Navigation API (`window.navigation`), or `undefined` when unsupported       |
| `RESIZE_OBSERVER`         | The `ResizeObserver` constructor, or `undefined`                                |
| `CUSTOM_ELEMENT_REGISTRY` | `window.customElements`, or `undefined`                                         |

```ts
import { inject } from '@angular/core';
import { LOCAL_STORAGE } from '@atlasng/core';

export class PreferencesStore {
  readonly #storage = inject(LOCAL_STORAGE);

  save(value: string): void {
    this.#storage?.setItem('preferences', value);
  }
}
```

### Safe storage

Browsers can throw from storage methods, for example when the quota is exceeded. `SafeStorage` wraps a `Storage`, or `undefined`, and catches those errors: `getItem` and `key` return `null`, `length` returns `0`, and `setItem`, `removeItem`, and `clear` return `false` on failure instead of throwing. `available` tells whether a storage backend was provided. Inject `SAFE_LOCAL_STORAGE` or `SAFE_SESSION_STORAGE` to get adapters for the browser storages.

```ts
import { inject } from '@angular/core';
import { SAFE_LOCAL_STORAGE } from '@atlasng/core';

export class PreferencesStore {
  readonly #storage = inject(SAFE_LOCAL_STORAGE);

  save(value: string): boolean {
    return this.#storage.setItem('preferences', value);
  }
}
```

### Signal helpers

`MaybeSignalLike<T>` types an option that accepts a value, a signal, or a function, and `SignalLike<T>` one that accepts only a signal or function. `asSignal` turns either into a signal; functions are wrapped in a `computed`, so the signals they read are tracked. Library helpers such as `injectSearch` and `injectSorted` from `@atlasng/cdk` use them so their options can come from component inputs.

```ts
import { computed } from '@angular/core';
import { asSignal, MaybeSignalLike } from '@atlasng/core';

export function injectLabel(options: { text: MaybeSignalLike<string> }) {
  const text = asSignal(options.text);
  return computed(() => text().toUpperCase());
}
```

`asSignalWithDefault(value, fallback)` does the same but returns `fallback` while the value is `undefined`.

Never read these options while the helper is being constructed. `injectX` helpers run in field initializers, before Angular sets the component's inputs, so reading a required input there throws `NG0950`. Read options only inside a `computed`, an effect, or another function that runs later, and create anything that needs an option's value on first read:

```ts
// Throws for `term: this.term` when `term = input.required<string>()`
const initial = asSignal(options.term)();

// Reads the term only when the result is read
const term = asSignal(options.term);
const normalized = computed(() => term().trim());
```

### Injector options

`injectX` style functions must run in an injection context unless the caller passes an injector. Accept `InjectorOptions` and call `resolveInjector`, which returns the given injector or asserts the injection context and injects the current one.

```ts
import { InjectorOptions, resolveInjector } from '@atlasng/core';

export function injectThing(options?: InjectorOptions): Thing {
  const injector = resolveInjector(injectThing, options);
  return injector.get(Thing);
}
```

### Features

`Feature<K>` types the features that `withX` functions return to a `provideX(...features)` function: a `kind` and the `providers` it contributes. `assertSingleFeature` throws an `AngError` when more than one feature has one of the given kinds, such as two engines. Guard it with `typeof ngDevMode === 'undefined' || ngDevMode` so production builds drop the check.

### Configuration tokens

`createConfigurationToken` creates an injection token together with typed `inject` and `provide` helpers. Values supplied by the caller are merged over the defaults; `undefined` values are ignored. Properties that have defaults are typed as required in the injected result.

```ts
import { createConfigurationToken, type } from '@atlasng/core';

export interface GreeterConfig {
  greeting?: string;
  name?: string;
}

const GREETER_CONFIG = createConfigurationToken({
  name: 'GREETER_CONFIG',
  config: type<GreeterConfig>(),
  defaults: () => ({ greeting: 'Hello' }),
});

export const provideGreeterConfig = GREETER_CONFIG.provide;

export class Greeter {
  // Typed as { readonly greeting: string; readonly name?: string }
  readonly config = GREETER_CONFIG.inject();
}
```

The `defaults` factory runs in an injection context, so it may call `inject()`. `GREETER_CONFIG.inject()` must also be called in an injection context, for example in a field initializer or constructor, unless you pass an injector: `GREETER_CONFIG.inject({ injector })` reads the configuration from that injector and runs `defaults` in it.

By default a provided configuration replaces any configuration provided by a parent injector. Pass `inherit: true` to merge a nested provider over its parent's, so it only sets the properties it changes:

```ts
const GREETER_CONFIG = createConfigurationToken({
  name: 'GREETER_CONFIG',
  config: type<GreeterConfig>(),
  defaults: () => ({ greeting: 'Hello' }),
  inherit: true,
});

// App: { greeting: 'Hi', name: 'Ada' }. Inside the component: { greeting: 'Hi', name: 'Grace' }.
bootstrapApplication(App, { providers: [GREETER_CONFIG.provide({ greeting: 'Hi', name: 'Ada' })] });

@Component({ providers: [GREETER_CONFIG.provide({ name: 'Grace' })] })
export class GraceGreeter {}
```

Use `ConfigurationOf` to name the injected type, for example to pass the configuration around:

```ts
function greet(config: ConfigurationOf<typeof GREETER_CONFIG>): string {
  return `${config.greeting}, ${config.name ?? 'world'}!`;
}
```

### Localization

Libraries localize the text they own without `@angular/localize`, at runtime, through messages: an object per component whose values are `LocalizedText` (a string, or a function such as a signal returning one) or `LocalizedMessage<P>` (a function of parameters and a `LocalizationContext`, whose `number` and `plural` helpers format for the active `LOCALE_ID`).

- `createMessageBundle<Registry>({ name })` creates a library-wide bundle keyed by component. Declare the registry as an empty interface in the library's `i18n` entry point; each component entry point adds its key with `declare module`, so the bundle does not import component code.
- `createMessageToken({ name, bundle, key, defaults })` creates a component's token. Declare every message key as required and give it a default. `provide` on a bundle or token accepts messages, a `Signal` of them, or a factory run in an injection context that returns either; nested providers merge over their parent's per key.
- `injectMessages(token, { overrides, params, include | exclude })` returns one signal of resolved strings. `params` is required exactly when a selected message needs parameters. Each message with parameters resolves on its own, so changing one parameter does not resolve the other messages again.
- `injectUnresolvedMessages(token, { overrides, include | exclude })` returns a signal of functions with the localization context bound, `(params) => string` for a message and `() => string` for a text, for messages a component builds itself, for example per row or option.

Text resolves from lowest to highest precedence: the token's defaults, the bundle's entry, the nearest token provider, and the `overrides`. `overrides` takes one source or an array, later entries winning: a signal or function of messages, such as the component's `messages` input, or an object with a message or Angular signal per key, such as `{ label: this.ariaLabel }`. Type a `messages` input as `PartialMessages<T>` so templates can bind optional values. Pass the component itself (`[this.messages, this]`) when inputs are named after message keys. Only message keys are read, and `null` or `undefined` values are not set, so an ARIA input typed `string | null` can be passed directly. A string signal can override a message with parameters:

```ts
import { createMessageToken, injectMessages, type LocalizedMessage, type PartialMessages } from '@atlasng/core';
import { MY_LIB_MESSAGES } from '@my-org/my-lib/i18n';

export interface CounterMessages {
  summary: LocalizedMessage<{ count: number }>;
}

declare module '@my-org/my-lib/i18n' {
  interface MyLibMessages {
    counter: CounterMessages;
  }
}

const COUNTER_MESSAGES = createMessageToken({
  name: 'COUNTER_MESSAGES',
  bundle: MY_LIB_MESSAGES,
  key: 'counter',
  defaults: {
    summary: ({ count }, { number, plural }) => `${number(count)} ${plural(count, { one: 'item', other: 'items' })}`,
  },
});

export class Counter {
  readonly count = input(0);
  readonly summary = input<string>();
  readonly messages = input<PartialMessages<CounterMessages>>({});

  protected readonly resolvedMessages = injectMessages(COUNTER_MESSAGES, {
    overrides: [this.messages, this],
    params: { summary: () => ({ count: this.count() }) },
  });
}
```

Move library-owned text (chrome, the same in every app using a language) into messages, and keep text specific to one usage (content) as inputs. To connect a translation library, provide a signal, for example `provide(() => toSignal(inject(TranslateService).stream('myLib'), { initialValue: {} }))` with ngx-translate. `computedText` and `computedMessage` resolve a single text or message that does not come from a token, and `resolveText` resolves a text once, for use inside your own `computed`.

`injectLocalizationContext()` returns the `LocalizationContext` of the active `LOCALE_ID`, for formatting outside messages. Contexts are created once per locale and cached by the root `LocalizationContextRegistry`. To add helpers or change formatting, pass a factory to `provideLocalizationContextFactory` in the application providers; a factory provided in a route's providers is ignored. See the [design-system README](../design-system/README.md#localization) for a library bundle in use.

### Coded errors

`AngError` carries a numeric code, modelled on Angular's `RuntimeError`. Pass the message only in dev mode: Angular production builds define `ngDevMode` as `false`, so the string is dropped and the error message is just the code, e.g. `ANG3201`.

```ts
import { AngError } from '@atlasng/core';

throw new AngError(
  AnalyticsErrorCode.InvalidPermissionsJson,
  (typeof ngDevMode === 'undefined' || ngDevMode) && 'Invalid AnalyticsPermissions JSON',
);
```

Each library declares its codes in an enum within its own range, exported from its `errors` entry point and re-exported from its main entry point:

| Range       | Library                   | Enum                     |
| ----------- | ------------------------- | ------------------------ |
| `0000–0999` | `@atlasng/core`           |                          |
| `1000–1999` | `@atlasng/common`         | `CommonErrorCode`        |
| `2000–2999` | `@atlasng/cdk`            | `CdkErrorCode`           |
| `3000–3999` | `@atlasng/analytics`      | `AnalyticsErrorCode`     |
| `4000–4999` | `@atlasng/design-system`  | `DesignSystemErrorCode`  |
| `5000–5999` | `@atlasng/content-blocks` | `ContentBlocksErrorCode` |
| `6000–6999` | `@atlasng/labs`           |                          |

The `@atlasng/no-unguarded-error-message` rule from `@atlasng/eslint-plugin` reports error messages that are not guarded by `ngDevMode`.
