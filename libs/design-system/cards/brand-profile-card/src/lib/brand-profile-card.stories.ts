import { MatButton } from '@angular/material/button';
import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { BrandProfileCard, BrandProfileCardAction } from './brand-profile-card';

const meta = preview.meta({
  title: 'Design System/Cards/Brand Profile Card',
  component: BrandProfileCard,
  subcomponents: { BrandProfileCardAction },
  args: {
    image: 'assets/placeholder-256x256.png',
    name: 'Jane Doe',
    description: 'Design leader focused on creating clear, inclusive digital experiences.',
    centered: false,
  },
  decorators: [
    moduleMetadata({
      imports: [BrandProfileCardAction, MatButton],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `
      <ang-brand-profile-card ${argsToTemplate(args)}>
        <a matButton="text" angBrandProfileCardAction href="https://example.com/profile" target="_blank">
          View profile
        </a>
        <button matButton="text" angBrandProfileCardAction type="button">Contact</button>
      </ang-brand-profile-card>
    `,
  }),
});

export const Default = meta.story();

export const Centered = meta.story({
  args: {
    centered: true,
  },
});

export const WithoutActions = meta.story({
  render: (args) => ({
    props: args,
    template: `
      <ang-brand-profile-card ${argsToTemplate(args)} />
    `,
  }),
});
