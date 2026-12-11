import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { ResultsIndicator } from './results-indicator';

const meta: Meta<ResultsIndicator> = {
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
};

export default meta;
type Story = StoryObj<ResultsIndicator>;

export const Default: Story = {};

export const WithMessages: Story = {
  args: {
    value: 50000,
    total: 100000,
    messages: {
      summary: ({ value, total }, { number, plural }) =>
        `Viewing ${number(value)} of ${number(total)} ${plural(total, { one: 'item', other: 'items' })}`,
    },
  },
};
