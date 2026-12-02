import { provideRouter, Router } from '@angular/router';
import { provideLinkHandler, withRouterHandler } from '@atlasng/common';
import { provideLabsMessages } from '@atlasng/labs/i18n';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideNavigationContainerMessages } from './config';
import { NavigationContainer } from './navigation-container';

describe('NavigationContainer', () => {
  it('renders projected content', async () => {
    await render('<ang-navigation-container><main>Page content</main></ang-navigation-container>', {
      imports: [NavigationContainer],
    });

    expect(screen.getByRole('main')).toHaveTextContent('Page content');
  });

  it('toggles the apps menu and closes the local navigation menu', async () => {
    const { fixture } = await render(NavigationContainer, {
      inputs: {
        leftMenuOpen: true,
        rightMenuOpen: false,
      },
    });

    fixture.componentInstance.toggleAppsMenu();

    expect(fixture.componentInstance.rightMenuOpen()).toBe(true);
    expect(fixture.componentInstance.leftMenuOpen()).toBe(false);
  });

  it('toggles the local navigation menu and closes the apps menu', async () => {
    const { fixture } = await render(NavigationContainer, {
      inputs: {
        leftMenuOpen: false,
        rightMenuOpen: true,
      },
    });

    fixture.componentInstance.toggleLocalNavigation();

    expect(fixture.componentInstance.leftMenuOpen()).toBe(true);
    expect(fixture.componentInstance.rightMenuOpen()).toBe(false);
  });

  it('closes the local navigation drawer when one of its links is selected', async () => {
    const user = userEvent.setup();
    const { fixture } = await render(NavigationContainer, {
      inputs: {
        leftNavigationItems: [{ id: 'about', label: 'About', link: 'https://example.com/about', external: true }],
        leftMenuOpen: true,
      },
    });

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(fixture.componentInstance.leftMenuOpen()).toBe(false);
  });

  it('closes the apps drawer when one of its links is selected', async () => {
    const user = userEvent.setup();
    const { fixture } = await render(NavigationContainer, {
      inputs: {
        rightNavigationItems: [{ id: 'app', label: 'App', link: 'https://example.com/app', external: true }],
        rightMenuOpen: true,
      },
    });

    await user.click(screen.getByRole('link', { name: 'App' }));

    expect(fixture.componentInstance.rightMenuOpen()).toBe(false);
  });

  describe('browser history navigation', () => {
    const initialUrl = location.href;

    afterEach(() => {
      history.replaceState(null, '', initialUrl);
    });

    it('closes both drawers after a path change', async () => {
      const { fixture } = await render(NavigationContainer, {
        inputs: { leftMenuOpen: true, rightMenuOpen: true },
      });

      history.pushState(null, '', '/drawer-test');
      window.dispatchEvent(new PopStateEvent('popstate'));
      fixture.detectChanges();

      expect(fixture.componentInstance.leftMenuOpen()).toBe(false);
      expect(fixture.componentInstance.rightMenuOpen()).toBe(false);
    });

    it('keeps both drawers open after a query or fragment change', async () => {
      const { fixture } = await render(NavigationContainer, {
        inputs: { leftMenuOpen: true, rightMenuOpen: true },
      });

      history.pushState(null, '', '?filter=1#drawer-test');
      window.dispatchEvent(new PopStateEvent('popstate'));
      fixture.detectChanges();

      expect(fixture.componentInstance.leftMenuOpen()).toBe(true);
      expect(fixture.componentInstance.rightMenuOpen()).toBe(true);
    });
  });

  it('closes both drawers after a router navigation', async () => {
    const { fixture } = await render(NavigationContainer, {
      inputs: { leftMenuOpen: true, rightMenuOpen: true },
      providers: [provideRouter([{ path: 'other', children: [] }]), provideLinkHandler(withRouterHandler())],
    });

    await fixture.debugElement.injector.get(Router).navigateByUrl('/other');
    fixture.detectChanges();

    expect(fixture.componentInstance.leftMenuOpen()).toBe(false);
    expect(fixture.componentInstance.rightMenuOpen()).toBe(false);
  });

  it('keeps both drawers open after a router navigation that only changes query params', async () => {
    const { fixture } = await render(NavigationContainer, {
      inputs: { leftMenuOpen: true, rightMenuOpen: true },
      providers: [provideRouter([{ path: '**', children: [] }]), provideLinkHandler(withRouterHandler())],
    });

    await fixture.debugElement.injector.get(Router).navigateByUrl('/?filter=1');
    fixture.detectChanges();

    expect(fixture.componentInstance.leftMenuOpen()).toBe(true);
    expect(fixture.componentInstance.rightMenuOpen()).toBe(true);
  });

  it('exposes both drawers as labelled navigation landmarks with ids', async () => {
    const { fixture } = await render(NavigationContainer, { inputs: { leftMenuOpen: true, rightMenuOpen: true } });
    const { leftMenuId, rightMenuId } = fixture.componentInstance;

    expect(screen.getByRole('navigation', { name: 'Local navigation' })).toHaveAttribute('id', leftMenuId);
    expect(screen.getByRole('navigation', { name: 'Apps' })).toHaveAttribute('id', rightMenuId);
  });

  it('uses the labs messages', async () => {
    await render(NavigationContainer, {
      inputs: { leftMenuOpen: true, rightMenuOpen: true },
      providers: [
        provideLabsMessages({ navigationContainer: { leftMenuLabel: 'Abschnitte', rightMenuLabel: 'Apps' } }),
      ],
    });

    expect(screen.getByRole('navigation', { name: 'Abschnitte' })).toBeInTheDocument();
  });

  it('prefers the messages input over the navigation container messages', async () => {
    await render(NavigationContainer, {
      inputs: { leftMenuOpen: true, rightMenuOpen: true, messages: { rightMenuLabel: 'Produits' } },
      providers: [provideNavigationContainerMessages({ leftMenuLabel: 'Sections', rightMenuLabel: 'Applications' })],
    });

    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Produits' })).toBeInTheDocument();
  });

  it('prefers the deprecated label inputs over all messages', async () => {
    const { fixture } = await render(NavigationContainer, {
      inputs: {
        leftMenuOpen: true,
        rightMenuOpen: true,
        leftMenuLabel: 'Sections',
        rightMenuLabel: 'Products',
        messages: { leftMenuLabel: 'Ignored', rightMenuLabel: 'Ignored' },
      },
    });
    const { leftMenuId, rightMenuId } = fixture.componentInstance;

    expect(screen.getByRole('navigation', { name: 'Sections' })).toHaveAttribute('id', leftMenuId);
    expect(screen.getByRole('navigation', { name: 'Products' })).toHaveAttribute('id', rightMenuId);
  });
});
