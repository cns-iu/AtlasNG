import type { Simplify } from 'type-fest';

/**
 * The type of `T` after {@link omitUndefined}: keys whose value may be `undefined` become optional and no longer accept
 * `undefined`, which suits targets checked with `exactOptionalPropertyTypes`. Other keys and their modifiers are kept.
 */
export type OmitUndefined<T extends object> = Simplify<
  { [K in keyof T as undefined extends T[K] ? never : K]: T[K] } & {
    [K in keyof T as undefined extends T[K] ? K : never]?: Exclude<T[K], undefined>;
  }
>;

/**
 * Removes the own enumerable string-keyed properties whose value is `undefined`. Use it instead of conditional spreads
 * such as `...(x !== undefined && { x })` when building objects for types with optional properties.
 *
 * The object is only copied once an `undefined` value is found; otherwise it is returned as is. Do not mutate the
 * result. A copy is a plain object without symbol keys or the original prototype.
 *
 * @example
 * ```ts
 * router.createUrlTree(commands, { ...extras, ...omitUndefined({ relativeTo, state }) });
 * ```
 *
 * @param obj Object to remove `undefined` values from. It is not mutated.
 * @returns `obj` itself when no value is `undefined`, otherwise a copy without the `undefined` values.
 */
export function omitUndefined<T extends object>(obj: T): OmitUndefined<T> {
  const source = obj as Record<string, unknown>;
  const keys = Object.keys(source);

  for (let index = 0; index < keys.length; index++) {
    if (source[keys[index]] !== undefined) {
      continue;
    }

    const result: Record<string, unknown> = {};
    for (const key of keys.slice(0, index)) {
      result[key] = source[key];
    }
    for (const key of keys.slice(index + 1)) {
      if (source[key] !== undefined) {
        result[key] = source[key];
      }
    }

    return result as OmitUndefined<T>;
  }

  return obj as OmitUndefined<T>;
}

/**
 * Makes every property optional and lets it hold `undefined`, which {@link mergeDefined} and {@link mergeDefinedIf}
 * skip.
 */
export type PartialWithUndefined<T> = { [K in keyof T]?: T[K] | undefined };

/**
 * Maps the values of an object's own enumerable string keys.
 *
 * @param obj Object to map.
 * @param fn Maps a value and its key.
 * @returns A new object with the mapped values under the same keys.
 */
export function mapObject<T extends object, U>(
  obj: T,
  fn: (value: T[Extract<keyof T, string>], key: Extract<keyof T, string>) => U,
): Record<Extract<keyof T, string>, U> {
  const result = {} as Record<Extract<keyof T, string>, U>;
  for (const key of Object.keys(obj) as Extract<keyof T, string>[]) {
    result[key] = fn(obj[key], key);
  }

  return result;
}

/**
 * Merges the defined properties of an object over a copy of another. Properties whose value is `undefined` do not
 * override the base value.
 *
 * @param base Object providing the initial values. It is not mutated.
 * @param overrides Object whose defined properties replace the base values.
 * @returns A new object with the merged properties.
 */
export function mergeDefined<T extends object>(base: T, overrides: PartialWithUndefined<T> | null | undefined): T {
  const result = { ...base };

  if (overrides) {
    for (const key of Object.keys(overrides) as (keyof T)[]) {
      const value = overrides[key];
      if (value !== undefined) {
        result[key] = value as T[keyof T];
      }
    }
  }

  return result;
}

/**
 * Merges the defined properties of several objects, later ones taking precedence, keeping only the properties a
 * predicate accepts.
 *
 * @param sources Objects to merge, from lowest to highest precedence. Missing sources are skipped.
 * @param predicate Whether to keep a defined value and its key.
 * @returns A new object with the merged properties.
 */
export function mergeDefinedIf<T extends object>(
  sources: readonly (PartialWithUndefined<T> | null | undefined)[],
  predicate: (value: T[keyof T], key: keyof T) => boolean,
): Partial<T> {
  const result: Partial<T> = {};
  for (const source of sources) {
    if (!source) {
      continue;
    }

    for (const key of Object.keys(source) as (keyof T)[]) {
      const value = source[key];
      if (value !== undefined && predicate(value, key)) {
        result[key] = value;
      }
    }
  }

  return result;
}

/**
 * Compares the own enumerable properties of two objects with `Object.is`.
 *
 * @param a First object.
 * @param b Second object.
 * @returns Whether both objects have the same keys with identical values.
 */
export function shallowEqual(a: object, b: object): boolean {
  const aKeys = Object.keys(a);
  if (aKeys.length !== Object.keys(b).length) {
    return false;
  }

  return aKeys.every(
    (key) =>
      Object.hasOwn(b, key) && Object.is((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
  );
}
