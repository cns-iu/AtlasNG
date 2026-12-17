import { argsToTemplate } from '@storybook/angular';
import { expect } from 'storybook/test';
import preview from '@atlasng/dashboard/storybook/preview';
import { DashboardView } from './dashboard-view';

const meta = preview.meta({
  title: 'Applications/Dashboard/Dashboard View',
  component: DashboardView,
  args: {
    heading: 'Dashboard',
  },
  render: (args) => ({
    props: args,
    template: `<ang-dashboard-view ${argsToTemplate(args)}><p>Dashboard content</p></ang-dashboard-view>`,
  }),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  },
});
