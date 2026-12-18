import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import { expect } from 'storybook/test';
import preview from '@atlasng/dashboard/storybook/preview';
import { DashboardView } from '../../dashboard-view/dashboard-view';
import { DashboardUsagePage } from './usage-page';

const meta = preview.meta({
  title: 'Applications/Dashboard/Usage Page',
  component: DashboardView,
  decorators: [moduleMetadata({ imports: [DashboardUsagePage] })],
  args: {
    heading: 'Usage',
    breadcrumbs: [
      { name: 'Home', command: 'https://example.com' },
      { name: 'Example Dashboard', command: '/' },
      { name: 'Usage' },
    ],
  },
  render: (args) => ({
    props: args,
    template: `<ang-dashboard-view ${argsToTemplate(args)}><ang-dashboard-usage-page /></ang-dashboard-view>`,
  }),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Usage' })).toBeInTheDocument();
  },
});
