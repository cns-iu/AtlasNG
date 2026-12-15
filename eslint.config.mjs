import atlasng from '@atlasng/eslint-plugin';

/**
 * Base ESLint configuration for the entire monorepo.
 * Includes rules for JavaScript and TypeScript, and the workspace's module boundaries.
 *
 * @type {import('eslint').Linter.Config[]}
 */
const baseConfig = [
  ...atlasng.configs['flat/base'],
  ...atlasng.configs['flat/javascript'],
  ...atlasng.configs['flat/typescript'],
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: [
            '^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$',
            // Stories import their library's Storybook preview through a tsconfig.base.json alias
            '^@atlasng/[^/]+/storybook/preview$',
          ],
          depConstraints: [
            {
              sourceTag: 'layer:core',
              onlyDependOnLibsWithTags: [],
            },
            {
              sourceTag: 'layer:common',
              onlyDependOnLibsWithTags: ['layer:core'],
            },
            {
              sourceTag: 'layer:cdk',
              onlyDependOnLibsWithTags: ['layer:common', 'layer:core'],
            },
            {
              sourceTag: 'layer:resources',
              onlyDependOnLibsWithTags: [],
            },
            {
              sourceTag: 'layer:analytics',
              onlyDependOnLibsWithTags: ['layer:core'],
            },
            {
              sourceTag: 'layer:design-system',
              onlyDependOnLibsWithTags: ['layer:cdk', 'layer:analytics', 'layer:common', 'layer:core'],
            },
            {
              sourceTag: 'layer:content-blocks',
              onlyDependOnLibsWithTags: [
                'layer:design-system',
                'layer:analytics',
                'layer:cdk',
                'layer:common',
                'layer:core',
              ],
            },
            {
              sourceTag: 'layer:labs',
              onlyDependOnLibsWithTags: [
                'layer:content-blocks',
                'layer:design-system',
                'layer:analytics',
                'layer:cdk',
                'layer:common',
                'layer:core',
              ],
            },
            {
              sourceTag: 'layer:app-library',
              onlyDependOnLibsWithTags: [
                'layer:labs',
                'layer:content-blocks',
                'layer:design-system',
                'layer:analytics',
                'layer:cdk',
                'layer:common',
                'layer:core',
              ],
            },
            {
              sourceTag: 'layer:application',
              onlyDependOnLibsWithTags: ['layer:*'],
            },
            {
              sourceTag: 'layer:internal',
              onlyDependOnLibsWithTags: [
                'layer:labs',
                'layer:design-system',
                'layer:analytics',
                'layer:cdk',
                'layer:common',
                'layer:core',
              ],
            },
            {
              sourceTag: 'layer:tooling',
              onlyDependOnLibsWithTags: ['layer:tooling'],
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/.storybook/*.ts'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['^@atlasng/internal/storybook$', '^(?:\\.\\./)+internal/storybook/src/main\\.ts$'],
          depConstraints: [
            {
              sourceTag: '*',
              onlyDependOnLibsWithTags: ['*'],
            },
          ],
        },
      ],
    },
  },
];

/**
 * Angular configuration shared by libraries and applications.
 * Adds the workspace's `ang` selector prefix to the shared Angular configuration.
 *
 * @type {import('eslint').Linter.Config[]}
 */
const angularConfig = [
  ...atlasng.configs['flat/angular'],
  ...atlasng.configs['flat/angular-template'],
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          style: 'kebab-case',
          prefix: 'ang',
        },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          style: 'camelCase',
          prefix: 'ang',
        },
      ],
    },
  },
];

/**
 * ESLint configuration for the non-Angular tooling packages in `libs/tooling`.
 *
 * @type {import('eslint').Linter.Config[]}
 */
const toolingConfig = [...baseConfig];

/**
 * ESLint configuration for Angular libraries, including their Storybook files.
 *
 * @type {import('eslint').Linter.Config[]}
 */
const libraryConfig = [
  ...baseConfig,
  ...angularConfig,
  ...atlasng.configs['flat/storybook'],
  {
    files: ['**/*.ts'],
    ignores: ['**/*.spec.ts', '**/*.stories.ts', '**/.storybook/**', '**/test-setup.ts'],
    plugins: { '@atlasng': atlasng },
    rules: {
      // Production builds drop strings guarded by ngDevMode; see AngError in @atlasng/core
      '@atlasng/no-unguarded-error-message': 'error',
    },
  },

  // TODO: Might need to set packageJsonLocation for storybook/no-uninstalled-addons
  // import.meta.resolve('./package.json') + fileURLToPath
];

/**
 * ESLint configuration for Angular applications.
 *
 * @type {import('eslint').Linter.Config[]}
 */
const applicationConfig = [...baseConfig, ...angularConfig];

/** ESLint configurations for each kind of project in the workspace. */
export const configs = {
  base: baseConfig,
  tooling: toolingConfig,
  library: libraryConfig,
  application: applicationConfig,
};

export default libraryConfig;
