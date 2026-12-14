import preview from '../../../../.storybook/preview';
import { EndOfResultsIndicator } from './end-of-results-indicator';

const meta = preview.meta({
  component: EndOfResultsIndicator,
  title: 'Design System/Indicators/End of Results Indicator',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=5406-27037',
    },
  },
  args: {
    count: 2,
  },
});

export const Default = meta.story({
  args: {
    count: 2,
  },
});

export const WithCustomLabels = meta.story({
  args: {
    count: 25,
    messages: {
      resultsCount: ({ count }, { number }) => `Total Found: ${number(count)}`,
      description: 'No more items to display',
    },
  },
});

export const WithLargeCount = meta.story({
  args: {
    count: 10044102,
  },
});
