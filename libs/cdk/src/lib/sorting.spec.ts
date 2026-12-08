import { Component, computed, Injector, input, LOCALE_ID, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  COLLATOR_OPTIONS,
  injectCollator,
  injectSorted,
  injectSortedGroups,
  provideCollatorOptions,
  type SortBy,
  SortDirection,
  type SortedGroup,
  toComparator,
} from './sorting';

interface Item {
  label: string;
  count: number;
}

function item(label: string, count = 0): Item {
  return { label, count };
}

function labels(items: readonly Item[]): string[] {
  return items.map((entry) => entry.label);
}

describe('COLLATOR_OPTIONS', () => {
  it('defaults to numeric, case- and accent-insensitive comparison', () => {
    expect(TestBed.runInInjectionContext(() => COLLATOR_OPTIONS.inject())).toEqual({
      numeric: true,
      sensitivity: 'base',
    });
  });

  it('merges provideCollatorOptions over the defaults', () => {
    TestBed.configureTestingModule({ providers: [provideCollatorOptions({ numeric: false })] });

    expect(TestBed.runInInjectionContext(() => COLLATOR_OPTIONS.inject())).toEqual({
      numeric: false,
      sensitivity: 'base',
    });
  });

  it('merges nested options over the parent options', () => {
    TestBed.configureTestingModule({ providers: [provideCollatorOptions({ sensitivity: 'variant' })] });
    const child = Injector.create({
      providers: [provideCollatorOptions({ numeric: false })],
      parent: TestBed.inject(Injector),
    });

    expect(COLLATOR_OPTIONS.inject({ injector: child })).toEqual({ numeric: false, sensitivity: 'variant' });
  });
});

describe('injectCollator', () => {
  it('compares numbers in numeric order and ignores case and accents', () => {
    const collator = TestBed.runInInjectionContext(() => injectCollator());

    expect(['Item 10', 'item 2', 'Item 1'].toSorted(collator.compare)).toEqual(['Item 1', 'item 2', 'Item 10']);
    expect(collator.compare('Éclair', 'eclair')).toBe(0);
  });

  it('uses the application locale', () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'sv' }] });
    const collator = TestBed.runInInjectionContext(() => injectCollator());

    expect(collator.resolvedOptions().locale).toBe('sv');
    expect(['ö', 'z'].toSorted(collator.compare)).toEqual(['z', 'ö']);
  });

  it('accepts an injector outside an injection context', () => {
    const collator = injectCollator({ injector: TestBed.inject(Injector) });

    expect(collator.compare('a', 'b')).toBeLessThan(0);
  });

  it('throws outside an injection context without an injector', () => {
    expect(() => injectCollator()).toThrow();
  });
});

describe('injectSorted', () => {
  const unsorted = [item('Kidney', 3), item('adrenal gland', 1), item('Heart', 9), item('Blood vasculature', 9)];

  it('sorts by key in ascending order by default', () => {
    const sorted = TestBed.runInInjectionContext(() => injectSorted({ items: unsorted, key: (entry) => entry.label }));

    expect(labels(sorted())).toEqual(['adrenal gland', 'Blood vasculature', 'Heart', 'Kidney']);
  });

  it('sorts in descending order', () => {
    const sorted = TestBed.runInInjectionContext(() =>
      injectSorted({ items: unsorted, key: (entry) => entry.label, direction: 'desc' }),
    );

    expect(labels(sorted())).toEqual(['Kidney', 'Heart', 'Blood vasculature', 'adrenal gland']);
  });

  it('sorts with a custom comparator and keeps the input order of equal items in both directions', () => {
    const direction = signal<SortDirection>('asc');
    const sorted = TestBed.runInInjectionContext(() =>
      injectSorted({ items: unsorted, compare: (a, b) => a.count - b.count, direction }),
    );

    expect(labels(sorted())).toEqual(['adrenal gland', 'Kidney', 'Heart', 'Blood vasculature']);

    direction.set('desc');
    expect(labels(sorted())).toEqual(['Heart', 'Blood vasculature', 'Kidney', 'adrenal gland']);
  });

  it('returns the items unchanged while disabled', () => {
    const disabled = signal(true);
    const sorted = TestBed.runInInjectionContext(() =>
      injectSorted({ items: unsorted, key: (entry) => entry.label, disabled }),
    );

    expect(sorted()).toBe(unsorted);

    disabled.set(false);
    expect(labels(sorted())).toEqual(['adrenal gland', 'Blood vasculature', 'Heart', 'Kidney']);
  });

  it('updates when the items change without changing the input array', () => {
    const items = signal([item('b'), item('a')]);
    const sorted = TestBed.runInInjectionContext(() => injectSorted({ items, key: (entry) => entry.label }));

    expect(labels(sorted())).toEqual(['a', 'b']);
    expect(labels(items())).toEqual(['b', 'a']);

    items.set([item('d'), item('c')]);
    expect(labels(sorted())).toEqual(['c', 'd']);
  });

  it('reads functions as reactive options', () => {
    const descending = signal(false);
    const sorted = TestBed.runInInjectionContext(() =>
      injectSorted({
        items: () => unsorted,
        key: (entry) => entry.label,
        direction: () => (descending() ? 'desc' : 'asc'),
      }),
    );

    descending.set(true);
    expect(labels(sorted())[0]).toBe('Kidney');
  });

  it('uses the injected collator options', () => {
    TestBed.configureTestingModule({ providers: [provideCollatorOptions({ numeric: false })] });
    const sorted = TestBed.runInInjectionContext(() =>
      injectSorted({ items: [item('10'), item('9')], key: (entry) => entry.label }),
    );

    expect(labels(sorted())).toEqual(['10', '9']);
  });

  it('accepts an injector outside an injection context', () => {
    const injector = TestBed.inject(Injector);
    const sorted = runInInjectionContext(injector, () => injectSorted({ items: unsorted, compare: () => 0 }));
    const withInjector = injectSorted({ items: unsorted, key: (entry) => entry.label, injector });

    expect(sorted()).toEqual(unsorted);
    expect(labels(withInjector())[0]).toBe('adrenal gland');
  });

  it('throws outside an injection context without an injector', () => {
    expect(() => injectSorted({ items: unsorted, key: (entry) => entry.label })).toThrow();
  });

  it('rejects both key and compare at the type level', () => {
    TestBed.runInInjectionContext(() => {
      // @ts-expect-error key and compare are mutually exclusive
      injectSorted({ items: unsorted, key: (entry: Item) => entry.label, compare: () => 0 });
      // @ts-expect-error key or compare is required
      injectSorted({ items: unsorted });
    });
  });
});

describe('injectSortedGroups', () => {
  interface Section {
    label: string;
    rank: number;
    formats: readonly Item[];
  }

  const nested = [[item('b'), item('a')], [], [item('d', 2), item('c', 1)]];
  const sections: Section[] = [
    { label: 'Tables', rank: 2, formats: [item('CSV'), item('Apache Parquet')] },
    { label: 'Graphs', rank: 1, formats: [item('Turtle'), item('JSON-LD')] },
  ];

  function groupLabels<G>(groups: readonly SortedGroup<G, Item>[]): string[][] {
    return groups.map(labels);
  }

  it('sorts items within nested arrays, keeping group order and empty groups', () => {
    const sorted = TestBed.runInInjectionContext(() =>
      injectSortedGroups({ groups: nested, key: (entry) => entry.label }),
    );

    expect(groupLabels(sorted())).toEqual([['a', 'b'], [], ['c', 'd']]);
    expect(sorted().map((group) => group.source)).toEqual(nested);
    expect(sorted()[0].source).toBe(nested[0]);
    expect(labels(nested[0])).toEqual(['b', 'a']);
  });

  it('reads items of group objects by property name and keeps the objects as source', () => {
    const sorted = TestBed.runInInjectionContext(() =>
      injectSortedGroups({ groups: sections, groupItems: 'formats', key: (format) => format.label }),
    );

    expect(groupLabels(sorted())).toEqual([
      ['Apache Parquet', 'CSV'],
      ['JSON-LD', 'Turtle'],
    ]);
    expect(sorted()[1].source).toBe(sections[1]);
    expect(labels(sections[0].formats)).toEqual(['CSV', 'Apache Parquet']);
  });

  it('reads items of group objects with an accessor', () => {
    const sorted = TestBed.runInInjectionContext(() =>
      injectSortedGroups({
        groups: sections,
        groupItems: (section) => section.formats,
        key: (format) => format.label,
        direction: 'desc',
      }),
    );

    expect(groupLabels(sorted())).toEqual([
      ['CSV', 'Apache Parquet'],
      ['Turtle', 'JSON-LD'],
    ]);
  });

  it('sorts groups by groupKey and groupDirection', () => {
    const groupDirection = signal<SortDirection>('asc');
    const sorted = TestBed.runInInjectionContext(() =>
      injectSortedGroups({
        groups: sections,
        groupItems: 'formats',
        key: (format) => format.label,
        groupKey: (section) => section.label,
        groupDirection,
      }),
    );

    expect(sorted().map((group) => group.source.label)).toEqual(['Graphs', 'Tables']);

    groupDirection.set('desc');
    expect(sorted().map((group) => group.source.label)).toEqual(['Tables', 'Graphs']);
  });

  it('sorts groups with groupCompare and items with compare, keeping equal items in input order', () => {
    const groups = [[item('x', 1), item('y', 0), item('z', 1)], [item('w', 5)]];
    const sorted = TestBed.runInInjectionContext(() =>
      injectSortedGroups({
        groups,
        compare: (a, b) => a.count - b.count,
        direction: 'desc',
        groupCompare: (a, b) => a.length - b.length,
      }),
    );

    expect(groupLabels(sorted())).toEqual([['w'], ['x', 'z', 'y']]);
  });

  it('keeps the input order of groups and items while disabled', () => {
    const disabled = signal(true);
    const sorted = TestBed.runInInjectionContext(() =>
      injectSortedGroups({
        groups: sections,
        groupItems: 'formats',
        key: (format) => format.label,
        groupKey: (section) => section.label,
        disabled,
      }),
    );

    expect(groupLabels(sorted())).toEqual([
      ['CSV', 'Apache Parquet'],
      ['Turtle', 'JSON-LD'],
    ]);
    expect(sorted()[0]).not.toBe(sections[0].formats);
    expect(sorted()[0].source).toBe(sections[0]);

    disabled.set(false);
    expect(sorted().map((group) => group.source.label)).toEqual(['Graphs', 'Tables']);
  });

  it('updates when the groups change', () => {
    const groups = signal([[item('b'), item('a')]]);
    const sorted = TestBed.runInInjectionContext(() => injectSortedGroups({ groups, key: (entry) => entry.label }));

    expect(groupLabels(sorted())).toEqual([['a', 'b']]);

    groups.set([[item('d'), item('c')], [item('e')]]);
    expect(groupLabels(sorted())).toEqual([['c', 'd'], ['e']]);
  });

  it('accepts an injector outside an injection context', () => {
    const sorted = injectSortedGroups({
      groups: nested,
      key: (entry) => entry.label,
      injector: TestBed.inject(Injector),
    });

    expect(groupLabels(sorted())[0]).toEqual(['a', 'b']);
  });

  it('throws outside an injection context without an injector', () => {
    expect(() => injectSortedGroups({ groups: nested, key: (entry) => entry.label })).toThrow();
  });

  it('rejects invalid option combinations at the type level', () => {
    TestBed.runInInjectionContext(() => {
      // @ts-expect-error key and compare are mutually exclusive
      injectSortedGroups({ groups: nested, key: (entry: Item) => entry.label, compare: () => 0 });
      // @ts-expect-error groupKey and groupCompare are mutually exclusive
      injectSortedGroups({ groups: nested, compare: () => 0, groupKey: () => '', groupCompare: () => 0 });
      // @ts-expect-error groupItems must name an array property
      injectSortedGroups({ groups: sections, groupItems: 'label', compare: () => 0 });
      // @ts-expect-error group objects need groupItems
      injectSortedGroups({ groups: sections, compare: () => 0 });
    });
  });

  it('infers item and source types', () => {
    TestBed.runInInjectionContext(() => {
      const fromArrays = injectSortedGroups({ groups: nested, key: (entry) => entry.label });
      const fromKey = injectSortedGroups({ groups: sections, groupItems: 'formats', key: (format) => format.label });

      expectTypeOf(fromArrays()).toEqualTypeOf<readonly SortedGroup<readonly Item[], Item>[]>();
      expectTypeOf(fromKey()).toEqualTypeOf<readonly SortedGroup<Section, Item>[]>();
    });
  });
});

describe('toComparator', () => {
  interface Format {
    label: string;
    description: string;
  }

  const formats: Format[] = [
    { label: 'Item 10', description: 'b' },
    { label: 'item 2', description: 'c' },
    { label: 'Item 1', description: 'a' },
  ];

  function sortWith(sort: SortBy<Format>): string[] {
    const compare = TestBed.runInInjectionContext(() => toComparator(() => sort, 'label'));
    return formats.toSorted(compare).map((format) => format.label);
  }

  it('sorts by the default property with the injected collator while the sort is undefined', () => {
    expect(sortWith(undefined)).toEqual(['Item 1', 'item 2', 'Item 10']);
  });

  it('sorts by the named property', () => {
    expect(sortWith('description')).toEqual(['Item 1', 'Item 10', 'item 2']);
  });

  it('uses a compare function as is', () => {
    expect(sortWith((a, b) => b.description.localeCompare(a.description))).toEqual(['item 2', 'Item 10', 'Item 1']);
  });

  it('treats every pair as equal while the sort is null', () => {
    expect(sortWith(null)).toEqual(['Item 10', 'item 2', 'Item 1']);
  });

  it('reads the sort on every comparison', () => {
    const sort = signal<SortBy<Format>>('label');
    const compare = TestBed.runInInjectionContext(() => toComparator(sort, 'label'));
    const sorted = computed(() => formats.toSorted(compare).map((format) => format.label));

    expect(sorted()).toEqual(['Item 1', 'item 2', 'Item 10']);
    sort.set('description');
    expect(sorted()).toEqual(['Item 1', 'Item 10', 'item 2']);
  });

  it('uses a given collator', () => {
    const compare = toComparator<Format>(() => undefined, 'label', new Intl.Collator('en'));

    expect(formats.toSorted(compare).map((format) => format.label)).toEqual(['Item 1', 'Item 10', 'item 2']);
  });

  it('injects the collator from a given injector outside an injection context', () => {
    TestBed.configureTestingModule({ providers: [provideCollatorOptions({ numeric: false })] });
    const compare = toComparator<Format>(() => undefined, 'label', { injector: TestBed.inject(Injector) });

    expect(formats.toSorted(compare).map((format) => format.label)).toEqual(['Item 1', 'Item 10', 'item 2']);
  });

  it('throws outside an injection context without a collator or injector', () => {
    expect(() => toComparator<Format>(() => undefined, 'label')).toThrow();
  });

  it('accepts a required input from a field initializer', () => {
    @Component({ template: '' })
    class SortHost {
      readonly sort = input.required<SortBy<Format>>();
      readonly compare = toComparator(this.sort, 'label');
    }

    const fixture = TestBed.createComponent(SortHost);
    fixture.componentRef.setInput('sort', 'description');

    expect(formats.toSorted(fixture.componentInstance.compare).map((format) => format.label)).toEqual([
      'Item 1',
      'Item 10',
      'item 2',
    ]);
  });
});
