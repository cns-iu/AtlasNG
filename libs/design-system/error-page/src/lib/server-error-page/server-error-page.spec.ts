import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen } from '@testing-library/angular';
import { provideServerErrorPageMessages } from './config';
import { ServerErrorPage } from './server-error-page';

describe('ServerErrorPage', () => {
  it('renders the server error message and actions', async () => {
    await render(ServerErrorPage, {
      inputs: { reportIssueLink: 'https://example.com/issues' },
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Oops! We’re having a moment.' })).toBeVisible();
    expect(screen.getByText('Try refreshing the page or report the issue if it continues.')).toBeVisible();

    const reportIssue = screen.getByRole('link', { name: 'Report issue' });
    expect(reportIssue).toHaveAttribute('href', 'https://example.com/issues');
    expect(reportIssue).toHaveAttribute('target', '_blank');
    expect(reportIssue).toHaveAccessibleDescription('Opens in a new tab');
    expect(screen.getByRole('link', { name: 'Go to homepage' })).toHaveAttribute('href', '/');
  });

  it('renders the design-system messages', async () => {
    await render(ServerErrorPage, {
      inputs: { reportIssueLink: 'https://example.com/issues' },
      providers: [
        provideDesignSystemMessages({
          serverErrorPage: {
            title: 'Hoppla!',
            description: 'Laden Sie die Seite neu.',
            reportIssueLabel: 'Problem melden',
            homeLabel: 'Zur Startseite',
          },
        }),
      ],
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Hoppla!' })).toBeVisible();
    expect(screen.getByText('Laden Sie die Seite neu.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Problem melden' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Zur Startseite' })).toBeVisible();
  });

  it('prefers the server error page messages over the design-system messages', async () => {
    await render(ServerErrorPage, {
      inputs: { reportIssueLink: 'https://example.com/issues' },
      providers: [
        provideDesignSystemMessages({ serverErrorPage: { reportIssueLabel: 'Problem melden' } }),
        provideServerErrorPageMessages({ reportIssueLabel: 'Signaler' }),
      ],
    });

    expect(screen.getByRole('link', { name: 'Signaler' })).toBeVisible();
  });

  it('prefers the messages input over provided messages', async () => {
    await render(ServerErrorPage, {
      inputs: { reportIssueLink: 'https://example.com/issues', messages: { homeLabel: 'Inicio' } },
      providers: [provideServerErrorPageMessages({ homeLabel: 'Zur Startseite' })],
    });

    expect(screen.getByRole('link', { name: 'Inicio' })).toBeVisible();
  });
});
