import { createStorybookPreview } from '@atlasng/internal/storybook';

export default {
  ...createStorybookPreview(),
  // NOTE: `tags` must be defined inline
  tags: ['autodocs'],
};
