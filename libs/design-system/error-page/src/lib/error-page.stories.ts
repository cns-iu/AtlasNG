import { MatButtonModule } from '@angular/material/button';
import { moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { ErrorPage, ErrorPageAction, ErrorPageDescription, ErrorPageTitle } from './error-page';
import { NotFoundPage } from './not-found-page/not-found-page';
import { ServerErrorPage } from './server-error-page/server-error-page';

const meta = preview.meta({
  component: ErrorPage,
  title: 'Design System/Error Page',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=3287-71',
    },
    layout: 'fullscreen',
  },
  decorators: [
    moduleMetadata({
      imports: [ErrorPageTitle, ErrorPageDescription, ErrorPageAction, MatButtonModule, NotFoundPage, ServerErrorPage],
    }),
  ],
});

export const CustomContent = meta.story({
  render: () => ({
    template: `
      <ang-error-page>
        <ang-error-page-title>Custom title</ang-error-page-title>
        <ang-error-page-description>Custom description</ang-error-page-description>
        <a angErrorPageAction matButton="filled">Custom action 1</a>
        <a angErrorPageAction matButton>Custom action 2</a>
      </ang-error-page>
    `,
  }),
});

export const NotFound = meta.story({
  render: () => ({
    template: `
      <ang-not-found-page />
    `,
  }),
});

export const ServerError = meta.story({
  render: () => ({
    template: `
      <ang-server-error-page reportIssueLink="https://example.com/report-issue" />
    `,
  }),
});
