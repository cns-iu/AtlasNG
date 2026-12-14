import preview from '../../../../.storybook/preview';
import { ResultsIndicator } from './results-indicator';

const meta = preview.meta({
  component: ResultsIndicator,
  title: 'Design System/Indicators/Results Indicator',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=2100-10716',
    },
  },
  args: {
    value: 100000,
    total: 100000,
  },
});

export const Default = meta.story();

export const WithMessages = meta.story({
  args: {
    value: 50000,
    total: 100000,
    messages: {
      summary: ({ value, total }, { number, plural }) =>
        `Viewing ${number(value)} of ${number(total)} ${plural(total, { one: 'item', other: 'items' })}`,
    },
  },
});
