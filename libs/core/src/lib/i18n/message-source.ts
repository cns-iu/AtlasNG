import { computed, inject, isSignal, signal, type InjectionToken, type Provider, type Signal } from '@angular/core';

/**
 * Messages given to a `provide` function: the messages, a signal of them, or a factory that runs in an injection
 * context and returns either. Provide a signal, for example one created with `toSignal` from a translation library, to
 * change the text at runtime.
 */
export type MessageSource<TMessages> = TMessages | Signal<TMessages> | (() => TMessages | Signal<TMessages>);

/**
 * Creates a provider of a signal of messages that is merged over the signal provided by a parent injector.
 *
 * @param token Token to provide.
 * @param messages Messages, a signal of them, or a factory run in an injection context that returns either.
 * @param merge Merges the provided messages over the parent's.
 * @returns Provider for the token.
 */
export function provideMerged<T extends object>(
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
