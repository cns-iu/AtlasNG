import { provideAnalytics, withCustomBackend, withPermissionsConfig } from '@atlasng/analytics';
import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import { AnalyticsPermissions, provideInitialAnalyticsPermissions } from '@atlasng/analytics/permissions';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { CookiePermissionInfo, CookiePermissionItem } from './cookie-permission-item';

describe('CookiePermissionItem', () => {
  const baseInfo: CookiePermissionInfo = {
    category: AnalyticsEventCategory.Preferences,
    title: 'Preferences',
    description: 'Preference cookies remember your choices.',
  };

  async function setup(options?: { info?: CookiePermissionInfo; enabled?: boolean }) {
    const user = userEvent.setup();
    const backend = { page: vi.fn(), track: vi.fn() };
    const result = await render(CookiePermissionItem, {
      providers: [
        provideAnalytics(
          { rootScope: 'root' },
          withCustomBackend(() => backend),
          withPermissionsConfig({ storage: false, changeEventName: false, storageEvents: false }),
        ),
        provideInitialAnalyticsPermissions(AnalyticsPermissions.FULL),
      ],
      inputs: {
        info: options?.info ?? baseInfo,
        enabled: options?.enabled ?? false,
        providers: [
          {
            label: 'YouTube',
            href: 'https://policies.google.com/privacy',
          },
        ],
      },
    });

    return {
      ...result,
      backend,
      user,
    };
  }

  it('renders title, description, and provider list content', async () => {
    const { user } = await setup();

    expect(screen.getByRole('button', { name: 'Preferences' })).toBeVisible();
    expect(screen.getByText('Preference cookies remember your choices.')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Preferences' }));

    expect(screen.getByText('YouTube')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Learn more about this provider YouTube' })).toHaveAttribute(
      'href',
      'https://policies.google.com/privacy',
    );
  });

  it('toggles enabled state from the slide toggle and updates aria-label text', async () => {
    const { user } = await setup({ enabled: false });

    const toggle = screen.getByRole('switch', { name: 'Allow preferences cookies' });
    await user.click(toggle);

    expect(screen.getByRole('switch', { name: 'Disallow preferences cookies' })).toBeInTheDocument();
  });

  it('disables the state toggle when the category is required', async () => {
    await setup({
      info: {
        ...baseInfo,
        required: true,
      },
      enabled: true,
    });

    expect(screen.getByRole('switch', { name: 'Disallow preferences cookies' })).toBeDisabled();
  });

  it('tracks a change when the state toggle value changes', async () => {
    const { backend, user } = await setup({ enabled: false });

    await user.click(screen.getByRole('switch', { name: 'Allow preferences cookies' }));

    expect(backend.track).toHaveBeenCalledTimes(1);
    expect(backend.track).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ path: 'root.state-toggle', trigger: 'change' }),
      undefined,
    );
  });

  it('does not track clicks on a disabled state toggle', async () => {
    const { backend, user } = await setup({ info: { ...baseInfo, required: true }, enabled: true });
    const stateToggle = screen.getByRole('switch', { name: 'Disallow preferences cookies' });

    // The disabled switch ignores pointer events, so clicks land on the slide toggle host.
    await user.click(stateToggle.closest('mat-slide-toggle') as HTMLElement);

    expect(stateToggle).toBeChecked();
    expect(backend.track).not.toHaveBeenCalled();
  });

  it('manages expanded state through open, close, and toggle methods', async () => {
    const { fixture } = await setup();
    const component = fixture.componentInstance;
    const sectionToggle = screen.getByRole('button', { name: 'Preferences' });

    expect(sectionToggle).toHaveAttribute('aria-expanded', 'false');

    component.open();
    fixture.detectChanges();
    expect(sectionToggle).toHaveAttribute('aria-expanded', 'true');

    component.close();
    fixture.detectChanges();
    expect(sectionToggle).toHaveAttribute('aria-expanded', 'false');

    component.toggle();
    fixture.detectChanges();
    expect(sectionToggle).toHaveAttribute('aria-expanded', 'true');
  });
});
