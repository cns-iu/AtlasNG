import { createStorybookMainConfig } from '../../internal/storybook/src/main-config.ts';

const config = createStorybookMainConfig({
  sassLoadPaths: ['libs/labs/src/sass', 'tools/sass-packages'],
});

export default config;
