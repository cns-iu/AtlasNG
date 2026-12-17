import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { MatMenuModule } from '@angular/material/menu';
import { provideBreakpoints, StyleLoader } from '@atlasng/cdk';
import { LOCATION } from '@atlasng/core';
import { provideSkipLinkMessages, SkipLinkTarget } from '@atlasng/design-system/links/skip-link';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen, waitFor, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { BehaviorSubject } from 'rxjs';
import { provideHeaderShellMessages } from './config';
import { HeaderShell, HeaderShellAction, HeaderShellActionStyles } from './header-shell';

describe('HeaderShell', () => {
  // The menu button is display: none from the medium breakpoint up, and jsdom's viewport is fixed at 1024px, above
  // it. Hidden elements have no accessible name, so tests of the button's state and ARIA wiring find it by its
  // aria-label; its visibility can't be tested here.
  function getLocalNavigationButton(label = 'Local navigation'): HTMLElement {
    return screen.getByLabelText(label, { selector: 'button' });
  }

  // Renders the shell with a mocked breakpoint and shows the two-way bound expanded state as text, so the
  // breakpoint behaviour is checked without the menu button.
  async function renderWithBreakpoint(desktop: boolean) {
    const state$ = new BehaviorSubject<BreakpointState>({ matches: desktop, breakpoints: {} });
    await render(
      `<ang-header-shell [localNavigation]="true" [(localNavigationExpanded)]="expanded" />
      <p>Local navigation {{ expanded ? 'expanded' : 'collapsed' }}</p>`,
      {
        imports: [HeaderShell],
        componentProperties: { expanded: true },
        providers: [{ provide: BreakpointObserver, useValue: { observe: () => state$ } }],
      },
    );
    return state$;
  }

  it('observes the configured medium breakpoint', async () => {
    const observe = vi.fn(() => new BehaviorSubject<BreakpointState>({ matches: false, breakpoints: {} }));
    await render(HeaderShell, {
      providers: [
        provideBreakpoints({ small: 0, medium: 1024 }),
        { provide: BreakpointObserver, useValue: { observe } },
      ],
    });

    expect(observe).toHaveBeenCalledWith(['(min-width: 1024px)']);
  });

  it('closes local navigation when the viewport enters the desktop breakpoint', async () => {
    const state$ = await renderWithBreakpoint(false);

    expect(screen.getByText('Local navigation expanded')).toBeInTheDocument();

    state$.next({ matches: true, breakpoints: {} });

    expect(await screen.findByText('Local navigation collapsed')).toBeInTheDocument();
  });

  it('keeps local navigation expanded below the desktop breakpoint', async () => {
    const state$ = await renderWithBreakpoint(false);

    state$.next({ matches: false, breakpoints: {} });

    expect(screen.getByText('Local navigation expanded')).toBeInTheDocument();
  });

  it('does not render local navigation when disabled', async () => {
    await render(HeaderShell, {
      inputs: {
        localNavigation: false,
      },
    });

    expect(screen.queryByRole('button', { name: 'Local navigation' })).not.toBeInTheDocument();
  });

  it('renders app switcher button by default', async () => {
    await render(
      `
        <mat-menu #appsMenu="matMenu">
          <button mat-menu-item type="button">App One</button>
        </mat-menu>

        <ang-header-shell />
      `,
      {
        imports: [HeaderShell, MatMenuModule],
      },
    );

    expect(screen.getByRole('button', { name: 'App switcher' })).toBeInTheDocument();
  });

  it('hides help button when disabled', async () => {
    await render(
      `
        <mat-menu #appsMenu="matMenu">
          <button mat-menu-item type="button">App One</button>
        </mat-menu>

        <ang-header-shell />
      `,
      {
        imports: [HeaderShell, MatMenuModule],
      },
    );

    expect(screen.queryByRole('button', { name: 'Open help menu' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Open help page in a new tab' })).not.toBeInTheDocument();
  });

  it('shows help button when a help link is provided', async () => {
    await render(
      `
        <mat-menu #appsMenu="matMenu">
          <button mat-menu-item type="button">App One</button>
        </mat-menu>

        <ang-header-shell helpLink="/docs" />
      `,
      {
        imports: [HeaderShell, MatMenuModule],
      },
    );

    expect(screen.getByRole('link', { name: 'Open help page in a new tab' })).toBeInTheDocument();
  });

  it('toggles local navigation state when the menu button is clicked', async () => {
    const user = userEvent.setup();

    await render(
      `
        <ang-header-shell
          [localNavigation]="true"
          [localNavigationExpanded]="expanded"
          (localNavigationClick)="expanded = !expanded"
        />
      `,
      {
        imports: [HeaderShell, MatMenuModule],
        componentProperties: {
          expanded: false,
        },
      },
    );

    expect(getLocalNavigationButton()).toHaveAttribute('aria-expanded', 'false');

    await user.click(getLocalNavigationButton());

    await waitFor(() => {
      expect(getLocalNavigationButton()).toHaveAttribute('aria-expanded', 'true');
    });
  });

  it('renders sidenav navigation items', async () => {
    await render(
      `
        <mat-menu #appsMenu="matMenu">
          <button mat-menu-item type="button">App One</button>
        </mat-menu>

        <ang-header-shell
          [navigationItems]="[
            { id: 'one', label: 'Section One', link: '/one' },
            { id: 'two', label: 'Section Two', link: '/two' }
          ]"
        />
      `,
      {
        imports: [HeaderShell, MatMenuModule],
      },
    );

    expect(screen.getAllByText('Section One').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Section Two').length).toBeGreaterThan(0);
  });

  it('projects action buttons before the apps button', async () => {
    await render(
      `
        <ang-header-shell>
          <button angHeaderShellAction type="button" aria-label="Change theme">Theme</button>
        </ang-header-shell>
      `,
      { imports: [HeaderShell, HeaderShellAction] },
    );

    const action = screen.getByRole('button', { name: 'Change theme' });
    const apps = screen.getByRole('button', { name: 'App switcher' });

    expect(action).toHaveClass('ang-header-shell--action');
    expect(action.compareDocumentPosition(apps) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('loads the action focus styles once for several actions', async () => {
    const styleLoader = { load: vi.fn() };
    await render(
      `
        <ang-header-shell>
          <button angHeaderShellAction type="button" aria-label="Change theme">Theme</button>
          <button angHeaderShellAction type="button" aria-label="Share">Share</button>
        </ang-header-shell>
      `,
      {
        imports: [HeaderShell, HeaderShellAction],
        providers: [
          {
            provide: StyleLoader,
            useFactory: () => {
              const loader = new StyleLoader();
              styleLoader.load.mockImplementation((component) => loader.load(component));
              return styleLoader;
            },
          },
        ],
      },
    );

    expect(styleLoader.load).toHaveBeenCalledTimes(2);
    expect(styleLoader.load).toHaveBeenCalledWith(HeaderShellActionStyles);
    const styles = Array.from(document.head.querySelectorAll('style')).filter((style) =>
      style.textContent?.includes('.ang-header-shell--action:focus-visible'),
    );
    expect(styles).toHaveLength(1);
  });

  it('does not project content without the action attribute', async () => {
    await render(
      `
        <ang-header-shell>
          <button type="button" aria-label="Unmarked">Unmarked</button>
        </ang-header-shell>
      `,
      { imports: [HeaderShell] },
    );

    expect(screen.queryByRole('button', { name: 'Unmarked' })).not.toBeInTheDocument();
  });

  it('links the toggle buttons to the panels they control', async () => {
    await render(HeaderShell, {
      inputs: {
        localNavigation: true,
        localNavigationControls: 'local-menu',
        appsMenuExpanded: true,
        appsMenuControls: 'apps-menu',
      },
    });

    expect(getLocalNavigationButton()).toHaveAttribute('aria-expanded', 'false');
    expect(getLocalNavigationButton()).toHaveAttribute('aria-controls', 'local-menu');
    expect(screen.getByRole('button', { name: 'App switcher', expanded: true })).toHaveAttribute(
      'aria-controls',
      'apps-menu',
    );
  });

  it('renders the default logo text', async () => {
    await render(HeaderShell, { inputs: { logoSrc: 'logo.svg' } });

    expect(screen.getByRole('link', { name: 'Go to homepage' })).toBeInTheDocument();
    expect(screen.getByAltText('App Logo')).toBeInTheDocument();
  });

  it('renders no logo image without a logo source', async () => {
    await render(HeaderShell);

    expect(screen.getByRole('link', { name: 'Go to homepage' })).toBeInTheDocument();
    expect(screen.queryByAltText('App Logo')).not.toBeInTheDocument();
  });

  it('marks the desktop navigation link of the current page', async () => {
    await render(HeaderShell, {
      inputs: {
        navigationItems: [
          { id: 'home', label: 'Home', link: '/' },
          { id: 'about', label: 'About', link: '/about' },
          { id: 'contact', label: 'Contact us', link: { command: '/about', fragment: 'contact-us' } },
        ],
      },
      providers: [{ provide: LOCATION, useValue: { href: 'https://example.com/about' } }],
    });

    // The desktop navigation is hidden below the medium breakpoint; including hidden elements keeps this test
    // independent of the viewport width.
    const navigation = screen.getByRole('navigation', { hidden: true });
    expect(within(navigation).getByRole('link', { name: 'About', hidden: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(navigation).getByRole('link', { name: 'Home', hidden: true })).not.toHaveAttribute('aria-current');
    expect(within(navigation).getByRole('link', { name: 'Contact us', hidden: true })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('starts with a skip link to the skip link target', async () => {
    await render('<ang-header-shell /><main angSkipLinkTarget id="page-main">Main content</main>', {
      imports: [HeaderShell, SkipLinkTarget],
    });

    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#page-main');
  });

  it('links the skip link to the skip link anchor id', async () => {
    await render(HeaderShell, { inputs: { skipLinkAnchorId: 'page-main' } });

    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#page-main');
  });

  describe('messages', () => {
    it('uses the design-system messages', async () => {
      await render(HeaderShell, {
        inputs: { localNavigation: true },
        providers: [
          provideDesignSystemMessages({
            headerShell: { localNavigationLabel: 'Lokale Navigation', appsMenuLabel: 'App-Umschalter' },
          }),
        ],
      });

      expect(getLocalNavigationButton('Lokale Navigation')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'App-Umschalter' })).toBeInTheDocument();
    });

    it('prefers the header shell messages over the design-system messages', async () => {
      await render(HeaderShell, {
        inputs: { logoSrc: 'logo.svg' },
        providers: [
          provideDesignSystemMessages({ headerShell: { logoLabel: 'Zur Startseite', logoAlt: 'Logo der App' } }),
          provideHeaderShellMessages({ logoLabel: "Aller à l'accueil", navigationLabel: 'Navigation principale' }),
        ],
      });

      expect(screen.getByRole('link', { name: "Aller à l'accueil" })).toBeInTheDocument();
      expect(screen.getByAltText('Logo der App')).toBeInTheDocument();
      expect(screen.getByRole('navigation', { hidden: true })).toHaveAttribute('aria-label', 'Navigation principale');
    });

    it('prefers the messages input over provided messages', async () => {
      await render(HeaderShell, {
        inputs: { messages: { appsMenuLabel: 'Aplicaciones' } },
        providers: [provideHeaderShellMessages({ appsMenuLabel: 'Applications' })],
      });

      expect(screen.getByRole('button', { name: 'Aplicaciones' })).toBeInTheDocument();
    });

    it('localizes the skip link with the skip link messages', async () => {
      await render(HeaderShell, {
        inputs: { skipLinkAnchorId: 'page-main' },
        providers: [provideSkipLinkMessages({ label: 'Aller au contenu principal' })],
      });

      expect(screen.getByRole('link', { name: 'Aller au contenu principal' })).toBeInTheDocument();
    });
  });
});
