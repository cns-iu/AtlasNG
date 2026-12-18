import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import { expect } from 'storybook/test';
import preview from '@atlasng/dashboard/storybook/preview';
import { DashboardView } from '../../dashboard-view/dashboard-view';
import { DashboardGlossaryPage } from './glossary-page';

const meta = preview.meta({
  title: 'Applications/Dashboard/Glossary Page',
  component: DashboardView,
  decorators: [moduleMetadata({ imports: [DashboardGlossaryPage] })],
  args: {
    heading: 'Glossary',
    breadcrumbs: [
      { name: 'Home', command: 'https://example.com' },
      { name: 'Example Dashboard', command: '/' },
      { name: 'Glossary' },
    ],
  },
  render: (args) => ({
    props: args,
    template: `<ang-dashboard-view ${argsToTemplate(args)}><ang-dashboard-glossary-page /></ang-dashboard-view>`,
  }),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Glossary' })).toBeInTheDocument();
  },
});
