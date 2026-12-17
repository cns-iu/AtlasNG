import preview from '@atlasng/design-system/storybook/preview';
import { Breadcrumbs } from './breadcrumbs';

const meta = preview.meta({
  component: Breadcrumbs,
  title: 'Design System/Buttons/Breadcrumbs',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=892-4',
    },
  },
  args: {
    items: [{ name: 'Home', command: '/' }, { name: 'Products', command: '/products' }, { name: 'Current Page' }],
    separator: '/',
  },
});

export const Default = meta.story();
