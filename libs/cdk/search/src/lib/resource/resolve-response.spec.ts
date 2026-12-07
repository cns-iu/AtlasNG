import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SearchResponse } from '../engine/types';
import { ContextualResponse, resolveResponse } from './resolve-response';

interface Deferred {
  promise: Promise<readonly string[]>;
  resolve: (value: readonly string[]) => void;
  reject: (error: unknown) => void;
}

function deferred(): Deferred {
  let resolve!: Deferred['resolve'];
  let reject!: Deferred['reject'];
  const promise = new Promise<readonly string[]>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  TestBed.tick();
}

describe('resolveResponse', () => {
  const contextA = {};
  const contextB = {};

  function setup(response: SearchResponse<string>, context: object = contextA) {
    const source = signal<ContextualResponse<string>>({ response, context });
    const resolved = resolveResponse(source, TestBed.inject(Injector));
    return { source, resolved, snapshot: resolved.snapshot };
  }

  it('resolves synchronous responses immediately', () => {
    const { source, snapshot } = setup(['a']);
    expect(snapshot()).toEqual({ status: 'resolved', value: ['a'] });

    source.set({ response: ['b'], context: contextA });
    expect(snapshot()).toEqual({ status: 'resolved', value: ['b'] });
  });

  it('recovers from a rejected promise when a new response resolves', async () => {
    const first = deferred();
    const { source, snapshot } = setup(first.promise);
    await settle();
    first.reject(new Error('offline'));
    await settle();
    expect(snapshot()).toEqual({ status: 'error', error: new Error('offline') });

    const second = deferred();
    source.set({ response: second.promise, context: contextA });
    await settle();
    expect(snapshot().status).toBe('loading');
    second.resolve(['b']);
    await settle();
    expect(snapshot()).toEqual({ status: 'resolved', value: ['b'] });
  });

  it('keeps the previous value while pending only in the same context', async () => {
    const first = deferred();
    const { source, snapshot } = setup(first.promise);
    await settle();
    first.resolve(['a']);
    await settle();
    expect(snapshot()).toEqual({ status: 'resolved', value: ['a'] });

    source.set({ response: deferred().promise, context: contextA });
    await settle();
    expect(snapshot()).toEqual({ status: 'loading', value: ['a'] });

    source.set({ response: deferred().promise, context: contextB });
    await settle();
    expect(snapshot()).toEqual({ status: 'loading', value: [] });
  });

  it('ignores a stale response that resolves after a newer one was requested', async () => {
    const stale = deferred();
    const { source, snapshot } = setup(stale.promise);
    await settle();

    const latest = deferred();
    source.set({ response: latest.promise, context: contextA });
    await settle();
    stale.resolve(['stale']);
    await settle();
    expect(snapshot().status).toBe('loading');

    latest.resolve(['latest']);
    await settle();
    expect(snapshot()).toEqual({ status: 'resolved', value: ['latest'] });
  });

  it('stops resolving when destroyed', async () => {
    const pending = deferred();
    const { resolved, snapshot } = setup(pending.promise);
    await settle();

    resolved.destroy();
    pending.resolve(['a']);
    await settle();
    expect(snapshot()).not.toEqual({ status: 'resolved', value: ['a'] });
  });
});
