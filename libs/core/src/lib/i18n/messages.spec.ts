import { Component, computed, effect, Injector, input, LOCALE_ID, signal, type Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { aliasedInput, render, screen } from '@testing-library/angular';
import type { LocalizedMessage, LocalizedText } from './localization';
import { createMessageBundle } from './message-bundle';
import { createMessageToken } from './message-token';
import { injectMessages, injectUnresolvedMessages, type PartialMessages } from './messages';

interface GreetingMessages {
  hello: LocalizedText;
  count: LocalizedMessage<{ count: number }>;
  hint: LocalizedText;
}

interface FarewellMessages {
  bye: LocalizedText;
}

interface SummaryMessages {
  title: LocalizedText;
  count: LocalizedMessage<{ count: number }>;
  total: LocalizedMessage<{ total: number }>;
}

interface FieldMessages {
  label: LocalizedText;
  hint: LocalizedText;
  count: LocalizedMessage<{ count: number }>;
}

interface TestRegistry {
  field: FieldMessages;
  greeting: GreetingMessages;
  farewell: FarewellMessages;
  summary: SummaryMessages;
}

const TEST_MESSAGES = createMessageBundle<TestRegistry>({ name: 'TEST_MESSAGES' });

const GREETING_MESSAGES = createMessageToken({
  name: 'GREETING_MESSAGES',
  bundle: TEST_MESSAGES,
  key: 'greeting',
  defaults: {
    hello: 'Hello',
    hint: 'Hint',
    count: ({ count }, { number, plural }) =>
      `${number(count)} ${plural(count, { one: 'visitor', other: 'visitors' })}`,
  },
});

const FAREWELL_MESSAGES = createMessageToken({
  name: 'FAREWELL_MESSAGES',
  bundle: TEST_MESSAGES,
  key: 'farewell',
  defaults: { bye: 'Goodbye' },
});

const FIELD_MESSAGES = createMessageToken({
  name: 'FIELD_MESSAGES',
  bundle: TEST_MESSAGES,
  key: 'field',
  defaults: { label: 'Label', hint: 'Hint', count: ({ count }) => `${count} results` },
});

@Component({
  selector: 'ang-test-field',
  template: `<p>{{ resolvedMessages().label }}, {{ resolvedMessages().hint }}, {{ resolvedMessages().count }}</p>`,
})
class TestField {
  readonly label = input.required<string | undefined>();
  readonly hint = input<string>();
  readonly total = input(0);
  readonly messages = input<PartialMessages<FieldMessages>>({});

  protected readonly resolvedMessages = injectMessages(FIELD_MESSAGES, {
    overrides: [this.messages, this],
    params: { count: () => ({ count: this.total() }) },
  });
}

@Component({
  selector: 'ang-test-aliased-field',
  template: `<p>{{ resolvedMessages().label }}</p>`,
})
class TestAliasedField {
  readonly ariaLabel = input.required<string | undefined>({ alias: 'aria-label' });
  readonly messages = input<PartialMessages<FieldMessages>>({});

  protected readonly resolvedMessages = injectMessages(FIELD_MESSAGES, {
    overrides: [this.messages, { label: this.ariaLabel }],
    include: ['label'],
  });
}

function setup(providers: Provider[] = []): void {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'en-US' }, ...providers] });
}

describe('injectMessages', () => {
  function resolve(options: Parameters<typeof injectMessages<GreetingMessages>>[1]) {
    return TestBed.runInInjectionContext(() => injectMessages(GREETING_MESSAGES, options));
  }

  it('resolves texts and messages with the locale of the injector', () => {
    setup([{ provide: LOCALE_ID, useValue: 'sv-SE' }]);
    const result = resolve({ params: { count: () => ({ count: 2000 }) } });

    expect(result()).toEqual({ hello: 'Hello', hint: 'Hint', count: expect.stringMatching(/^2\s000 visitors$/) });
  });

  it('prefers overrides over providers and ignores undefined overrides', () => {
    setup([GREETING_MESSAGES.provide({ hello: 'Hallo', hint: 'Tipp' })]);
    const overrides = signal<PartialMessages<GreetingMessages> | undefined>({ hello: 'Hej', hint: undefined });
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
    expect(result()).toEqual({ hello: 'Bonjour', hint: 'Hint', count: '3 visitors' });
  });

  it('leaves out excluded keys', () => {
    setup([GREETING_MESSAGES.provide({ hint: 'Tipp' })]);
    const result = TestBed.runInInjectionContext(() => injectMessages(GREETING_MESSAGES, { exclude: ['count'] }));

    expect(result()).toEqual({ hello: 'Hello', hint: 'Tipp' });
    expectTypeOf(result()).toEqualTypeOf<{ readonly hello: string; readonly hint: string }>();
  });

  it('keeps only included keys', () => {
    setup();
    const result = TestBed.runInInjectionContext(() => injectMessages(GREETING_MESSAGES, { include: ['hello'] }));

    expect(result()).toEqual({ hello: 'Hello' });
    expectTypeOf(result()).toEqualTypeOf<{ readonly hello: string }>();
  });

  it('resolves a message again only when its own inputs change', () => {
    const title = vi.fn(() => 'Summary');
    const count = vi.fn((params: { count: number }) => `${params.count} shown`);
    const total = vi.fn((params: { total: number }) => `${params.total} total`);
    const SUMMARY_MESSAGES = createMessageToken({
      name: 'SUMMARY_MESSAGES',
      bundle: TEST_MESSAGES,
      key: 'summary',
      defaults: { title, count, total },
    });
    setup();
    const value = signal(1);
    const result = TestBed.runInInjectionContext(() =>
      injectMessages(SUMMARY_MESSAGES, {
        params: { count: () => ({ count: value() }), total: () => ({ total: 10 }) },
      }),
    );

    expect(result()).toEqual({ title: 'Summary', count: '1 shown', total: '10 total' });
    value.set(2);
    expect(result().count).toBe('2 shown');
    expect(count).toHaveBeenCalledTimes(2);
    expect(total).toHaveBeenCalledTimes(1);
    expect(title).toHaveBeenCalledTimes(1);
  });

  it('does not notify when the resolved strings are unchanged', () => {
    setup();
    const value = signal(1);
    const result = resolve({ params: { count: () => ({ count: Math.max(value(), 0) }) } });
    const first = result();

    value.set(0);
    expect(result()).not.toBe(first);
    const second = result();
    value.set(-1);
    expect(result()).toBe(second);
  });

  it('creates a single signal of texts without messages that need params', () => {
    setup();
    const overrides = signal<Partial<FarewellMessages>>({});
    const result = TestBed.runInInjectionContext(() => injectMessages(FAREWELL_MESSAGES, { overrides }));
    const first = result();

    overrides.set({});
    expect(result()).toBe(first);
  });

  it('prefers overrides of messages with params and falls back when they are undefined', () => {
    setup();
    const overrides = signal<PartialMessages<GreetingMessages>>({ count: ({ count }) => `${count} guests` });
    const result = resolve({ overrides, params: { count: () => ({ count: 2 }) } });

    expect(result().count).toBe('2 guests');
    overrides.set({ count: undefined });
    expect(result().count).toBe('2 visitors');
  });

  it('does not resolve messages with params again when only texts change', () => {
    const hello = signal('Hello');
    const count = vi.fn((params: { count: number }) => `${params.count} visitors`);
    setup([GREETING_MESSAGES.provide({ hello, count })]);
    const result = resolve({ params: { count: () => ({ count: 1 }) } });

    expect(result().count).toBe('1 visitors');
    hello.set('Bonjour');
    expect(result()).toEqual({ hello: 'Bonjour', hint: 'Hint', count: '1 visitors' });
    expect(count).toHaveBeenCalledTimes(1);
  });

  it('runs function overrides once per change', () => {
    setup();
    const hello = signal('Hej');
    const overrides = vi.fn(() => ({ hello: hello() }));
    const value = signal(1);
    const result = resolve({ overrides, params: { count: () => ({ count: value() }) } });

    expect(result().hello).toBe('Hej');
    value.set(2);
    expect(result().count).toBe('2 visitors');
    expect(overrides).toHaveBeenCalledTimes(1);
    hello.set('Hallå');
    expect(result().hello).toBe('Hallå');
    expect(overrides).toHaveBeenCalledTimes(2);
  });

  it('resolves included messages with params', () => {
    setup();
    const result = TestBed.runInInjectionContext(() =>
      injectMessages(GREETING_MESSAGES, { include: ['count'], params: { count: () => ({ count: 1 }) } }),
    );

    expect(result()).toEqual({ count: '1 visitor' });
    expectTypeOf(result()).toEqualTypeOf<{ readonly count: string }>();
  });

  it('leaves out overrides of keys that are not selected', () => {
    setup();
    const result = TestBed.runInInjectionContext(() =>
      injectMessages(GREETING_MESSAGES, {
        overrides: () => ({ count: () => 'many', hint: 'Tipp' }),
        include: ['hello'],
      }),
    );

    expect(result()).toEqual({ hello: 'Hello' });
  });

  it('merges an array of overrides, later entries winning', () => {
    setup([GREETING_MESSAGES.provide({ hint: 'Tipp' })]);
    const first = signal<Partial<GreetingMessages>>({ hello: 'Hej', hint: 'Ledtråd' });
    const second = signal<Partial<GreetingMessages> | undefined>({ hello: 'Hallå' });
    const result = resolve({
      overrides: [first, second, { hint: undefined }],
      params: { count: () => ({ count: 1 }) },
    });

    expect(result()).toEqual({ hello: 'Hallå', hint: 'Ledtråd', count: '1 visitor' });
    second.set(undefined);
    expect(result().hello).toBe('Hej');
  });

  it('prefers a defined per-key signal and falls back while it is undefined', () => {
    setup();
    const hello = signal<string | undefined>('Hej');
    const result = resolve({
      overrides: [{ hello: 'Hallo' }, { hello }],
      params: { count: () => ({ count: 1 }) },
    });

    expect(result().hello).toBe('Hej');
    hello.set(undefined);
    expect(result().hello).toBe('Hallo');
  });

  it('falls back while a per-key signal is null', () => {
    setup();
    const hello = signal<string | null>('Hej');
    const result = resolve({
      overrides: [{ hello: 'Hallo' }, { hello, hint: null }],
      params: { count: () => ({ count: 1 }) },
    });

    expect(result()).toEqual({ hello: 'Hej', hint: 'Hint', count: '1 visitor' });
    hello.set(null);
    expect(result().hello).toBe('Hallo');
  });

  it('falls back for null values returned by function overrides', () => {
    setup([GREETING_MESSAGES.provide({ hint: 'Tipp' })]);
    const result = resolve({
      overrides: [{ hello: 'Hallo' }, () => ({ hello: null, hint: null, count: null })],
      params: { count: () => ({ count: 2 }) },
    });

    expect(result()).toEqual({ hello: 'Hallo', hint: 'Tipp', count: '2 visitors' });
  });

  it('falls back while a function override returns null', () => {
    setup();
    const result = resolve({ overrides: () => null, params: { count: () => ({ count: 1 }) } });

    expect(result().hello).toBe('Hello');
  });

  it('accepts a nullable ARIA input as a per-key override', async () => {
    @Component({
      selector: 'ang-test-nullable-field',
      template: `<p>{{ resolvedMessages().label }}</p>`,
    })
    class TestNullableField {
      readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

      protected readonly resolvedMessages = injectMessages(FIELD_MESSAGES, {
        overrides: { label: this.ariaLabel },
        include: ['label'],
      });
    }

    const { rerender } = await render(TestNullableField, {
      providers: [{ provide: LOCALE_ID, useValue: 'en-US' }],
    });

    expect(screen.getByText('Label')).toBeInTheDocument();
    await rerender({ inputs: aliasedInput('aria-label', 'Search') });
    expect(screen.getByText('Search')).toBeInTheDocument();
  });

  it('treats plain functions in per-key overrides as messages', () => {
    setup();
    const result = resolve({
      overrides: { hello: () => 'Hej', count: ({ count }) => `${count} guests` },
      params: { count: () => ({ count: 2 }) },
    });

    expect(result()).toEqual({ hello: 'Hej', hint: 'Hint', count: '2 guests' });
  });

  it('accepts a string signal for a message with params', () => {
    setup();
    const count = signal<string | undefined>('Some visitors');
    const result = resolve({ overrides: { count }, params: { count: () => ({ count: 2 }) } });

    expect(result().count).toBe('Some visitors');
    count.set(undefined);
    expect(result().count).toBe('2 visitors');
  });

  it('ignores keys that are not message keys', () => {
    setup();
    const result = TestBed.runInInjectionContext(() =>
      injectMessages(FAREWELL_MESSAGES, {
        overrides: [
          () => ({ bye: 'Hej då', extra: 'x' }) as Partial<FarewellMessages>,
          { other: signal('y') } as object,
        ],
      }),
    );

    expect(result()).toEqual({ bye: 'Hej då' });
  });

  it('reads the inputs of a component passed as overrides', async () => {
    const { rerender } = await render(TestField, {
      inputs: { label: undefined, total: 2, messages: { label: 'Name', hint: 'Help' } },
      providers: [{ provide: LOCALE_ID, useValue: 'en-US' }],
    });

    expect(screen.getByText('Name, Help, 2 results')).toBeInTheDocument();
    await rerender({ inputs: { label: 'Title', hint: 'Tip' }, partialUpdate: true });
    expect(screen.getByText('Title, Tip, 2 results')).toBeInTheDocument();
  });

  it('falls back to the default message for undefined values of a messages input', async () => {
    @Component({
      selector: 'ang-test-field-host',
      imports: [TestField],
      template: `<ang-test-field [label]="undefined" [messages]="{ label: title(), hint: undefined }" />`,
    })
    class TestFieldHost {
      readonly title = signal<string | undefined>(undefined);
    }

    const { fixture } = await render(TestFieldHost, { providers: [{ provide: LOCALE_ID, useValue: 'en-US' }] });

    expect(screen.getByText('Label, Hint, 0 results')).toBeInTheDocument();
    fixture.componentInstance.title.set('Name');
    fixture.detectChanges();
    expect(screen.getByText('Name, Hint, 0 results')).toBeInTheDocument();
  });

  it('reads per-key inputs with other names, including required ones', async () => {
    await render(TestAliasedField, {
      inputs: aliasedInput('aria-label', 'Search'),
      providers: [{ provide: LOCALE_ID, useValue: 'en-US' }],
    });

    expect(screen.getByText('Search')).toBeInTheDocument();
  });

  it('does not read required inputs while the component is created', () => {
    setup();

    expect(() => TestBed.createComponent(TestAliasedField)).not.toThrow();
  });

  it('requires per-key overrides to match the message types', () => {
    setup();
    TestBed.runInInjectionContext(() => {
      // @ts-expect-error A number is not a message.
      injectMessages(FAREWELL_MESSAGES, { overrides: { bye: signal(1) } });
    });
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
      injectMessages(GREETING_MESSAGES, { include: ['hello'] });
      injectMessages(GREETING_MESSAGES, { exclude: ['count'] });
      // @ts-expect-error The included count message needs params.
      injectMessages(GREETING_MESSAGES, { include: ['count'] });
    });
  });

  it('does not accept both included and excluded keys', () => {
    setup();
    TestBed.runInInjectionContext(() => {
      // @ts-expect-error Include and exclude cannot be combined.
      injectMessages(GREETING_MESSAGES, { include: ['hello'], exclude: ['hint'] });
    });
  });
});

describe('injectUnresolvedMessages', () => {
  it('binds messages and texts to the locale of the injector', () => {
    setup([{ provide: LOCALE_ID, useValue: 'sv-SE' }]);
    const result = TestBed.runInInjectionContext(() => injectUnresolvedMessages(GREETING_MESSAGES));

    expect(result().hello()).toBe('Hello');
    expect(result().count({ count: 2000 })).toMatch(/^2\s000 visitors$/);
    expect(result().hint()).toBe('Hint');
    expectTypeOf(result()).toEqualTypeOf<{
      readonly hello: () => string;
      readonly count: (params: { count: number }) => string;
      readonly hint: () => string;
    }>();
  });

  it('prefers overrides over providers and ignores undefined overrides', () => {
    setup([GREETING_MESSAGES.provide({ hello: 'Hallo' })]);
    const overrides = signal<PartialMessages<GreetingMessages> | undefined>({ hello: 'Hej', count: undefined });
    const result = TestBed.runInInjectionContext(() => injectUnresolvedMessages(GREETING_MESSAGES, { overrides }));

    expect(result().hello()).toBe('Hej');
    expect(result().count({ count: 1 })).toBe('1 visitor');
    overrides.set(undefined);
    expect(result().hello()).toBe('Hallo');
  });

  it('keeps only included keys or leaves out excluded keys', () => {
    setup();
    const included = TestBed.runInInjectionContext(() =>
      injectUnresolvedMessages(GREETING_MESSAGES, { include: ['count'] }),
    );
    const excluded = TestBed.runInInjectionContext(() =>
      injectUnresolvedMessages(GREETING_MESSAGES, { exclude: ['count'] }),
    );

    expect(Object.keys(included())).toEqual(['count']);
    expect(Object.keys(excluded())).toEqual(['hello', 'hint']);
    expectTypeOf(included()).toEqualTypeOf<{ readonly count: (params: { count: number }) => string }>();
    expectTypeOf(excluded()).toEqualTypeOf<{
      readonly hello: () => string;
      readonly hint: () => string;
    }>();
  });

  it('leaves out overrides of keys that are not selected', () => {
    setup();
    const result = TestBed.runInInjectionContext(() =>
      injectUnresolvedMessages(GREETING_MESSAGES, { overrides: () => ({ hello: 'Hej' }), include: ['count'] }),
    );

    expect(Object.keys(result())).toEqual(['count']);
  });

  it('accepts a string signal for a message with params and per-key overrides', () => {
    setup();
    const count = signal<string | undefined>('Some visitors');
    const result = TestBed.runInInjectionContext(() =>
      injectUnresolvedMessages(GREETING_MESSAGES, { overrides: [{ hello: 'Hallo' }, { count }] }),
    );

    expect(result().hello()).toBe('Hallo');
    expect(result().count({ count: 2 })).toBe('Some visitors');
    count.set(undefined);
    expect(result().count({ count: 2 })).toBe('2 visitors');
  });

  it('leaves out per-key overrides of keys that are not selected', () => {
    setup();
    const result = TestBed.runInInjectionContext(() =>
      injectUnresolvedMessages(GREETING_MESSAGES, { overrides: [{ hello: signal('Hej') }], exclude: ['hello'] }),
    );

    expect(Object.keys(result())).toEqual(['hint', 'count']);
  });

  it('keeps the identity of functions and the result while their messages are unchanged', () => {
    setup();
    const overrides = signal<Partial<GreetingMessages>>({});
    const result = TestBed.runInInjectionContext(() => injectUnresolvedMessages(GREETING_MESSAGES, { overrides }));
    const first = result();

    overrides.set({ hello: 'Hello' });
    expect(result()).toBe(first);
    overrides.set({ hello: 'Hej' });
    expect(result().count).toBe(first.count);
    expect(result().hello).not.toBe(first.hello);
  });

  it('tracks the signals texts read where the functions are called', () => {
    const hello = signal('Hello');
    setup([GREETING_MESSAGES.provide({ hello })]);
    const result = TestBed.runInInjectionContext(() => injectUnresolvedMessages(GREETING_MESSAGES));
    const text = computed(() => result().hello());

    expect(text()).toBe('Hello');
    hello.set('Bonjour');
    expect(text()).toBe('Bonjour');
  });

  it('notifies consumers only when a message changes', () => {
    setup();
    const overrides = signal<Partial<GreetingMessages>>({});
    const runs = vi.fn();
    const result = TestBed.runInInjectionContext(() => {
      const messages = injectUnresolvedMessages(GREETING_MESSAGES, { overrides });
      effect(() => runs(messages()));
      return messages;
    });

    TestBed.tick();
    overrides.set({});
    TestBed.tick();
    expect(runs).toHaveBeenCalledTimes(1);
    expect(result().hello()).toBe('Hello');
  });

  it('throws outside an injection context without an injector', () => {
    expect(() => injectUnresolvedMessages(FAREWELL_MESSAGES)).toThrow();
  });

  it('does not accept both included and excluded keys', () => {
    setup();
    TestBed.runInInjectionContext(() => {
      // @ts-expect-error Include and exclude cannot be combined.
      injectUnresolvedMessages(GREETING_MESSAGES, { include: ['hello'], exclude: ['hint'] });
    });
  });
});
