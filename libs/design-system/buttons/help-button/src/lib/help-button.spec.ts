import { MatMenuModule } from '@angular/material/menu';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen } from '@testing-library/angular';
import { provideHelpButtonMessages } from './config';
import { HelpButton } from './help-button';

describe('HelpButton', () => {
  it('renders as an external link when no menu is provided', async () => {
    await render(HelpButton, {
      inputs: {
        link: '/docs/help',
      },
    });

    const link = screen.getByRole('link', { name: 'Open help page in a new tab' });
    expect(link.getAttribute('href')).toContain('/docs/help');
  });

  it('renders as a menu trigger button when a menu is provided', async () => {
    await render(
      `
        <mat-menu #menu="matMenu">
          <button mat-menu-item type="button">Documentation</button>
        </mat-menu>
        <ang-help-button [menu]="menu" />
      `,
      {
        imports: [HelpButton, MatMenuModule],
      },
    );

    const button = screen.getByRole('button', { name: 'Open help menu' });
    expect(button).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Open help page in a new tab' })).not.toBeInTheDocument();
  });

  it('forwards aria-label and aria-describedby', async () => {
    await render(
      `<span id="hint">Opens the docs</span>
      <ang-help-button link="/docs" aria-label="Hilfe" aria-describedby="hint" />`,
      { imports: [HelpButton] },
    );

    const link = screen.getByRole('link', { name: 'Hilfe' });
    expect(link).toHaveAccessibleDescription(/^Opens the docs/);
  });

  it('uses the deprecated tooltip input over all messages', async () => {
    await render(HelpButton, {
      inputs: { link: '/docs', tooltip: 'Hilfe', messages: { tooltip: 'Aide' } },
      providers: [provideHelpButtonMessages({ tooltip: 'Ayuda' })],
    });

    expect(screen.getByRole('link', { name: 'Open help page in a new tab' })).toHaveAccessibleDescription('Hilfe');
  });

  it('uses the design-system messages', async () => {
    await render(HelpButton, {
      inputs: { link: '/docs' },
      providers: [provideDesignSystemMessages({ helpButton: { tooltip: 'Hilfe', linkLabel: 'Hilfeseite öffnen' } })],
    });

    expect(screen.getByRole('link', { name: 'Hilfeseite öffnen' })).toHaveAccessibleDescription('Hilfe');
  });

  it('prefers the help button messages over the design-system messages', async () => {
    await render(`<mat-menu #menu="matMenu" /><ang-help-button [menu]="menu" />`, {
      imports: [HelpButton, MatMenuModule],
      providers: [
        provideDesignSystemMessages({ helpButton: { menuLabel: 'Hilfemenü öffnen' } }),
        provideHelpButtonMessages({ menuLabel: "Ouvrir le menu d'aide" }),
      ],
    });

    expect(screen.getByRole('button', { name: "Ouvrir le menu d'aide" })).toBeInTheDocument();
  });

  it('prefers the messages input over provided messages', async () => {
    await render(HelpButton, {
      inputs: { link: '/docs', messages: { tooltip: 'Aide' } },
      providers: [provideHelpButtonMessages({ tooltip: 'Hilfe' })],
    });

    expect(screen.getByRole('link', { name: 'Open help page in a new tab' })).toHaveAccessibleDescription('Aide');
  });

  it('shows the default tooltip', async () => {
    await render(HelpButton, { inputs: { link: '/docs' } });

    expect(screen.getByRole('link', { name: 'Open help page in a new tab' })).toHaveAccessibleDescription(
      'Help & documentation',
    );
  });
});
