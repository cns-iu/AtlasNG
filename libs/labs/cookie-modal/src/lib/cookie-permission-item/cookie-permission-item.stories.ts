import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import preview from '@atlasng/labs/storybook/preview';
import { CookiePermissionProvider } from '../provider-list/provider-list';
import { CookiePermissionInfo, CookiePermissionItem } from './cookie-permission-item';

const DEFAULT_INFO: CookiePermissionInfo = {
  category: AnalyticsEventCategory.Statistics,
  title: 'Statistics',
  description: 'Description for statistics cookies',
};

const DEFAULT_PROVIDERS: CookiePermissionProvider[] = [
  {
    label: 'Test Provider',
    href: 'https://example.com',
  },
];

const meta = preview.meta({
  title: 'Labs/Cookie Modal/Cookie Permission Item',
  component: CookiePermissionItem,
  args: {
    info: DEFAULT_INFO,
    enabled: false,
    providers: DEFAULT_PROVIDERS,
  },
});

export const Default = meta.story();

export const WithoutProviders = meta.story({
  args: {
    providers: [],
  },
});

export const Required = meta.story({
  args: {
    info: {
      ...DEFAULT_INFO,
      required: true,
    },
    enabled: true,
  },
});
