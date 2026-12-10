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
