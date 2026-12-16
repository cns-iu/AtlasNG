import preview from '@atlasng/design-system/storybook/preview';
import { Heading } from './heading';

const meta = preview.meta({
  component: Heading,
  title: 'Design System/Content/Heading',
  args: {
    level: 1,
    id: 'page-heading',
    tagline: 'Page heading',
  },
  argTypes: {
    level: {
      control: 'select',
      options: [1, 2, 3, 4, 5, 6],
    },
  },
});

export const Default = meta.story();
