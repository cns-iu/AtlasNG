import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { expect } from 'storybook/test';
import { DashboardView } from './dashboard-view';

const meta: Meta<DashboardView> = {
  title: 'Applications/Dashboard/Dashboard View',
  component: DashboardView,
  args: {
    heading: 'Dashboard',
  },
  render: (args) => ({
    props: args,
    template: `<ang-dashboard-view ${argsToTemplate(args)}><p>Dashboard content</p></ang-dashboard-view>`,
  }),
};

export default meta;
type Story = StoryObj<DashboardView>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  },
};
