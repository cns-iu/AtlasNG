import type { Provider } from '@angular/core';
import { LOCATION } from '@atlasng/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { ComponentInput, render, screen } from '@testing-library/angular';
import { Breadcrumbs } from './breadcrumbs';
import { provideBreadcrumbsMessages } from './config';

describe('Breadcrumbs', () => {
  type SetupOptions = {
    currentUrl?: string;
    inputs?: ComponentInput<Breadcrumbs>;
    providers?: Provider[];
  };

  function setup({ currentUrl = '/', inputs = {}, providers = [] }: SetupOptions = {}) {
    return render(Breadcrumbs, {
      inputs,
      providers: [{ provide: LOCATION, useValue: { href: currentUrl } }, ...providers],
    });
  }

  it('labels the navigation landmark as a breadcrumb', async () => {
    await setup({ inputs: { items: [{ name: 'Home', command: '/' }, { name: 'Current Page' }] } });

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });

  it('renders separators between crumbs and supports a custom separator', async () => {
    await setup({
      inputs: {
        items: [{ name: 'One' }, { name: 'Two' }, { name: 'Three' }],
        separator: '>',
      },
    });

    const separators = screen.getAllByText('>');
    expect(separators).toHaveLength(2);
    expect(separators[0]).toHaveAttribute('aria-hidden', 'true');
    expect(separators[1]).toHaveAttribute('aria-hidden', 'true');
  });

  it('marks the active linked crumb as the current page', async () => {
    await setup({
      currentUrl: '/products',
      inputs: {
        items: [{ name: 'Home', command: '/' }, { name: 'Products', command: '/products' }, { name: 'Current Page' }],
      },
    });

    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Current Page')).not.toHaveAttribute('aria-current');
  });

  it('labels the navigation landmark with a custom aria-label', async () => {
    await setup({ inputs: { items: [{ name: 'Home' }], 'aria-label': 'Brotkrumen' } as ComponentInput<Breadcrumbs> });

    expect(screen.getByRole('navigation', { name: 'Brotkrumen' })).toBeInTheDocument();
  });

  describe('messages', () => {
    const items = [{ name: 'Home' }];

    it('uses the design-system messages', async () => {
      await setup({ inputs: { items }, providers: [provideDesignSystemMessages({ breadcrumbs: { label: 'Pfad' } })] });

      expect(screen.getByRole('navigation', { name: 'Pfad' })).toBeInTheDocument();
    });

    it('prefers the breadcrumbs messages over the design-system messages', async () => {
      await setup({
        inputs: { items },
        providers: [
          provideDesignSystemMessages({ breadcrumbs: { label: 'Pfad' } }),
          provideBreadcrumbsMessages({ label: "Fil d'Ariane" }),
        ],
      });

      expect(screen.getByRole('navigation', { name: "Fil d'Ariane" })).toBeInTheDocument();
    });

    it('prefers the messages input over provided messages', async () => {
      await setup({
        inputs: { items, messages: { label: 'Ruta' } },
        providers: [provideBreadcrumbsMessages({ label: "Fil d'Ariane" })],
      });

      expect(screen.getByRole('navigation', { name: 'Ruta' })).toBeInTheDocument();
    });

    it('prefers the aria-label input over all messages', async () => {
      await setup({
        inputs: { items, 'aria-label': 'Brotkrumen', messages: { label: 'Ruta' } } as ComponentInput<Breadcrumbs>,
        providers: [provideBreadcrumbsMessages({ label: "Fil d'Ariane" })],
      });

      expect(screen.getByRole('navigation', { name: 'Brotkrumen' })).toBeInTheDocument();
    });
  });
});
