// @ts-check
import storybook from 'eslint-plugin-storybook';

/**
 * Configuration for Storybook stories and `.storybook` configuration directories.
 *
 * ESLint ignores dot-directories by default, so `.storybook` is explicitly unignored.
 *
 * @type {import('eslint').Linter.Config[]}
 */
const config = [
  // eslint-plugin-storybook's inferred types declare `rules?: undefined` and similar keys, which
  // `exactOptionalPropertyTypes` rejects, so the config is widened through `unknown`.
  .../** @type {import('eslint').Linter.Config[]} */ (/** @type {unknown} */ (storybook.configs['flat/recommended'])),
  {
    name: '@atlasng/storybook-unignore',
    ignores: ['!.storybook'],
  },
];

export default config;
