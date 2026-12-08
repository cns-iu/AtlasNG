import { Clipboard } from '@angular/cdk/clipboard';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Snackbar } from '@atlasng/design-system/snackbar';
import type { Provider } from '@angular/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { ComponentInput, render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideLinkSnippetMessages } from './config';
import { LinkSnippet } from './link-snippet';

describe('LinkSnippet', () => {
  const url = 'https://www.example.com/resources/example';

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function setup(inputs: ComponentInput<LinkSnippet> = {}, providers: Provider[] = []) {
    const user = userEvent.setup();
    const copy = vi.fn().mockReturnValue(true);
    const openFromComponent = vi.fn();

    const result = await render(LinkSnippet, {
      inputs: { url, ...inputs },
      providers: [
        ...providers,
        {
          provide: Clipboard,
          useValue: { copy },
        },
        {
          provide: MatSnackBar,
          useValue: { openFromComponent },
        },
      ],
    });

    const openedMessages = () => openFromComponent.mock.calls.map(([, config]) => config.data.message);

    return { ...result, copy, openFromComponent, openedMessages, user };
  }

  it('renders the URL and links to it', async () => {
    await setup();

    expect(screen.getByText('example.com/resources/example')).toBeVisible();
    expect(screen.getByRole('link', { name: 'example.com/resources/example' })).toHaveAttribute('href', url);
  });

  it('lets keyboard users focus the scrollable URL region', async () => {
    const { user } = await setup();

    await user.tab();
    await user.tab();

    const region = screen.getByRole('region', { name: 'URL' });
    expect(region).toHaveTextContent('example.com/resources/example');
    expect(region).toHaveFocus();
  });

  it('describes that the link opens in a new tab', async () => {
    await setup();

    const link = screen.getByRole('link', { name: 'example.com/resources/example' });
    expect(link).toHaveAccessibleDescription('Opens in a new tab');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('copies the URL and displays a confirmation snackbar', async () => {
    const { copy, openFromComponent, user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Copy' }));

    expect(copy).toHaveBeenCalledOnce();
    expect(copy).toHaveBeenCalledWith(url);
    expect(openFromComponent).toHaveBeenCalledOnce();
    expect(openFromComponent).toHaveBeenCalledWith(
      Snackbar,
      expect.objectContaining({
        data: expect.objectContaining({ message: 'Link copied' }),
        duration: 2000,
        panelClass: ['ang-link-snippet--copy-notification-panel', 'ang-snackbar--panel', 'ang-snackbar--top-panel'],
        politeness: 'polite',
        verticalPosition: 'top',
      }),
    );
  });

  it('reports a failure when the copy fails', async () => {
    const { copy, openedMessages, user } = await setup();
    copy.mockReturnValue(false);

    await user.click(screen.getByRole('button', { name: 'Copy' }));

    expect(openedMessages()).toEqual(['Could not copy link']);
  });

  it('describes the copy button with the URL', async () => {
    await setup();

    expect(screen.getByRole('button', { name: 'Copy' })).toHaveAccessibleDescription('example.com/resources/example');
  });

  it('uses the design-system messages', async () => {
    const { openedMessages, user } = await setup({}, [
      provideDesignSystemMessages({
        linkSnippet: { newTabHint: 'Neuer Tab', copyLabel: 'Kopieren', copiedNotification: 'Link kopiert' },
      }),
    ]);

    expect(screen.getByRole('link')).toHaveAccessibleDescription('Neuer Tab');
    await user.click(screen.getByRole('button', { name: 'Kopieren' }));
    expect(openedMessages()).toEqual(['Link kopiert']);
  });

  it('prefers the link snippet messages over the design-system messages', async () => {
    const { copy, openedMessages, user } = await setup({}, [
      provideDesignSystemMessages({ linkSnippet: { copyFailedNotification: 'Kopieren fehlgeschlagen' } }),
      provideLinkSnippetMessages({ copyFailedNotification: 'Échec de la copie' }),
    ]);
    copy.mockReturnValue(false);

    await user.click(screen.getByRole('button', { name: 'Copy' }));

    expect(openedMessages()).toEqual(['Échec de la copie']);
  });

  it('prefers the messages input over provided messages', async () => {
    await setup({ messages: { copyLabel: 'Copier' } }, [provideLinkSnippetMessages({ copyLabel: 'Kopieren' })]);

    expect(screen.getByRole('button', { name: 'Copier' })).toBeInTheDocument();
  });
});
