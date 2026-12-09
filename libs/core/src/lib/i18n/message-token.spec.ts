import { inject, InjectionToken, Injector, signal, type Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { LocalizedText } from './localization';
import { createMessageBundle } from './message-bundle';
import { createMessageToken } from './message-token';

interface FarewellMessages {
  bye: LocalizedText;
}

interface TestRegistry {
  greeting: { hello: LocalizedText };
  farewell: FarewellMessages;
}

const TEST_MESSAGES = createMessageBundle<TestRegistry>({ name: 'TEST_MESSAGES' });

const GREETING_MESSAGES = createMessageToken({
  name: 'GREETING_MESSAGES',
  bundle: TEST_MESSAGES,
  key: 'greeting',
  defaults: { hello: 'Hello' },
});

const FAREWELL_MESSAGES = createMessageToken({
  name: 'FAREWELL_MESSAGES',
  bundle: TEST_MESSAGES,
  key: 'farewell',
  defaults: { bye: 'Goodbye' },
});

const GREETING = new InjectionToken<string>('GREETING');

function setup(providers: Provider[] = []): void {
  TestBed.configureTestingModule({ providers });
}

function childInjector(providers: Provider[]): Injector {
  return Injector.create({ providers, parent: TestBed.inject(Injector) });
}

describe('createMessageToken', () => {
  function getMessages(injector = TestBed.inject(Injector)) {
    return FAREWELL_MESSAGES.inject({ injector });
  }

  it('creates a token with the given name', () => {
    expect(FAREWELL_MESSAGES.token.toString()).toContain('FAREWELL_MESSAGES');
  });

  it('returns the defaults', () => {
    setup();

    expect(getMessages()()).toEqual({ bye: 'Goodbye' });
  });

  it('prefers the bundle over the defaults', () => {
    setup([TEST_MESSAGES.provide({ farewell: { bye: 'Tschüss' } })]);

    expect(getMessages()()).toEqual({ bye: 'Tschüss' });
  });

  it('prefers its providers over the bundle, merging nested providers', () => {
    setup([TEST_MESSAGES.provide({ farewell: { bye: 'Tschüss' } }), FAREWELL_MESSAGES.provide({ bye: 'Ciao' })]);
    const injector = childInjector([
      TEST_MESSAGES.provide({ farewell: { bye: 'Hej då' } }),
      FAREWELL_MESSAGES.provide({ bye: undefined }),
    ]);

    expect(getMessages(injector)()).toEqual({ bye: 'Ciao' });
  });

  it('tracks signal providers', () => {
    const bundle = signal({ farewell: { bye: 'Tschüss' } });
    const own = signal<Partial<FarewellMessages>>({});
    setup([TEST_MESSAGES.provide(bundle), FAREWELL_MESSAGES.provide(own)]);
    const messages = getMessages();

    bundle.set({ farewell: { bye: 'Adieu' } });
    expect(messages()).toEqual({ bye: 'Adieu' });

    own.set({ bye: 'Ciao' });
    expect(messages()).toEqual({ bye: 'Ciao' });
  });

  it('runs factory providers in an injection context', () => {
    setup([
      { provide: GREETING, useValue: 'Salut' },
      TEST_MESSAGES.provide(() => ({ greeting: { hello: inject(GREETING) } })),
      FAREWELL_MESSAGES.provide(() => signal({ bye: `${inject(GREETING)}!` })),
    ]);

    expect(getMessages()()).toEqual({ bye: 'Salut!' });
    expect(GREETING_MESSAGES.inject({ injector: TestBed.inject(Injector) })().hello).toBe('Salut');
  });

  it('lists every key of the defaults', () => {
    const bundle = createMessageBundle<{ optional: { hello: LocalizedText; hint?: LocalizedText } }>({
      name: 'OPTIONAL',
    });
    const token = createMessageToken({
      name: 'OPTIONAL_MESSAGES',
      bundle,
      key: 'optional',
      defaults: { hello: 'Hello', hint: 'Hint' },
    });

    expect(token.keys).toEqual(['hello', 'hint']);
    expect(Object.isFrozen(token.keys)).toBe(true);
    expectTypeOf(token.keys).toEqualTypeOf<readonly ('hello' | 'hint')[]>();
  });

  it('throws outside an injection context without an injector', () => {
    expect(() => FAREWELL_MESSAGES.inject()).toThrow();
  });

  it('requires a default for every key, including optional ones', () => {
    const bundle = createMessageBundle<{ optional: { hello: LocalizedText; hint?: LocalizedText } }>({
      name: 'OPTIONAL',
    });

    // @ts-expect-error The optional hint key needs a default.
    createMessageToken({ name: 'OPTIONAL_MESSAGES', bundle, key: 'optional', defaults: { hello: 'Hello' } });
    createMessageToken({
      name: 'OPTIONAL_MESSAGES',
      bundle,
      key: 'optional',
      defaults: { hello: 'Hello', hint: 'Hint' },
    });
  });
});
