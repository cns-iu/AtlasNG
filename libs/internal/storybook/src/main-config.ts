import type { StorybookConfig } from '@storybook/angular-vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Directory of this file. */
const SOURCE_DIR = dirname(fileURLToPath(import.meta.url));

/** Workspace root, resolved from this file so it works wherever Storybook runs from. */
const WORKSPACE_ROOT = resolve(SOURCE_DIR, '../../../..');

/** Sass load paths, relative to the workspace root, that every Storybook needs. */
const SASS_LOAD_PATHS = ['libs/design-system/src/sass', 'libs/internal/storybook/src/themes'];

/** Preview entry that loads the global theme styles. */
const STYLES_ENTRY = resolve(SOURCE_DIR, 'preview-styles.ts');

/** Options for {@link createStorybookMainConfig}. */
export interface StorybookMainOptions extends Partial<StorybookConfig> {
  /** Extra Sass load paths, relative to the workspace root, added after the shared ones. */
  sassLoadPaths?: string[];
}

/**
 * Creates the standard Storybook main configuration with optional project-specific overrides.
 * It adds the global theme styles and the shared Sass load paths, which the Angular builder used to take from
 * `nx.json`. It runs in Node only, so it lives apart from the browser-side preview helpers in `index.ts`.
 *
 * @param options - Extra Sass load paths, and configuration values that replace or extend the shared defaults.
 * @returns The complete Storybook main configuration.
 */
export function createStorybookMainConfig({
  sassLoadPaths = [],
  ...overrides
}: StorybookMainOptions = {}): StorybookConfig {
  const loadPaths = [...SASS_LOAD_PATHS, ...sassLoadPaths].map((path) => resolve(WORKSPACE_ROOT, path));

  return {
    stories: ['../**/*.mdx', '../**/*.@(mdx|stories.@(js|jsx|ts|tsx))'],
    addons: ['@storybook/addon-a11y', '@storybook/addon-designs', '@storybook/addon-docs', '@storybook/addon-themes'],
    framework: {
      name: '@storybook/angular-vite',
      // Keep the default JIT mode: the renderer reads decorator metadata and compiles a story wrapper at runtime,
      // so every story fails to render with `jit: false`.
      options: {},
    },
    core: {
      disableTelemetry: true,
    },
    docs: {
      defaultName: 'Documentation',
    },
    previewAnnotations: (entries = []) => [...entries, STYLES_ENTRY],
    viteFinal: (config) => ({
      ...config,
      css: {
        ...config.css,
        preprocessorOptions: {
          ...config.css?.preprocessorOptions,
          scss: { ...config.css?.preprocessorOptions?.scss, loadPaths },
        },
      },
    }),
    ...overrides,
  };
}
