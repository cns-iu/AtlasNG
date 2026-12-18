import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import { expect } from 'storybook/test';
import preview from '@atlasng/dashboard/storybook/preview';
import { DashboardView } from '../../dashboard-view/dashboard-view';
import { DashboardDataCoveragePage } from './data-coverage-page';

const meta = preview.meta({
  title: 'Applications/Dashboard/Data Coverage Page',
  component: DashboardView,
  decorators: [moduleMetadata({ imports: [DashboardDataCoveragePage] })],
  args: {
    heading: 'Data coverage',
    breadcrumbs: [
      { name: 'Home', command: 'https://example.com' },
      { name: 'Example Dashboard', command: '/' },
      { name: 'Data coverage' },
    ],
  },
  render: (args) => ({
    props: args,
    template: `<ang-dashboard-view ${argsToTemplate(args)}><ang-dashboard-data-coverage-page /></ang-dashboard-view>`,
  }),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Data coverage' })).toBeInTheDocument();
  },
});
