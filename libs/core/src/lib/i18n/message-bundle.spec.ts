import { Injector, type Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { LocalizedText } from './localization';
import { createMessageBundle } from './message-bundle';

interface TestRegistry {
  greeting: { hello: LocalizedText; hint?: LocalizedText };
  farewell: { bye: LocalizedText };
}

const TEST_MESSAGES = createMessageBundle<TestRegistry>({ name: 'TEST_MESSAGES' });

function setup(providers: Provider[] = []): void {
  TestBed.configureTestingModule({ providers });
}

function childInjector(providers: Provider[]): Injector {
  return Injector.create({ providers, parent: TestBed.inject(Injector) });
}

describe('createMessageBundle', () => {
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
