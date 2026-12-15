import preview from '@atlasng/design-system/storybook/preview';
import { LastModified } from './last-modified';

const meta = preview.meta({
  component: LastModified,
  title: 'Design System/Content/Last Modified',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=10679-3017',
    },
  },
  args: {
    date: '2026-06-16',
  },
  argTypes: {
    date: { control: 'text' },
  },
});

export const Default = meta.story();
