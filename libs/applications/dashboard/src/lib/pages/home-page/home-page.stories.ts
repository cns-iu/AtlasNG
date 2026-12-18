import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import { expect } from 'storybook/test';
import preview from '@atlasng/dashboard/storybook/preview';
import { DashboardView } from '../../dashboard-view/dashboard-view';
import { DashboardHomePage } from './home-page';

const meta = preview.meta({
  title: 'Applications/Dashboard/Home Page',
  component: DashboardView,
  decorators: [moduleMetadata({ imports: [DashboardHomePage] })],
  args: {
    heading: 'Dashboard',
    breadcrumbs: [
      { name: 'Home', command: 'https://example.com' },
      { name: 'Example Dashboard', command: '/' },
    ],
  },
  render: (args) => ({
    props: args,
    template: `<ang-dashboard-view ${argsToTemplate(args)}><ang-dashboard-home-page /></ang-dashboard-view>`,
  }),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument();
  },
});
