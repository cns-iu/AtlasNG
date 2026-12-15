import { argsToTemplate } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { NavigationButton } from './navigation-button';

const meta = preview.meta({
  component: NavigationButton,
  title: 'Design System/Buttons/Navigation Button',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=7493-48830',
    },
  },
  args: {
    link: 'https://example.com',
  },
  render: (args) => ({
    props: args,
    template: `<ang-navigation-button ${argsToTemplate(args)}>Label</ang-navigation-button>`,
  }),
});

export const Default = meta.story();
