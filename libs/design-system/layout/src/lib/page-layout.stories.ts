import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { applicationConfig, argsToTemplate, Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { LayoutRegion } from './layout-region';
import { LayoutRegionOutlet } from './layout-region-outlet';
import { PageLayout } from './page-layout';

/** Bordered placeholder block. */
function block(label: string, height = '6rem'): string {
  return `<div style="height: ${height}; padding: 1rem; border: 1px dashed var(--mat-sys-outline); border-radius: 0.5rem">${label}</div>`;
}

/** Page content that fills every region. */
const REGIONS = `
  <div *angLayoutRegion="'header'">${block('Header region: breadcrumbs and title', '4rem')}</div>
  <div *angLayoutRegion="'intro'">${block('Intro region')}</div>
  <div *angLayoutRegion="'side-panel'">${block('Side panel region: table of contents or version control', '16rem')}</div>
  <div *angLayoutRegion="'end'">${block('End region', '2rem')}</div>
  ${block('Main content', '40rem')}
`;

const meta: Meta<PageLayout> = {
  title: 'Design System/Layout/Page Layout',
  component: PageLayout,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=11225-11803',
    },
    layout: 'fullscreen',
  },
  decorators: [
    moduleMetadata({
      imports: [LayoutRegion, LayoutRegionOutlet],
    }),
  ],
  args: {
    sidePanel: 'default',
  },
  argTypes: {
    sidePanel: { control: 'inline-radio', options: ['none', 'default', 'wide'] },
  },
  render: (args) => ({
    props: args,
    template: `<ang-page-layout ${argsToTemplate(args)}>${REGIONS}</ang-page-layout>`,
  }),
};

export default meta;
type Story = StoryObj<PageLayout>;

/** Header, intro, side panel, main content, and end. Below 960px the side panel stacks after the intro. */
export const Default: Story = {};

/** A wide side panel, for example for version control. */
export const WideSidePanel: Story = {
  args: { sidePanel: 'wide' },
};

/** Below 960px the side panel moves to the outlet the content places, here after the first block. */
export const WithOutlet: Story = {
  render: (args) => ({
    props: args,
    template: `
      <ang-page-layout ${argsToTemplate(args)}>
        ${REGIONS.replace(block('Main content', '40rem'), '')}
        ${block('Main content before the outlet', '10rem')}
        <ng-container angLayoutRegionOutlet="side-panel" />
        ${block('Main content after the outlet', '30rem')}
      </ang-page-layout>
    `,
  }),
  globals: {
    viewport: { value: 'mobile1', isRotated: false },
  },
};

export const Localized: Story = {
  decorators: [
    applicationConfig({
      providers: [provideDesignSystemMessages({ pageLayout: { sidePanelLabel: 'Seitenleiste' } })],
    }),
  ],
};
