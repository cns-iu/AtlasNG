// Node loads this file through each `main.ts`, so keep browser-only preview imports in `index.ts`.
import { defineMain, type StorybookConfig } from '@storybook/angular/node';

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
    ...overrides,
  });
}
