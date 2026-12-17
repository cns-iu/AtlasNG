// Node loads this file through each `main.ts`, so keep browser-only preview imports in `index.ts`.
import { defineMain, type StorybookConfig } from '@storybook/angular/node';
import type { Configuration, RuleSetRule } from 'webpack';

/**
 * Removes `resolve-url-loader` from the webpack style rules. It rewrites each relative-looking `url()` against the
 * Sass file that declares it, so the Fontsource package paths that `ds.fonts` emits by default would point
 * inside the design system's Sass folder. Without it, webpack resolves them from `node_modules`.
 *
 * @param config - Webpack configuration built by Storybook.
 * @returns The same configuration, changed in place.
 */
function withoutResolveUrlLoader(config: Configuration): Configuration {
  const strip = (rule: RuleSetRule | false | '' | 0 | '...' | null | undefined): void => {
    if (!rule || rule === '...') {
      return;
    }

    if (Array.isArray(rule.use)) {
      rule.use = rule.use.filter((entry) => {
        const loader = typeof entry === 'object' && entry ? entry.loader : entry;
        return typeof loader !== 'string' || !loader.includes('resolve-url-loader');
      });
    }

    rule.rules?.forEach(strip);
    rule.oneOf?.forEach(strip);
  };

  config.module?.rules?.forEach(strip);
  return config;
}

/**
 * Creates the standard Storybook main configuration with optional project-specific overrides.
 *
 * @param overrides - Configuration values that replace or extend the shared defaults.
 * @returns The complete Storybook main configuration.
 */
export function createStorybookMainConfig(overrides: Partial<StorybookConfig> = {}): StorybookConfig {
  return defineMain({
    stories: ['../**/*.mdx', '../**/*.@(mdx|stories.@(js|jsx|ts|tsx))'],
    addons: ['@storybook/addon-a11y', '@storybook/addon-designs', '@storybook/addon-docs', '@storybook/addon-themes'],
    framework: {
      name: '@storybook/angular',
      options: {},
    },
    core: {
      disableTelemetry: true,
    },
    docs: {
      defaultName: 'Documentation',
    },
    webpackFinal: (config) => withoutResolveUrlLoader(config),
    ...overrides,
  });
}
