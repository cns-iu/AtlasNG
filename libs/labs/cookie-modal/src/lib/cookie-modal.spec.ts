import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { Provider } from '@angular/core';
import { MatDialogConfig } from '@angular/material/dialog';
import { MatDialogHarness, MatTestDialogOpener } from '@angular/material/dialog/testing';
import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import { AnalyticsPermissions } from '@atlasng/analytics/permissions';
import { render, screen, waitFor } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideLabsMessages } from '@atlasng/labs/i18n';
import { provideCookieModalMessages } from './config';
import { CookieModal, CookieModalData, CookieModalResult } from './cookie-modal';

describe('CookieModal', () => {
  async function setup(config?: MatDialogConfig<CookieModalData>, providers: Provider[] = []) {
    const data: CookieModalData = {
      permissions: AnalyticsPermissions.DEFAULT,
      ...config?.data,
    };

    const openerType = MatTestDialogOpener.withComponent<CookieModal, CookieModalResult>(CookieModal, {
      ...config,
      data,
    });

    const user = userEvent.setup();
    const result = await render(openerType, { providers });

    const loader = TestbedHarnessEnvironment.documentRootLoader(result.fixture);
    const dialogHarness = await loader.getHarness(MatDialogHarness);

    return {
      ...result,
      user,
      dialogHarness,
      opener: result.fixture.componentInstance,
    };
  }

  it('opens with consent tab selected and default action buttons visible', async () => {
    const { dialogHarness } = await setup();

    expect(await dialogHarness.getRole()).toBe('dialog');
    expect(screen.getByRole('tab', { name: 'Consent', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Allow necessary only' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Customize' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Allow all' })).toBeInTheDocument();
  });

  it('switches to details tab when customize is clicked and shows allow selection action', async () => {
    const { user } = await setup();
    const customizeButton = screen.getByRole('button', { name: 'Customize' });

    await user.click(customizeButton);

    expect(screen.getByRole('tab', { name: 'Details', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Allow selection' })).toBeVisible();
  });

  it('closes with allow-all permissions when allow all is clicked', async () => {
    const { opener, user } = await setup();
    const allowAllButton = screen.getByRole('button', { name: 'Allow all' });

    await user.click(allowAllButton);

    await waitFor(() => {
      expect(opener.closedResult).toEqual(AnalyticsPermissions.FULL);
    });
  });

  it('closes with updated selected permissions from details tab', async () => {
    const { opener, user } = await setup();

    await user.click(screen.getByRole('tab', { name: 'Details' }));

    const preferencesSwitch = await screen.findByRole('switch', { name: 'Allow preferences cookies' });
    await user.click(preferencesSwitch);

    const allowSelectionButton = screen.getByRole('button', { name: 'Allow selection' });
    await user.click(allowSelectionButton);

    const result = AnalyticsPermissions.DEFAULT.enableCategory(AnalyticsEventCategory.Preferences);
    await waitFor(() => {
      expect(opener.closedResult).toEqual(result);
    });
  });

  it('does not render the close icon action when dialog closing is disabled', async () => {
    await setup({ disableClose: true });

    expect(screen.queryByRole('button', { name: 'Close cookie consent modal' })).not.toBeInTheDocument();
  });

  it('renders the close icon action when disableClose is explicitly undefined', async () => {
    await setup({ disableClose: undefined });

    expect(screen.getByRole('button', { name: 'Close cookie consent modal' })).toBeInTheDocument();
  });

  it('closes with allow-necessary permissions when allow necessary only is clicked', async () => {
    const { opener, user } = await setup();
    const allowNecessaryButton = screen.getByRole('button', { name: 'Allow necessary only' });

    await user.click(allowNecessaryButton);

    await waitFor(() => {
      expect(opener.closedResult).toEqual(AnalyticsPermissions.DEFAULT);
    });
  });

  it('names the dialog and the tab list', async () => {
    await setup();

    expect(screen.getByRole('dialog', { name: 'Manage your privacy preferences' })).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Cookie settings' })).toBeInTheDocument();
  });

  it('prefers the deprecated title and tab list label over all messages', async () => {
    await setup({
      data: {
        permissions: AnalyticsPermissions.DEFAULT,
        title: 'Cookies',
        tabsLabel: 'Sections',
        messages: { title: 'Ignored', tabsLabel: 'Ignored' },
      },
    });

    expect(screen.getByRole('dialog', { name: 'Cookies' })).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
  });

  it('uses the logo label or else the logo message as the logo text', async () => {
    await setup({ data: { permissions: AnalyticsPermissions.DEFAULT, logoSrc: 'logo.svg' } });

    expect(screen.getByAltText('Logo')).toBeInTheDocument();
  });

  it('prefers the logo label over the logo message', async () => {
    await setup(
      {
        data: { permissions: AnalyticsPermissions.DEFAULT, logoSrc: 'logo.svg', logoLabel: 'Example' },
      },
      [provideCookieModalMessages({ logoAlt: 'Logo du site' })],
    );

    expect(screen.getByAltText('Example')).toBeInTheDocument();
  });

  describe('messages', () => {
    it('uses the labs messages', async () => {
      await setup({}, [
        provideLabsMessages({
          cookieModal: { title: 'Datenschutz', consentTabLabel: 'Einwilligung', allowAllLabel: 'Alle erlauben' },
        }),
      ]);

      expect(screen.getByRole('dialog', { name: 'Datenschutz' })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: 'Einwilligung' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Alle erlauben' })).toBeInTheDocument();
    });

    it('prefers the cookie modal messages over the labs messages', async () => {
      const { user } = await setup({}, [
        provideLabsMessages({ cookieModal: { customizeLabel: 'Anpassen', closeLabel: 'Schließen' } }),
        provideCookieModalMessages({
          customizeLabel: 'Personnaliser',
          consentSummary: 'Ce site utilise des cookies.',
          consentDetails: '',
          statisticsTitle: 'Statistiques',
          allowCategoryLabel: ({ title }) => `Autoriser ${title}`,
          noProvidersText: 'Aucun fournisseur',
        }),
      ]);

      expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument();
      expect(screen.getByText('Ce site utilise des cookies.')).toBeInTheDocument();
      expect(screen.queryByText(/anonymized statistics/)).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Personnaliser' }));

      expect(await screen.findByRole('switch', { name: 'Autoriser Statistiques' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Statistiques' })).toBeInTheDocument();
      expect(screen.getAllByText('Aucun fournisseur')).toHaveLength(4);
    });

    it('prefers the messages data over provided messages in the whole modal', async () => {
      await setup(
        {
          data: {
            permissions: AnalyticsPermissions.DEFAULT,
            activeTab: 1,
            providers: { [AnalyticsEventCategory.Marketing]: [{ label: 'YouTube', href: 'https://youtube.com' }] },
            messages: {
              detailsTabLabel: 'Détails',
              disallowCategoryLabel: ({ title }) => `Refuser ${title}`,
              providerLinkLabel: 'En savoir plus',
            },
          },
        },
        [provideCookieModalMessages({ detailsTabLabel: 'Einzelheiten', providerLinkLabel: 'Mehr erfahren' })],
      );

      expect(screen.getByRole('tab', { name: 'Détails', selected: true })).toBeInTheDocument();
      expect(await screen.findByRole('switch', { name: 'Refuser Necessary' })).toBeInTheDocument();
      expect(screen.getByText('En savoir plus')).toBeInTheDocument();
    });
  });
});
