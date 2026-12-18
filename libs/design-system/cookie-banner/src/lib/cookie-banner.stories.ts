import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TextLink } from '@atlasng/design-system/links/text-link';
import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import { expect, waitFor } from 'storybook/test';
import preview from '@atlasng/design-system/storybook/preview';
import {
  CookieBanner,
  CookieBannerAction,
  CookieBannerContainer,
  CookieBannerDescription,
  CookieBannerLogo,
  CookieBannerPrivacyPolicy,
  CookieBannerTitle,
} from './cookie-banner';

const TOGGLE_BUTTONS = `
  <div style="display: flex; gap: 1rem; padding: 1rem; border-bottom: 1px solid #1C1B1E;">
    <button matButton="filled" (click)="banner.open()">Open banner</button>
    <button matButton="filled" (click)="banner.close()">Close banner</button>
  </div>
`;

const PRIVACY_POLICY = `
  <a angTextLink
    angCookieBannerPrivacyPolicy
    href="https://example.com/privacy"
    target="_blank"
    style="width: fit-content; height: 3rem;"
  >
    Privacy policy
    <mat-icon fontIcon="arrow_right_alt" />
  </a>
`;

const meta = preview.meta({
  title: 'Design System/Cookie Banner',
  component: CookieBanner,
  subcomponents: {
    CookieBannerLogo,
    CookieBannerTitle,
    CookieBannerDescription,
    CookieBannerPrivacyPolicy,
    CookieBannerAction,
  },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=4497-607',
    },
    layout: 'fullscreen',
  },
  decorators: [
    moduleMetadata({
      imports: [
        CookieBanner,
        CookieBannerLogo,
        CookieBannerTitle,
        CookieBannerDescription,
        CookieBannerPrivacyPolicy,
        CookieBannerAction,
        CookieBannerContainer,
        MatButton,
        MatIcon,
        TextLink,
      ],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `
      ${TOGGLE_BUTTONS}
      <div class="ang-cookie-banner--spacer" style="height: 16rem;"></div>

      <ang-cookie-banner ${argsToTemplate(args)} data-testid="cookie-banner" #banner>
        ${PRIVACY_POLICY}
      </ang-cookie-banner>
    `,
  }),
});

export const Default = meta.story();

export const CustomContent = meta.story({
  render: (args) => ({
    props: args,
    template: `
      ${TOGGLE_BUTTONS}
      <div class="ang-cookie-banner--spacer" style="height: 16rem;"></div>

      <ang-cookie-banner ${argsToTemplate(args)} data-testid="cookie-banner" #banner>
        <ang-cookie-banner-title>Wow, a custom title!</ang-cookie-banner-title>
        <ang-cookie-banner-description>
          This cookie banner has custom content. You can put whatever you want in here, like
          <a angTextLink href="https://www.example.com" target="_blank">text links</a>, icons, and more.
        </ang-cookie-banner-description>
        ${PRIVACY_POLICY}
        <button matButton="filled" angCookieBannerAction>Got it</button>
        <a matButton="tonal" angCookieBannerAction href="https://www.example.com" target="_blank" [closeOnClick]="false">Learn more</a>
      </ang-cookie-banner>
    `,
  }),
});

export const EmbeddedContainer = meta.story({
  render: (args) => ({
    props: args,
    template: `
      ${TOGGLE_BUTTONS}

      <div angCookieBannerContainer style="height: 6.25rem; border-bottom: 1px solid #1C1B1E;">
        <ang-cookie-banner ${argsToTemplate(args)} data-testid="cookie-banner" #banner>
          ${PRIVACY_POLICY}
        </ang-cookie-banner>
      </div>

      <p>Additional content after "embedded" cookie banner.</p>
    `,
  }),
});

export const ScrollableContainer = meta.story({
  render: (args) => ({
    props: args,
    template: `
      <div style="max-height: 40rem; overflow-y: auto;">
        ${TOGGLE_BUTTONS}
        <div style="height: 150dvh;"></div>

        <ang-cookie-banner ${argsToTemplate(args)} data-testid="cookie-banner" #banner>
          ${PRIVACY_POLICY}
        </ang-cookie-banner>
      </div>
    `,
  }),
});

export const Animations = meta.story({
  play: async ({ canvas, userEvent }) => {
    const banner = canvas.getByTestId('cookie-banner');
    const openButton = canvas.getByRole('button', { name: 'Open banner' });
    const closeButton = canvas.getByRole('button', { name: 'Close banner' });

    // Verify banner appears immediately, i.e. no enter animation
    await expect(banner).toBeVisible();

    await userEvent.click(closeButton);
    await waitFor(() => expect(banner).not.toBeVisible(), { timeout: 2000 });

    await userEvent.click(openButton);
    await waitFor(() => expect(banner).toBeVisible(), { timeout: 2000 });
  },
});
