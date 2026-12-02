import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen } from '@testing-library/angular';
import { provideNotFoundPageMessages } from './config';
import { NotFoundPage } from './not-found-page';

describe('NotFoundPage', () => {
  it('renders the not found message and a link to the homepage', async () => {
    await render(NotFoundPage);

    expect(screen.getByRole('heading', { level: 1, name: "This page isn't available" })).toBeVisible();
    expect(screen.getByText('Check the URL or start fresh from the homepage:')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Go to homepage' })).toHaveAttribute('href', '/');
  });

  it('renders the design-system messages', async () => {
    await render(NotFoundPage, {
      providers: [
        provideDesignSystemMessages({
          notFoundPage: {
            title: 'Seite nicht gefunden',
            description: 'Prüfen Sie die URL.',
            homeLabel: 'Zur Startseite',
          },
        }),
      ],
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Seite nicht gefunden' })).toBeVisible();
    expect(screen.getByText('Prüfen Sie die URL.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Zur Startseite' })).toHaveAttribute('href', '/');
  });

  it('prefers the not found page messages over the design-system messages', async () => {
    await render(NotFoundPage, {
      providers: [
        provideDesignSystemMessages({ notFoundPage: { homeLabel: 'Zur Startseite' } }),
        provideNotFoundPageMessages({ homeLabel: "Aller à l'accueil" }),
      ],
    });

    expect(screen.getByRole('link', { name: "Aller à l'accueil" })).toBeVisible();
  });

  it('prefers the messages input over provided messages', async () => {
    await render(NotFoundPage, {
      inputs: { messages: { title: 'Página no disponible' } },
      providers: [provideNotFoundPageMessages({ title: 'Seite nicht gefunden' })],
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Página no disponible' })).toBeVisible();
  });
});
