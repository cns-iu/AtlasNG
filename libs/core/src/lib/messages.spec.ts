import { inject, InjectionToken, Injector, LOCALE_ID, signal, type Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { LocalizedMessage, LocalizedText } from './localization';
import { createMessagesBundle, createMessagesToken, injectMessages } from './messages';

interface GreetingMessages {
  hello: LocalizedText;
  count: LocalizedMessage<{ count: number }>;
  hint?: LocalizedText;
}

interface FarewellMessages {
  bye: LocalizedText;
}

interface TestRegistry {
  greeting: GreetingMessages;
  farewell: FarewellMessages;
}

const TEST_MESSAGES = createMessagesBundle<TestRegistry>({ name: 'TEST_MESSAGES' });

const GREETING_MESSAGES = createMessagesToken({
  name: 'GREETING_MESSAGES',
  bundle: TEST_MESSAGES,
  key: 'greeting',
  defaults: {
    hello: 'Hello',
    count: ({ count }, { number, plural }) =>
      `${number(count)} ${plural(count, { one: 'visitor', other: 'visitors' })}`,
  },
});

const FAREWELL_MESSAGES = createMessagesToken({
  name: 'FAREWELL_MESSAGES',
  bundle: TEST_MESSAGES,
  key: 'farewell',
  defaults: { bye: 'Goodbye' },
});

const GREETING = new InjectionToken<string>('GREETING');

function setup(providers: Provider[] = []): void {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'en-US' }, ...providers] });
}

function childInjector(providers: Provider[]): Injector {
  return Injector.create({ providers, parent: TestBed.inject(Injector) });
}

describe('createMessagesBundle', () => {
  it('creates a token with the given name', () => {
    expect(TEST_MESSAGES.token.toString()).toContain('TEST_MESSAGES');
  });

  it('injects an empty bundle when none is provided', () => {
    setup();

    expect(TestBed.runInInjectionContext(() => TEST_MESSAGES.inject())()).toEqual({});
  });

  it('merges nested providers per component and key', () => {
    setup([TEST_MESSAGES.provide({ greeting: { hello: 'Hallo', hint: 'Tipp' }, farewell: { bye: 'Tschüss' } })]);
    const injector = childInjector([TEST_MESSAGES.provide({ greeting: { hello: 'Hej', hint: undefined } })]);

    expect(TEST_MESSAGES.inject({ injector })()).toEqual({
      greeting: { hello: 'Hej', hint: 'Tipp' },
      farewell: { bye: 'Tschüss' },
    });
  });

  it('throws outside an injection context without an injector', () => {
    expect(() => TEST_MESSAGES.inject()).toThrow();
  });
});

describe('createMessagesToken', () => {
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

  it('throws outside an injection context without an injector', () => {
    expect(() => FAREWELL_MESSAGES.inject()).toThrow();
  });
});

describe('injectMessages', () => {
  function resolve(options: Parameters<typeof injectMessages<GreetingMessages>>[1]) {
    return TestBed.runInInjectionContext(() => injectMessages(GREETING_MESSAGES, options));
  }

  it('resolves texts and messages with the locale of the injector', () => {
    setup([{ provide: LOCALE_ID, useValue: 'sv-SE' }]);
    const result = resolve({ params: { count: () => ({ count: 2000 }) } });

    expect(result()).toEqual({ hello: 'Hello', count: expect.stringMatching(/^2\s000 visitors$/) });
  });

  it('prefers overrides over providers and ignores undefined overrides', () => {
    setup([GREETING_MESSAGES.provide({ hello: 'Hallo', hint: 'Tipp' })]);
    const overrides = signal<Partial<GreetingMessages> | undefined>({ hello: 'Hej', hint: undefined });
    const result = resolve({ overrides, params: { count: () => ({ count: 1 }) } });

    expect(result()).toEqual({ hello: 'Hej', hint: 'Tipp', count: '1 visitor' });
    overrides.set(undefined);
    expect(result().hello).toBe('Hallo');
  });

  it('tracks the params and the signals texts read', () => {
    const hello = signal('Hello');
    setup([GREETING_MESSAGES.provide({ hello })]);
    const count = signal(1);
    const result = resolve({ params: { count: () => ({ count: count() }) } });

    hello.set('Bonjour');
    count.set(3);
    expect(result()).toEqual({ hello: 'Bonjour', count: '3 visitors' });
  });

  it('leaves out excluded keys', () => {
    setup([GREETING_MESSAGES.provide({ hint: 'Tipp' })]);
    const result = TestBed.runInInjectionContext(() => injectMessages(GREETING_MESSAGES, { exclude: ['count'] }));

    expect(result()).toEqual({ hello: 'Hello', hint: 'Tipp' });
    expectTypeOf(result()).toEqualTypeOf<{ readonly hello: string; readonly hint: string | undefined }>();
  });

  it('uses a given injector outside an injection context', () => {
    setup();
    const result = injectMessages(FAREWELL_MESSAGES, { injector: TestBed.inject(Injector) });

    expect(result()).toEqual({ bye: 'Goodbye' });
  });

  it('throws outside an injection context without an injector', () => {
    expect(() => injectMessages(FAREWELL_MESSAGES)).toThrow();
  });

  it('requires params exactly when a message needs them', () => {
    setup();
    TestBed.runInInjectionContext(() => {
      injectMessages(FAREWELL_MESSAGES);
      // @ts-expect-error The count message needs params.
      injectMessages(GREETING_MESSAGES);
      // @ts-expect-error Params return the message's params type.
      injectMessages(GREETING_MESSAGES, { params: { count: () => ({ total: 1 }) } });
    });
  });
});
