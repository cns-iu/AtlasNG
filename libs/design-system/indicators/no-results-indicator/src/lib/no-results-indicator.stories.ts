import { fn } from 'storybook/test';
import preview from '@atlasng/design-system/storybook/preview';
import { NoResultsIndicator } from './no-results-indicator';

const meta = preview.meta({
  component: NoResultsIndicator,
  title: 'Design System/Indicators/No Results Indicator',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=4958-37',
    },
  },
  args: {
    clearClick: fn(),
  },
});

export const Default = meta.story();

export const WithCustomLabels = meta.story({
  args: {
    messages: { description: 'Custom no results message', clearLabel: 'Custom label' },
  },
});
