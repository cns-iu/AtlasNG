/**
 * Merges the defined properties of an object over a copy of another. Properties whose value is `undefined` do not
 * override the base value.
 *
 * @param base Object providing the initial values. It is not mutated.
 * @param overrides Object whose defined properties replace the base values.
 * @returns A new object with the merged properties.
 */
export function mergeDefined<T extends object>(base: T, overrides: Partial<T> | null | undefined): T {
  const result = { ...base };

  if (overrides) {
    for (const key in overrides) {
      const value = overrides[key];
      if (value !== undefined) {
        result[key] = value as T[typeof key];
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
