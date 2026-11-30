import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideNavigationButtonMessages } from './config';
import { NavigationButton } from './navigation-button';

describe('NavigationButton', () => {
  async function setup() {
    const user = userEvent.setup();

    await render(`<ang-navigation-button link="/docs">Go to Docs</ang-navigation-button>`, {
      imports: [NavigationButton],
    });

    const button = screen.getByText('Go to Docs');

    return {
      user,
      button,
    };
  }

  it('renders projected content inside the navigation button', async () => {
    const { button } = await setup();

    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Go to Docs');
  });

  it('describes that the link opens in a new tab', async () => {
    await setup();

    expect(screen.getByRole('link', { name: 'Go to Docs' })).toHaveAccessibleDescription('Opens in a new tab');
  });

  it('forwards aria-label and aria-describedby to the link', async () => {
    await render(
      `<span id="hint">External site</span>
      <ang-navigation-button link="/docs" aria-label="Documentation" aria-describedby="hint">Docs</ang-navigation-button>`,
      { imports: [NavigationButton] },
    );

    const link = screen.getByRole('link', { name: 'Documentation' });
    expect(link).toHaveAccessibleDescription('External site Opens in a new tab');
    expect(link.closest('ang-navigation-button')).not.toHaveAttribute('aria-label');
  });

  it('prefers the deprecated new-tab hint input over all messages', async () => {
    await render(
      `<ang-navigation-button link="/docs" newTabHint="Neuer Tab" [messages]="{ newTabHint: 'Nouvel onglet' }">
        Docs
      </ang-navigation-button>`,
      { imports: [NavigationButton], providers: [provideNavigationButtonMessages({ newTabHint: 'Nueva pestaña' })] },
    );

    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAccessibleDescription('Neuer Tab');
  });

  it('uses the design-system messages', async () => {
    await render('<ang-navigation-button link="/docs">Docs</ang-navigation-button>', {
      imports: [NavigationButton],
      providers: [provideDesignSystemMessages({ navigationButton: { newTabHint: 'Öffnet einen neuen Tab' } })],
    });

    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAccessibleDescription('Öffnet einen neuen Tab');
  });

  it('prefers the navigation button messages over the design-system messages', async () => {
    await render('<ang-navigation-button link="/docs">Docs</ang-navigation-button>', {
      imports: [NavigationButton],
      providers: [
        provideDesignSystemMessages({ navigationButton: { newTabHint: 'Öffnet einen neuen Tab' } }),
        provideNavigationButtonMessages({ newTabHint: 'Ouvre un nouvel onglet' }),
      ],
    });

    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAccessibleDescription('Ouvre un nouvel onglet');
  });

  it('prefers the messages input over provided messages', async () => {
    await render(
      `<ang-navigation-button link="/docs" [messages]="{ newTabHint: 'Nouvel onglet' }">Docs</ang-navigation-button>`,
      { imports: [NavigationButton], providers: [provideNavigationButtonMessages({ newTabHint: 'Neuer Tab' })] },
    );

    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAccessibleDescription('Nouvel onglet');
  });
});
