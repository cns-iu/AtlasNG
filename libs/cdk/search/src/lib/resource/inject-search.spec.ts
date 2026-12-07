import { Component, Injector, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render } from '@testing-library/angular';
import { DefaultSearchEngine } from '../default-engine/default-engine';
import { injectSearch, InjectSearchOptions } from './inject-search';
import { SearchEngine } from '../engine/search-engine';
import { provideSearch, withCustomEngine } from '../providers';
import { SearchFieldSpec, SearchFilter, SearchIndex, SearchResult, SearchSuggestion } from '../engine/types';

interface Organ {
  label: string;
  description: string;
}

const ORGANS: Organ[] = [
  { label: 'Left Kidney', description: 'Filters blood' },
  { label: 'Heart', description: 'Pumps blood' },
  { label: 'Heartwood', description: 'Not an organ' },
];

function setup<T>(options: InjectSearchOptions<T>) {
  return TestBed.runInInjectionContext(() => injectSearch(options));
}

function labels(items: readonly Organ[]): string[] {
  return items.map((item) => item.label);
}

class DeferredEngine implements SearchEngine {
  readonly #engine = new DefaultSearchEngine();
  readonly pending: { resolve: () => void; reject: (error: unknown) => void }[] = [];

  createIndex<T>(items: readonly T[], fields?: readonly SearchFieldSpec<T>[]): SearchIndex<T> {
    const index = this.#engine.createIndex(items, fields);
    return {
      search: (query) =>
        new Promise<readonly SearchResult<T>[]>((resolve, reject) => {
          this.pending.push({ resolve: () => resolve(index.search(query)), reject });
        }),
      suggest: (term, limit, filter) => Promise.resolve(index.suggest(term, limit, filter)),
    };
  }
}

function values(suggestions: readonly SearchSuggestion[]): string[] {
  return suggestions.map((suggestion) => suggestion.value);
}

@Component({ selector: 'ang-generic-list', template: '' })
class GenericList<T extends { label: string }> {
  readonly options = input<readonly T[]>([]);
  readonly term = input('');
  readonly search = injectSearch({
    items: this.options,
    term: this.term,
    fields: ['label'],
    suggestionField: 'label',
    order: 'source',
  });
}

@Component({ selector: 'ang-required-input-list', template: '' })
class RequiredInputList {
  readonly options = input.required<readonly Organ[]>();
  readonly term = input.required<string>();
  readonly debounce = input.required<number>();
  readonly minLength = input.required<number>();
  readonly limit = input.required<number>();
  readonly search = injectSearch({
    items: this.options,
    term: this.term,
    debounce: this.debounce,
    minLength: this.minLength,
    limit: this.limit,
    fields: ['label'],
  });
}

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  TestBed.tick();
}

describe('injectSearch', () => {
  it('returns every item for an empty term and ranked matches otherwise', () => {
    const term = signal('');
    const search = setup({ items: ORGANS, term });
    expect(search.value()).toEqual(ORGANS.map((item) => ({ item })));
    expect(search.suggestions.value()).toEqual([]);
    expect(search.isLoading()).toBe(false);

    term.set('heart');
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);
    expect(search.value()[0].matches).toEqual([{ field: 'label', value: 'Heart', ranges: [[0, 5]] }]);
  });

  it('rebuilds the index only when the items or fields change', () => {
    const engine = new DefaultSearchEngine();
    const createIndex = vi.spyOn(engine, 'createIndex');
    const items = signal(ORGANS);
    const fields = signal<(keyof Organ)[]>(['label']);
    const term = signal('blood');
    const search = setup({ items, term, fields, engine });

    expect(search.items()).toEqual([]);
    term.set('heart');
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);
    expect(createIndex).toHaveBeenCalledTimes(1);

    fields.set(['description']);
    term.set('blood');
    expect(labels(search.items())).toEqual(['Left Kidney', 'Heart']);
    items.set(ORGANS.slice(1));
    expect(labels(search.items())).toEqual(['Heart']);
    expect(createIndex).toHaveBeenCalledTimes(3);
  });

  it('returns every item for terms shorter than the minimum length', () => {
    TestBed.configureTestingModule({ providers: [provideSearch({ minLength: 3 })] });
    const term = signal('he');
    const search = setup({ items: ORGANS, term, suggestionField: 'label' });
    expect(search.items()).toEqual(ORGANS);
    expect(search.suggestions.value()).toEqual([]);

    term.set('hea');
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);
  });

  it('applies the result limit to terms shorter than the minimum length', () => {
    const search = setup({ items: ORGANS, term: '', limit: 2 });

    expect(search.items()).toEqual(ORGANS.slice(0, 2));
  });

  it('does not build the suggestion index while the term is too short', () => {
    const engine = new DefaultSearchEngine();
    const createIndex = vi.spyOn(engine, 'createIndex');
    const term = signal('');
    const search = setup({ items: ORGANS, term, engine, suggestionField: 'label' });
    expect(search.suggestions.value()).toEqual([]);
    expect(createIndex).not.toHaveBeenCalledWith(ORGANS, ['label']);

    term.set('heart');
    expect(values(search.suggestions.value())).toEqual(['Heart', 'Heartwood']);
    expect(createIndex).toHaveBeenCalledWith(ORGANS, ['label']);
  });

  it('reads options from required inputs that are not set yet', async () => {
    const { fixture } = await render(RequiredInputList, {
      inputs: { options: ORGANS, term: 'heart', debounce: 0, minLength: 1, limit: 1 },
    });

    expect(labels(fixture.componentInstance.search.items())).toEqual(['Heart']);
  });

  it('applies the result limit and order from the options', () => {
    const limit = signal<number | undefined>(1);
    const order = signal<'rank' | 'source' | undefined>(undefined);
    const items = [{ label: 'Heartwood' }, { label: 'Heart' }];
    const search = setup({ items, term: 'heart', limit, order });
    expect(search.items()).toEqual([items[1]]);

    order.set('source');
    expect(search.items()).toEqual([items[0]]);
    limit.set(undefined);
    expect(search.value()).toEqual([
      expect.objectContaining({ item: items[0] }),
      expect.objectContaining({ item: items[1], matches: [{ field: 'label', value: 'Heart', ranges: [[0, 5]] }] }),
    ]);
  });

  it('applies the filter while the term is empty or too short', () => {
    const term = signal('');
    const filter = signal<SearchFilter<Organ> | undefined>((organ) => organ.label !== 'Heart');
    const search = setup({ items: ORGANS, term, filter, minLength: 3 });
    expect(labels(search.items())).toEqual(['Left Kidney', 'Heartwood']);

    term.set('he');
    expect(labels(search.items())).toEqual(['Left Kidney', 'Heartwood']);
    filter.set(undefined);
    expect(search.items()).toEqual(ORGANS);
  });

  it('applies filter changes to the results and suggestions without rebuilding the index', () => {
    const engine = new DefaultSearchEngine();
    const createIndex = vi.spyOn(engine, 'createIndex');
    const filter = signal<SearchFilter<Organ> | undefined>(undefined);
    const search = setup({ items: ORGANS, term: 'heart', filter, limit: 1, suggestionField: 'label', engine });
    expect(labels(search.items())).toEqual(['Heart']);
    expect(values(search.suggestions.value())).toEqual(['Heart', 'Heartwood']);
    expect(createIndex).toHaveBeenCalledTimes(2);

    filter.set((organ) => organ.label !== 'Heart');
    expect(labels(search.items())).toEqual(['Heartwood']);
    expect(values(search.suggestions.value())).toEqual(['Heartwood']);

    filter.set(() => false);
    expect(search.items()).toEqual([]);
    expect(search.suggestions.value()).toEqual([]);
    expect(createIndex).toHaveBeenCalledTimes(2);
  });

  it('reads the filter from a function that returns the predicate', () => {
    const hidden = signal('Heart');
    const predicate = vi.fn((organ: Organ) => organ.label !== hidden());
    const search = setup({ items: ORGANS, term: 'heart', filter: () => predicate });
    expect(labels(search.items())).toEqual(['Heartwood']);
    expect(predicate.mock.calls.every((args) => args.length === 1)).toBe(true);

    // A predicate is not a getter: passing one directly would call it without an item
    // @ts-expect-error Predicates must be wrapped in a signal or function
    const options: InjectSearchOptions<Organ> = { items: ORGANS, term: '', filter: predicate };
    expect(options.filter).toBe(predicate);
  });

  it('drops results for a previous filter while an asynchronous request is pending', async () => {
    const engine = new DeferredEngine();
    const filter = signal<SearchFilter<Organ> | undefined>(undefined);
    const search = setup({ items: ORGANS, term: 'heart', filter, engine, suggestionField: 'label' });
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);

    filter.set((organ) => organ.label !== 'Heart');
    expect(search.items()).toEqual([]);
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(labels(search.items())).toEqual(['Heartwood']);
    expect(values(search.suggestions.value())).toEqual(['Heartwood']);
  });

  it('suggests values of the suggestion field with their ranges', () => {
    const term = signal('heart');
    const search = setup({ items: ORGANS, term, suggestionField: 'label', suggestionLimit: 1 });
    expect(search.suggestions.value()).toEqual([{ value: 'Heart', ranges: [[0, 5]] }]);
    expect(setup({ items: ORGANS, term }).suggestions.value()).toEqual([]);
  });

  it('suggests primitive items without a suggestion field', () => {
    expect(setup({ items: ['Heart', 42, 'Kidney'], term: 'e' }).suggestions.value()).toEqual([
      { value: 'Heart', ranges: [[1, 2]] },
      { value: 'Kidney', ranges: [[4, 5]] },
    ]);
  });

  it('reads every option reactively', () => {
    const minLength = signal<number | undefined>(3);
    const suggestionLimit = signal<number | undefined>(1);
    const suggestionField = signal<'label' | undefined>('label');
    const engine = signal<SearchEngine | undefined>(undefined);
    const term = signal('he');
    const search = setup({ items: ORGANS, term, minLength, suggestionLimit, suggestionField, engine });
    expect(search.items()).toEqual(ORGANS);

    minLength.set(undefined);
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);
    expect(values(search.suggestions.value())).toEqual(['Heart']);
    suggestionLimit.set(undefined);
    expect(values(search.suggestions.value())).toEqual(['Heart', 'Heartwood']);
    suggestionField.set(undefined);
    expect(search.suggestions.value()).toEqual([]);

    engine.set({ createIndex: <T>(items: readonly T[]) => ({ search: () => [{ item: items[0] }] }) });
    expect(search.items()).toEqual([ORGANS[0]]);
  });

  it('reads options from functions reactively', () => {
    const state = signal({ term: 'he', limit: 1 });
    const search = setup({ items: ORGANS, term: () => state().term, limit: () => state().limit, minLength: () => 3 });
    expect(search.items()).toEqual([ORGANS[0]]);

    state.set({ term: 'heart', limit: 1 });
    expect(labels(search.items())).toEqual(['Heart']);
  });

  it('type-checks keys inside generic components', async () => {
    const options = [
      { label: 'Heartwood', id: 1 },
      { label: 'Heart', id: 2 },
    ];
    const { fixture } = await render(GenericList<{ label: string; id: number }>, {
      inputs: { options, term: 'heart' },
    });
    const { search } = fixture.componentInstance;
    expect(search.items()).toEqual(options);
    expect(values(search.suggestions.value())).toEqual(['Heart', 'Heartwood']);
  });

  it('returns no suggestions when the index cannot suggest', () => {
    const engine: SearchEngine = { createIndex: () => ({ search: () => [] }) };
    expect(setup({ items: ORGANS, term: 'heart', suggestionField: 'label', engine }).suggestions.value()).toEqual([]);
  });

  it('reads the debounce reactively', () => {
    vi.useFakeTimers();
    try {
      const debounce = signal<number | undefined>(undefined);
      const term = signal('');
      const search = setup({ items: ORGANS, term, debounce });

      term.set('heart');
      expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);

      debounce.set(200);
      TestBed.tick();
      term.set('kidney');
      TestBed.tick();
      expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);
      vi.advanceTimersByTime(200);
      expect(labels(search.items())).toEqual(['Left Kidney']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('debounces the term but applies short terms immediately', () => {
    vi.useFakeTimers();
    try {
      TestBed.configureTestingModule({ providers: [provideSearch({ debounce: 300 })] });
      const term = signal('');
      const search = setup({ items: ORGANS, term });
      TestBed.tick();

      term.set('heart');
      TestBed.tick();
      expect(search.items()).toEqual(ORGANS);
      vi.advanceTimersByTime(300);
      expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);

      term.set('kidney');
      TestBed.tick();
      vi.advanceTimersByTime(100);
      term.set('');
      TestBed.tick();
      expect(search.items()).toEqual(ORGANS);
      vi.advanceTimersByTime(300);
      expect(search.items()).toEqual(ORGANS);
    } finally {
      vi.useRealTimers();
    }
  });

  it('resolves asynchronous engines and keeps previous results while loading', async () => {
    const engine = new DeferredEngine();
    const term = signal('heart');
    const search = setup({ items: ORGANS, term, engine, suggestionField: 'label' });

    expect(search.items()).toEqual([]);
    expect(search.isLoading()).toBe(true);
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);
    expect(values(search.suggestions.value())).toEqual(['Heart', 'Heartwood']);
    expect(search.isLoading()).toBe(false);

    term.set('kidney');
    expect(search.isLoading()).toBe(true);
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(labels(search.items())).toEqual(['Left Kidney']);
  });

  it('drops results for previous items while an asynchronous request is pending', async () => {
    const engine = new DeferredEngine();
    const items = signal(ORGANS);
    const search = setup({ items, term: 'heart', engine });
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);

    items.set(ORGANS.slice(2));
    expect(search.items()).toEqual([]);
    expect(search.isLoading()).toBe(true);
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(labels(search.items())).toEqual(['Heartwood']);
  });

  it('reports the status of synchronous and asynchronous searches', async () => {
    const sync = setup({ items: ORGANS, term: 'heart' });
    expect(sync.status()).toBe('resolved');
    expect(sync.hasValue()).toBe(true);
    expect(sync.snapshot()).toEqual({ status: 'resolved', value: sync.value() });
    expect(sync.suggestions.status()).toBe('resolved');

    const engine = new DeferredEngine();
    const search = setup({ items: ORGANS, term: 'heart', engine });
    expect(search.status()).toBe('loading');
    expect(search.snapshot()).toEqual({ status: 'loading', value: [] });
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(search.status()).toBe('resolved');
    expect(search.error()).toBeUndefined();
  });

  it('exposes errors of asynchronous engines', async () => {
    const engine = new DeferredEngine();
    const term = signal('heart');
    const search = setup({ items: ORGANS, term, engine });
    await settle();
    engine.pending.shift()?.reject(new Error('offline'));
    await settle();
    expect(search.status()).toBe('error');
    expect(search.error()).toEqual(new Error('offline'));
    expect(search.hasValue()).toBe(false);
    expect(() => search.value()).toThrow();
    expect(search.items()).toEqual([]);
    expect(search.isLoading()).toBe(false);
    expect(search.suggestions.status()).toBe('resolved');

    term.set('kidney');
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(search.status()).toBe('resolved');
    expect(labels(search.items())).toEqual(['Left Kidney']);
  });

  it('wraps errors that are not Error instances', async () => {
    const engine = new DeferredEngine();
    const search = setup({ items: ORGANS, term: 'heart', engine });
    await settle();
    engine.pending.shift()?.reject('offline');
    await settle();
    expect(search.error()).toBeInstanceOf(Error);
  });

  it('reports suggestion errors separately from the results', async () => {
    const engine: SearchEngine = {
      createIndex: <T>(items: readonly T[]) => ({
        search: () => items.map((item) => ({ item })),
        suggest: () => Promise.reject(new Error('no suggestions')),
      }),
    };
    const search = setup({ items: ORGANS, term: 'heart', suggestionField: 'label', engine });
    expect(search.suggestions.isLoading()).toBe(true);
    await settle();
    expect(search.suggestions.status()).toBe('error');
    expect(search.suggestions.error()).toEqual(new Error('no suggestions'));
    expect(search.status()).toBe('resolved');
    expect(search.items()).toEqual(ORGANS);
  });

  it('reloads synchronous searches', () => {
    let calls = 0;
    const engine: SearchEngine = {
      createIndex: <T>(items: readonly T[]) => ({ search: () => [{ item: items[calls++] }] }),
    };
    const search = setup({ items: ORGANS, term: 'heart', engine });
    expect(search.items()).toEqual([ORGANS[0]]);
    expect(search.reload()).toBe(true);
    expect(search.items()).toEqual([ORGANS[1]]);
  });

  it('reloads asynchronous searches and keeps the results while loading', async () => {
    const engine = new DeferredEngine();
    const search = setup({ items: ORGANS, term: 'heart', engine });
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);

    expect(search.reload()).toBe(true);
    expect(search.isLoading()).toBe(true);
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);
    await settle();
    engine.pending.shift()?.resolve();
    await settle();
    expect(search.isLoading()).toBe(false);
    expect(labels(search.items())).toEqual(['Heart', 'Heartwood']);
  });

  it('stops debouncing and reloading when destroyed', () => {
    vi.useFakeTimers();
    try {
      const term = signal('');
      const search = setup({ items: ORGANS, term, debounce: 100 });
      search.destroy();
      search.destroy();

      term.set('heart');
      TestBed.tick();
      vi.advanceTimersByTime(100);
      expect(search.items()).toEqual(ORGANS);
      expect(search.reload()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('uses the engine provided by a component', async () => {
    const engine: SearchEngine = { createIndex: <T>(items: readonly T[]) => ({ search: () => [{ item: items[1] }] }) };

    @Component({
      template: '',
      providers: [
        provideSearch(
          {},
          withCustomEngine(() => engine),
        ),
      ],
    })
    class Host {
      readonly search = injectSearch({ items: ORGANS, term: 'x' });
    }

    const { fixture } = await render(Host);
    expect(fixture.componentInstance.search.items()).toEqual([ORGANS[1]]);
  });

  it('accepts an injector outside an injection context', () => {
    const injector = TestBed.inject(Injector);
    expect(injectSearch({ items: ORGANS, term: 'heart', injector }).items()).toHaveLength(2);
    expect(() => injectSearch({ items: ORGANS, term: 'heart' })).toThrow();
  });
});
