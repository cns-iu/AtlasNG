import { MatIconRegistry } from '@angular/material/icon';
import { FakeMatIconRegistry } from '@angular/material/icon/testing';
import { LOCATION } from '@atlasng/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import type { HeaderShellNavigationItem } from '../header-shell';
import { provideNavigationMenuMessages } from './config';
import { NavigationMenu } from './navigation-menu';

const PAGE_ITEMS: HeaderShellNavigationItem[] = [
  { id: 'home', label: 'Home', link: '/' },
  { id: 'kge', label: 'Knowledge Graph Explorer', link: '/kg-explorer' },
  { id: 'about', label: 'About', link: '/about' },
  { id: 'contact', label: 'Contact us', link: { command: '/about', fragment: 'contact-us' } },
];

describe('NavigationMenu', () => {
  it('should create', () => {
    expect(NavigationMenu).toBeTruthy();
  });

  it('renders navigation links from navigationItems input', async () => {
    await render(NavigationMenu, {
      inputs: {
        navigationItems: [
          { id: 'home', label: 'Home', link: '/home' },
          { id: 'about', label: 'About', link: '/about' },
        ],
        socials: [],
      },
    });

    const linkLabels = screen.getAllByRole('link').map((link) => link.textContent?.trim());
    expect(linkLabels).toEqual(['Home', 'About']);
  });

  it('renders menu icon only for items that provide one', async () => {
    await render(NavigationMenu, {
      inputs: {
        navigationItems: [
          { id: 'home', label: 'Home', link: '/home', icon: 'ang:home' },
          { id: 'search', label: 'Search', link: '/search', icon: { fontIcon: 'search' } },
          { id: 'about', label: 'About', link: '/about' },
        ],
        socials: [],
      },
      providers: [{ provide: MatIconRegistry, useClass: FakeMatIconRegistry }],
    });

    // Icons are decorative, so they are hidden from assistive technology.
    const homeIcon = within(screen.getByRole('link', { name: 'Home' })).getByRole('img', { hidden: true });
    const searchIcon = within(screen.getByRole('link', { name: 'Search' })).getByRole('img', { hidden: true });
    expect(homeIcon).toHaveAttribute('data-mat-icon-type', 'svg');
    expect(searchIcon).toHaveAttribute('data-mat-icon-type', 'font');
    expect(searchIcon).toHaveAttribute('data-mat-icon-name', 'search');
    expect(within(screen.getByRole('link', { name: 'About' })).queryByRole('img', { hidden: true })).toBeNull();
  });

  it('does not render dividers by default', async () => {
    await render(NavigationMenu, {
      inputs: {
        navigationItems: [
          { id: 'home', label: 'Home', link: '/home' },
          { id: 'about', label: 'About', link: '/about' },
        ],
      },
    });

    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('renders a divider before items with divider enabled', async () => {
    await render(NavigationMenu, {
      inputs: {
        navigationItems: [
          { id: 'home', label: 'Home', link: '/home' },
          { id: 'contact', label: 'Contact Us', link: '/contact', divider: true },
        ],
      },
    });

    const separators = screen.getAllByRole('separator');
    expect(separators).toHaveLength(1);
    expect(separators[0].nextElementSibling).toBe(screen.getByRole('link', { name: 'Contact Us' }));
  });

  it('renders default social buttons and adds email button when email is provided', async () => {
    const { fixture } = await render(NavigationMenu);
    const socialLinks = () => within(screen.getByRole('group', { name: 'Social media links' })).getAllByRole('link');

    expect(socialLinks()).toHaveLength(7);
    expect(screen.queryByRole('link', { name: 'Email' })).not.toBeInTheDocument();

    fixture.componentRef.setInput('email', 'example@atlasng.dev');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(socialLinks()).toHaveLength(8);
    expect(screen.getByRole('link', { name: 'Email' })).toHaveAttribute('href', 'mailto:example@atlasng.dev');
  });

  it('emits the selected item when a link is activated', async () => {
    const user = userEvent.setup();
    const linkClick = vi.fn();
    const about = { id: 'about', label: 'About', link: 'https://example.com/about', external: true };
    await render(NavigationMenu, {
      inputs: { navigationItems: [about] },
      on: { linkClick },
    });

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(linkClick).toHaveBeenCalledWith(about);
  });

  it('groups the social media links under a label', async () => {
    await render(NavigationMenu, { inputs: { socials: ['github'], email: 'info@example.com' } });

    expect(screen.getByRole('group', { name: 'Social media links' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Email' })).toHaveAttribute('href', 'mailto:info@example.com');
  });

  it('describes only external links as opening in a new tab', async () => {
    await render(NavigationMenu, {
      inputs: {
        navigationItems: [
          { id: 'home', label: 'Home', link: '/home' },
          { id: 'docs', label: 'Docs', link: 'https://example.com/docs', external: true },
        ],
      },
    });

    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAccessibleDescription('Opens in a new tab');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-describedby');
  });

  it('localizes the new-tab hint with the messages', async () => {
    await render(NavigationMenu, {
      inputs: { navigationItems: [{ id: 'docs', label: 'Docs', link: 'https://example.com/docs', external: true }] },
      providers: [provideNavigationMenuMessages({ newTabHint: 'Öffnet in neuem Tab' })],
    });

    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAccessibleDescription('Öffnet in neuem Tab');
  });

  it('prefers the deprecated new-tab hint input over the messages', async () => {
    await render(NavigationMenu, {
      inputs: {
        navigationItems: [{ id: 'docs', label: 'Docs', link: 'https://example.com/docs', external: true }],
        newTabHint: 'Neuer Tab',
      },
      providers: [provideNavigationMenuMessages({ newTabHint: 'Öffnet in neuem Tab' })],
    });

    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAccessibleDescription('Neuer Tab');
  });

  describe('current page', () => {
    async function renderAt(href: string, navigationItems = PAGE_ITEMS) {
      await render(NavigationMenu, {
        inputs: { navigationItems },
        providers: [{ provide: LOCATION, useValue: { href } }],
      });
    }

    function currentLinks(): Record<string, string | null> {
      return Object.fromEntries(
        screen
          .getAllByRole('link')
          .filter((link) => link.hasAttribute('aria-current'))
          .map((link) => [link.textContent?.trim() ?? '', link.getAttribute('aria-current')]),
      );
    }

    it('marks only the home link on the home page', async () => {
      await renderAt('https://example.com/');

      expect(currentLinks()).toEqual({ Home: 'page' });
      expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('ang-navigation-menu--link-active');
    });

    it('marks a link as the current page on its own page', async () => {
      await renderAt('https://example.com/kg-explorer');

      expect(currentLinks()).toEqual({ 'Knowledge Graph Explorer': 'page' });
    });

    it('does not mark a link on its child routes', async () => {
      await renderAt('https://example.com/kg-explorer/gene/1');

      expect(currentLinks()).toEqual({});
      expect(screen.getByRole('link', { name: 'Knowledge Graph Explorer' })).not.toHaveClass(
        'ang-navigation-menu--link-active',
      );
    });

    it('marks the page, not the fragment link, on its page', async () => {
      await renderAt('https://example.com/about');

      expect(currentLinks()).toEqual({ About: 'page' });
    });

    it('marks the page, not the fragment link, at the fragment', async () => {
      await renderAt('https://example.com/about#contact-us');

      expect(currentLinks()).toEqual({ About: 'page' });
    });

    it('never marks fragment links in any command form', async () => {
      const links: HeaderShellNavigationItem[] = [
        { id: 'string', label: 'String', link: '/about#contact-us' },
        { id: 'command', label: 'Command', link: { command: '/about#contact-us' } },
        { id: 'option', label: 'Option', link: { command: ['/about'], fragment: 'contact-us' } },
        { id: 'array', label: 'Array', link: ['/about'] },
        { id: 'none', label: 'None' },
      ];
      await renderAt('https://example.com/about#contact-us', links);

      expect(currentLinks()).toEqual({ Array: 'page' });
    });
  });

  it('uses the design-system messages', async () => {
    await render(NavigationMenu, {
      inputs: { socials: ['github'], email: 'info@example.com' },
      providers: [
        provideDesignSystemMessages({ navigationMenu: { socialsLabel: 'Soziale Medien', emailLabel: 'E-Mail' } }),
      ],
    });

    expect(screen.getByRole('group', { name: 'Soziale Medien' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'E-Mail' })).toBeInTheDocument();
  });

  it('prefers the messages input over the navigation menu messages', async () => {
    await render(NavigationMenu, {
      inputs: { socials: ['github'], email: 'info@example.com', messages: { emailLabel: 'Courriel' } },
      providers: [provideNavigationMenuMessages({ socialsLabel: 'Réseaux sociaux', emailLabel: 'E-mail' })],
    });

    expect(screen.getByRole('group', { name: 'Réseaux sociaux' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Courriel' })).toBeInTheDocument();
  });
});
