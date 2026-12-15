import preview from '@atlasng/labs/storybook/preview';
import { ProviderList } from './provider-list';

const meta = preview.meta({
  component: ProviderList,
  title: 'Labs/Cookie Modal/Provider List',
});

export const Default = meta.story({
  args: {
    providers: [
      {
        label: 'Google Analytics',
        href: 'https://policies.google.com/privacy',
      },
      {
        label: 'YouTube',
        href: 'https://www.youtube.com/howyoutubeworks/user-settings/privacy/',
      },
    ],
  },
});

export const Empty = meta.story({
  args: {
    providers: [],
  },
});
