import { MatButtonModule } from '@angular/material/button';
import { Footer } from '@atlasng/design-system/footer';
import { HeaderShell } from '@atlasng/design-system/header-shell';
import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { AppLayout } from './app-layout';
import { LayoutRegion } from './layout-region';
import { PageLayout } from './page-layout';

/** Header bound to the app layout's drawer, as the header shell will do on its own in a later release. */
const HEADER = `
  <ang-header-shell
    logoSrc="assets/logo-placeholder.svg"
    localNavigationIcon="tune"
    [localNavigation]="layout.showToggle()"
    [localNavigationExpanded]="layout.opened()"
    [localNavigationControls]="layout.drawerId"
    (localNavigationClick)="layout.toggle()"
  />
`;

const FOOTER = `
  <ang-footer logoSrc="assets/logo-placeholder.svg" organization="Cyberinfrastructure for Network Science Center" />
`;

/** Placeholder paragraphs that make the page scroll. */
const PARAGRAPHS = Array.from(
  { length: 12 },
  (_, index) => `<p>Paragraph ${index + 1}. The drawer stays below the header while the page scrolls.</p>`,
).join('');

const meta: Meta<AppLayout> = {
  title: 'Design System/Layout/App Layout',
  component: AppLayout,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=11241-13123',
    },
    layout: 'fullscreen',
    docs: { story: { inline: false, height: '40rem' } },
  },
  decorators: [
    moduleMetadata({
      imports: [PageLayout, LayoutRegion, HeaderShell, Footer, MatButtonModule],
    }),
  ],
};

export default meta;
type Story = StoryObj<AppLayout>;

/** An app layout with a header, a page, and a footer, without a drawer. */
export const Default: Story = {
  render: () => ({
    template: `
      <ang-app-layout #layout>
        ${HEADER}
        <ang-page-layout>
          <h1 *angLayoutRegion="'header'">Page title</h1>
          ${PARAGRAPHS}
        </ang-page-layout>
        ${FOOTER}
      </ang-app-layout>
    `,
  }),
};

/**
 * The view adds two drawer panels. From 1280px the drawer docks beside the content and footer and shows the first
 * panel; the buttons in the view switch panels in place. Below 1280px the header shows a toggle that opens the drawer
 * over the content.
 */
export const WithDrawerPanels: Story = {
  render: () => ({
    template: `
      <ang-app-layout #layout>
        ${HEADER}
        <ang-page-layout>
          <ng-template #filters angLayoutRegion="drawer" panel="filters" label="Filters">
            <div style="padding: 1rem">
              <h2>Filters</h2>
              <label>Search <input /></label>
            </div>
          </ng-template>
          <ng-template #details angLayoutRegion="drawer" panel="details" label="Details">
            <div style="padding: 1rem">
              <h2>Details</h2>
              <p>Details of the selected row.</p>
            </div>
          </ng-template>

          <h1 *angLayoutRegion="'header'">Datasets</h1>
          <p>
            <button matButton="outlined" type="button" (click)="layout.toggle(filters)">Filters</button>
            <button matButton="outlined" type="button" (click)="layout.toggle(details)">Details</button>
          </p>
          ${PARAGRAPHS}
        </ang-page-layout>
        ${FOOTER}
      </ang-app-layout>
    `,
  }),
};

/** Below 1280px the drawer opens over the content from the header toggle. */
export const SmallScreen: Story = {
  ...WithDrawerPanels,
  globals: {
    viewport: { value: 'tablet', isRotated: false },
  },
};
