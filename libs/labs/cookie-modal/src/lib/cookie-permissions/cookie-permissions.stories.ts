import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import { AnalyticsPermissions } from '@atlasng/analytics/permissions';
import preview from '@atlasng/labs/storybook/preview';
import { CookiePermissionProvidersByCategory } from '../provider-list/provider-list';
import { CookiePermissions } from './cookie-permissions';

const DEFAULT_PROVIDERS: CookiePermissionProvidersByCategory = {
  [AnalyticsEventCategory.Marketing]: [
    {
      label: 'Example Provider 1',
      href: 'https://example.com',
    },
    {
      label: 'Example Provider 2',
      href: 'https://example.com',
    },
  ],
};

const meta = preview.meta({
  title: 'Labs/Cookie Modal/Cookie Permissions',
  component: CookiePermissions,
  args: {
    permissions: AnalyticsPermissions.DEFAULT,
    providers: DEFAULT_PROVIDERS,
  },
});

export const Default = meta.story();
