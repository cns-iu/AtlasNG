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
