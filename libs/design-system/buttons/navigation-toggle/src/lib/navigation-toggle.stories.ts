import { argsToTemplate } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { NavigationToggle } from './navigation-toggle';

const meta = preview.meta({
  component: NavigationToggle,
  title: 'Design System/Buttons/Navigation Toggle',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=2101-11132',
    },
  },
  render: (args) => ({
    props: args,
    template: `<ang-navigation-toggle ${argsToTemplate(args)}>Label</ang-navigation-toggle>`,
  }),
});

export const Default = meta.story();
