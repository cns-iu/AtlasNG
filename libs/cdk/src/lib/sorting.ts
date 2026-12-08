import { computed, LOCALE_ID, Provider, Signal } from '@angular/core';
import {
  asSignal,
  createConfigurationToken,
  InjectorOptions,
  MaybeSignalLike,
  resolveInjector,
  SignalLike,
  type,
} from '@atlasng/core';
import type { ConditionalKeys, RequireExactlyOne, RequireOneOrNone, Simplify } from 'type-fest';

/** Sort direction: ascending (`'asc'`) or descending (`'desc'`). */
export type SortDirection = 'asc' | 'desc';

/** Compares two values: negative when `a` comes first, positive when `b` comes first, and `0` when they are equal. */
export type Comparator<T> = (a: T, b: T) => number;

/**
 * Order of a list: the name of a string property sorts by that property, a compare function sorts with it,
 * `undefined` sorts by a default property, and `null` keeps the given order.
 */
export type SortBy<T> = ConditionalKeys<T, string> | Comparator<T> | null | undefined;

/**
 * Sorted items of a group, tagged with the group they came from. A plain readonly array, so templates can iterate it
 * directly.
 */
export type SortedGroup<G, T> = readonly T[] & {
  /** Group the items came from: the input array for nested arrays, otherwise the group object. */
  readonly source: G;
};

/**
 * Where a group's items are: the name of a property holding them, or a function returning them.
 */
export type GroupItems<G, T> = ConditionalKeys<G, readonly T[]> | ((group: G) => readonly T[]);

/** Element type of the array held by property `K` of `G`. */
type ItemOf<G, K extends keyof G> = G[K] extends readonly (infer T)[] ? T : never;

/** Item order: exactly one of `key` and `compare`, and an optional direction. */
type ItemSortOptions<T> = RequireExactlyOne<
  {
    /** String to sort each item by, compared with {@link injectCollator}. Exclusive with `compare`. */
    key: (item: T) => string;
    /** Custom comparator, used in place of the collator. Exclusive with `key`. */
    compare: Comparator<T>;
    /** Sort direction. Defaults to `'asc'`. Items that compare equal keep their input order in both directions. */
    direction?: MaybeSignalLike<SortDirection | undefined>;
  },
  'key' | 'compare'
>;

/** Group order: at most one of `groupKey` and `groupCompare`. Without either, groups keep their input order. */
type GroupSortOptions<G> = RequireOneOrNone<
  {
    /** String to sort each group by, compared with {@link injectCollator}. Exclusive with `groupCompare`. */
    groupKey: (group: G) => string;
    /** Custom group comparator, used in place of the collator. Exclusive with `groupKey`. */
    groupCompare: Comparator<G>;
    /** Group sort direction. Defaults to `'asc'`. Groups that compare equal keep their input order. */
    groupDirection?: MaybeSignalLike<SortDirection | undefined>;
  },
  'groupKey' | 'groupCompare'
>;

/**
 * Options for {@link injectSortedGroups}. Exactly one of `key` and `compare` orders the items within each group, and
 * at most one of `groupKey` and `groupCompare` orders the groups. `groupItems` locates the items of a group object
 * and is left out for nested arrays. Functions are not read reactively; `groups`, `direction`, `groupDirection`, and
 * `disabled` accept a value, signal, or function.
 */
export type InjectSortedGroupsOptions<G, T> = Simplify<
  {
    /** Groups to sort: nested arrays, or group objects together with `groupItems`. Input arrays are never changed. */
    groups: MaybeSignalLike<readonly G[]>;
    /** Where the items of a group are. Left out when the groups are arrays of items. */
    groupItems?: GroupItems<G, T>;
    /** Whether to keep the input order of both groups and items. Defaults to `false`. */
    disabled?: MaybeSignalLike<boolean | undefined>;
  } & ItemSortOptions<T> &
    GroupSortOptions<G> &
    InjectorOptions
>;

/**
 * Options for {@link injectSorted}. Exactly one of `key` and `compare` sets the order. Both are plain functions that
 * are not read reactively; `items`, `direction`, and `disabled` accept a value, signal, or function.
 */
export type InjectSortedOptions<T> = Simplify<
  {
    /** Items to sort. The input array is never changed. */
    items: MaybeSignalLike<readonly T[]>;
    /** Whether to return the items in their input order instead of sorting them. Defaults to `false`. */
    disabled?: MaybeSignalLike<boolean | undefined>;
  } & ItemSortOptions<T> &
    InjectorOptions
>;

/**
 * Collator options used by {@link injectCollator}. Defaults to numeric, case- and accent-insensitive comparison. A
 * provided configuration is merged over the configuration of its parent injector.
 */
export const COLLATOR_OPTIONS = createConfigurationToken({
  name: 'COLLATOR_OPTIONS',
  config: type<Intl.CollatorOptions>(),
  defaults: () => ({ numeric: true, sensitivity: 'base' }),
  inherit: true,
});

/**
 * Overrides the collator options used by {@link injectCollator}, {@link injectSorted}, and {@link injectSortedGroups}.
 *
 * @param options Options passed to `Intl.Collator`, or a factory run in an injection context that returns them. They
 * are merged over the defaults and the options of parent injectors.
 * @returns A provider for {@link COLLATOR_OPTIONS}.
 */
export function provideCollatorOptions(options: Intl.CollatorOptions | (() => Intl.CollatorOptions)): Provider {
  return COLLATOR_OPTIONS.provide(options);
}

/**
 * Creates a collator for the application locale (`LOCALE_ID`) and the injected {@link COLLATOR_OPTIONS}. Must be
 * called in an injection context unless an injector is provided.
 *
 * @param options Collator options.
 * @returns A collator whose `compare` method orders strings for display.
 * @example
 * readonly #collator = injectCollator();
 * readonly sorted = computed(() => this.names().toSorted(this.#collator.compare));
 */
export function injectCollator(options?: InjectorOptions): Intl.Collator {
  const injector = resolveInjector(injectCollator, options);
  return new Intl.Collator(injector.get(LOCALE_ID), COLLATOR_OPTIONS.inject({ injector }));
}

/**
 * Creates a comparator that follows a sort read on every comparison, so it works with component inputs and a
 * surrounding `computed` tracks it. Property values are compared with a collator. Without a collator, one is created
 * with {@link injectCollator}, which must then be called in an injection context unless an injector is provided.
 *
 * @param sort Signal or function returning the current sort, for example a component input. Read only when comparing.
 * @param defaultKey Property to sort by while the sort is `undefined`.
 * @param options Collator that compares property values, or injector options used to create one.
 * @returns A comparator that returns `0` for every pair while the sort is `null`.
 * @example
 * protected readonly formatGroups = injectSortedGroups({
 *   groups: this.groups,
 *   compare: toComparator(this.sort, 'label'),
 *   disabled: () => this.sort() === null,
 * });
 */
export function toComparator<T>(
  sort: SignalLike<SortBy<T>>,
  defaultKey: ConditionalKeys<T, string>,
  options?: Intl.Collator | InjectorOptions,
): Comparator<T> {
  const collator = options instanceof Intl.Collator ? options : injectCollator(options);
  return (a, b) => {
    const current = sort();
    if (typeof current === 'function') {
      return current(a, b);
    } else if (current === null) {
      return 0;
    }

    const key = current ?? defaultKey;
    return collator.compare(a[key] as string, b[key] as string);
  };
}

/**
 * Sorts a list of items and exposes them as a signal that updates when the items, direction, or disabled state
 * change. Must be called in an injection context unless an injector is provided.
 *
 * @param options Sort options.
 * @returns A signal of the sorted items, or of the input items while sorting is disabled.
 * @example
 * readonly options = input.required<Option[]>();
 * readonly sorted = injectSorted({ items: this.options, key: (option) => option.label });
 */
export function injectSorted<T>(options: InjectSortedOptions<T>): Signal<readonly T[]> {
  const injector = resolveInjector(injectSorted, options);
  const collator = injectCollator({ injector });
  const sort = createSorter(options.key, options.compare, options.direction, collator);

  const items = asSignal(options.items);
  const disabled = asSignal(options.disabled);

  return computed(() => (disabled() ? items() : sort(items())));
}

/**
 * Sorts groups of items, keeping each item in its group, and exposes them as a signal that updates when the groups,
 * directions, or disabled state change. Items are sorted within each group; groups keep their input order unless
 * `groupKey` or `groupCompare` is given. Empty groups are kept. Must be called in an injection context unless an
 * injector is provided.
 *
 * This overload sorts nested arrays: each group is an array of items.
 *
 * @param options Sort options without `groupItems`.
 * @returns A signal of the sorted groups. Each is a new array of sorted items whose `source` is the input array.
 * @example
 * readonly formatGroups = input.required<Format[][]>();
 * readonly sorted = injectSortedGroups({ groups: this.formatGroups, key: (format) => format.label });
 */
export function injectSortedGroups<T>(
  options: InjectSortedGroupsOptions<readonly T[], T> & { groupItems?: undefined },
): Signal<readonly SortedGroup<readonly T[], T>[]>;
/**
 * Sorts groups of items, keeping each item in its group, and exposes them as a signal that updates when the groups,
 * directions, or disabled state change. Items are sorted within each group; groups keep their input order unless
 * `groupKey` or `groupCompare` is given. Empty groups are kept. Must be called in an injection context unless an
 * injector is provided.
 *
 * This overload sorts group objects whose items are in the array property named by `groupItems`.
 *
 * @param options Sort options with `groupItems` set to the name of the property holding the items.
 * @returns A signal of the sorted groups. Each is a new array of sorted items whose `source` is the group object.
 * @example
 * readonly sections = input.required<{ label: string; formats: Format[] }[]>();
 * readonly sorted = injectSortedGroups({
 *   groups: this.sections,
 *   groupItems: 'formats',
 *   key: (format) => format.label,
 *   groupKey: (section) => section.label,
 * });
 */
export function injectSortedGroups<G, K extends ConditionalKeys<G, readonly unknown[]>>(
  options: InjectSortedGroupsOptions<G, ItemOf<G, K>> & { groupItems: K },
): Signal<readonly SortedGroup<G, ItemOf<G, K>>[]>;
/**
 * Sorts groups of items, keeping each item in its group, and exposes them as a signal that updates when the groups,
 * directions, or disabled state change. Items are sorted within each group; groups keep their input order unless
 * `groupKey` or `groupCompare` is given. Empty groups are kept. Must be called in an injection context unless an
 * injector is provided.
 *
 * This overload sorts group objects whose items are returned by the `groupItems` function.
 *
 * @param options Sort options with `groupItems` set to a function returning the items of a group.
 * @returns A signal of the sorted groups. Each is a new array of sorted items whose `source` is the group object.
 * @example
 * readonly sections = input.required<Section[]>();
 * readonly sorted = injectSortedGroups({
 *   groups: this.sections,
 *   groupItems: (section) => section.formats.filter((format) => format.enabled),
 *   compare: (a, b) => a.size - b.size,
 * });
 */
export function injectSortedGroups<G, T>(
  options: InjectSortedGroupsOptions<G, T> & { groupItems: (group: G) => readonly T[] },
): Signal<readonly SortedGroup<G, T>[]>;
/**
 * Implementation of the {@link injectSortedGroups} overloads.
 *
 * @param options Sort options.
 * @returns A signal of the sorted groups.
 */
export function injectSortedGroups<G, T>(
  options: InjectSortedGroupsOptions<G, T>,
): Signal<readonly SortedGroup<G, T>[]> {
  const injector = resolveInjector(injectSortedGroups, options);
  const collator = injectCollator({ injector });
  const sortItems = createSorter(options.key, options.compare, options.direction, collator);
  const sortGroups =
    options.groupKey || options.groupCompare
      ? createSorter(options.groupKey, options.groupCompare, options.groupDirection, collator)
      : undefined;
  const itemsOf = groupItemsAccessor(options.groupItems);

  const groups = asSignal(options.groups);
  const disabled = asSignal(options.disabled);

  return computed(() => {
    const isDisabled = disabled();
    const ordered = isDisabled || !sortGroups ? groups() : sortGroups(groups());
    return ordered.map((group) => {
      const items = itemsOf(group);
      const result = isDisabled ? [...items] : sortItems(items);
      return Object.assign(result, { source: group });
    });
  });
}

/**
 * Creates a function that sorts a copy of a list in the current direction. The direction is read when sorting, so
 * a surrounding `computed` tracks it.
 *
 * @param key Returns the string to compare for a value. Used when `compare` is not given.
 * @param compare Custom comparator.
 * @param direction Sort direction. Defaults to `'asc'`.
 * @param collator Collator that compares keys.
 * @returns A function returning a sorted copy of its input.
 */
function createSorter<T>(
  key: ((value: T) => string) | undefined,
  compare: Comparator<T> | undefined,
  direction: MaybeSignalLike<SortDirection | undefined>,
  collator: Intl.Collator,
): (values: readonly T[]) => readonly T[] {
  const comparator = compare ?? keyComparator(key as (value: T) => string, collator);
  const currentDirection = asSignal(direction);
  return (values) => {
    const sign = currentDirection() === 'desc' ? -1 : 1;
    return values.toSorted((a, b) => sign * comparator(a, b));
  };
}

/**
 * Creates the accessor for the items of a group.
 *
 * @param groupItems Property name or accessor function; `undefined` when the groups are arrays of items.
 * @returns A function returning the items of a group.
 */
function groupItemsAccessor<G, T>(groupItems: GroupItems<G, T> | undefined): (group: G) => readonly T[] {
  if (groupItems === undefined) {
    return (group) => group as readonly T[];
  }
  if (typeof groupItems === 'function') {
    return groupItems;
  }
  return (group) => group[groupItems] as readonly T[];
}

/**
 * Creates a comparator that compares items by a string key.
 *
 * @param key Returns the string to compare for an item.
 * @param collator Collator that compares the strings.
 * @returns A comparator of items.
 */
function keyComparator<T>(key: (item: T) => string, collator: Intl.Collator): Comparator<T> {
  return (a, b) => collator.compare(key(a), key(b));
}
