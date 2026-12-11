import { createStorybookMainConfig } from '../../../internal/storybook/src/main-config.ts';

const config = createStorybookMainConfig({
  sassLoadPaths: ['tools/sass-packages'],
  staticDirs: [
    { from: './assets', to: 'assets' },
    // Output of `nx build icons`, used by the metadata view icons
    { from: '../../../../dist/libs/resources/icons', to: 'ang-icons' },
  ],
});

export default config;
