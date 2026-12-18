import { Component, signal, Type, viewChild } from '@angular/core';
import { StyleLoader } from '@atlasng/cdk';
import { RESIZE_OBSERVER } from '@atlasng/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, RenderComponentOptions, screen, waitFor, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideCookieBannerMessages } from './config';
import {
  CookieBanner,
  CookieBannerAction,
  CookieBannerContainer,
  CookieBannerContainerStyles,
  CookieBannerDescription,
  CookieBannerLogo,
  CookieBannerPrivacyPolicy,
  CookieBannerTitle,
} from './cookie-banner';

@Component({
  imports: [
    CookieBanner,
    CookieBannerLogo,
    CookieBannerTitle,
    CookieBannerDescription,
    CookieBannerPrivacyPolicy,
    CookieBannerAction,
  ],
  template: `
    <ang-cookie-banner data-testid="custom-cookie-banner" [closeOnClick]="bannerCloseOnClick" #banner>
      <img angCookieBannerLogo alt="Site logo" src="/logo.svg" />
      <ang-cookie-banner-title id="custom-title">Custom privacy title</ang-cookie-banner-title>
      <ang-cookie-banner-description>Custom cookie description</ang-cookie-banner-description>
      <a angCookieBannerPrivacyPolicy href="https://example.com/privacy" target="_blank">Privacy policy</a>
      <button angCookieBannerAction>Dismiss</button>
      <button angCookieBannerAction [closeOnClick]="false">Keep open</button>
    </ang-cookie-banner>
  `,
})
class CustomContentHost {
  readonly banner = viewChild.required(CookieBanner);
  bannerCloseOnClick = true;
}

@Component({
  imports: [CookieBanner, CookieBannerContainer],
  template: `
    <div angCookieBannerContainer data-testid="container">
      <ang-cookie-banner [opened]="opened()" />
    </div>
  `,
})
class CookieBannerContainerHost {
  readonly opened = signal(true);
}

describe('CookieBanner', () => {
  async function sharedSetup<T>(component: Type<T>, options?: RenderComponentOptions<T>) {
    const user = userEvent.setup();
    let resizeObserverCallback: ResizeObserverCallback | undefined;
    const resizeObserver = {
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    };
    class ResizeObserverMock {
      constructor(callback: ResizeObserverCallback) {
        resizeObserverCallback = callback;
        // eslint-disable-next-line no-constructor-return
        return resizeObserver;
      }
    }

    const result = await render(component, {
      ...options,
      providers: [
        ...(options?.providers ?? []),
        {
          provide: RESIZE_OBSERVER,
          useValue: ResizeObserverMock,
        },
      ],
    });
    return {
      ...result,
      user,
      resizeObserver,
      emitResize(blockSize: number): void {
        resizeObserverCallback?.(
          [
            {
              borderBoxSize: [{ blockSize }],
            } as unknown as ResizeObserverEntry,
          ],
          resizeObserver as unknown as ResizeObserver,
        );
      },
    };
  }

  async function setup(options?: RenderComponentOptions<CookieBanner>) {
    return await sharedSetup(CookieBanner, options);
  }

  async function setupCustomContent(options?: RenderComponentOptions<CustomContentHost>) {
    return await sharedSetup(CustomContentHost, options);
  }

  async function setupContainerHost(options?: RenderComponentOptions<CookieBannerContainerHost>) {
    return await sharedSetup(CookieBannerContainerHost, options);
  }
  it('renders default title, description, and action buttons', async () => {
    await setup();

    expect(screen.getByRole('heading', { name: 'Manage your privacy preferences' })).toBeVisible();
    expect(
      screen.getByText('Cookies and similar technologies are used to play videos and to improve this website.'),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Allow all' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Allow necessary only' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Customize' })).toBeVisible();
  });

  it('emits allowAll and closes when allow all is clicked', async () => {
    const click = vi.fn();
    const { user } = await setup({ on: { allowAll: click } });
    const bannerElement = screen
      .getByRole('region', { name: 'Manage your privacy preferences' })
      .closest('.ang-cookie-banner') as HTMLElement;

    await user.click(screen.getByRole('button', { name: 'Allow all' }));

    expect(click).toHaveBeenCalledOnce();
    await waitFor(() => expect(bannerElement).toHaveClass('ang-cookie-banner--closed'));
  });

  it('keeps the banner open when closeOnClick is disabled', async () => {
    const click = vi.fn();
    const { user } = await setup({ inputs: { closeOnClick: false }, on: { allowNecessary: click } });

    await user.click(screen.getByRole('button', { name: 'Allow necessary only' }));

    expect(click).toHaveBeenCalledOnce();
    expect(screen.getByRole('heading', { name: 'Manage your privacy preferences' })).toBeVisible();
  });

  it('emits customize when customize action is clicked', async () => {
    const click = vi.fn();
    const { user } = await setup({ inputs: { closeOnClick: false }, on: { customize: click } });

    await user.click(screen.getByRole('button', { name: 'Customize' }));

    expect(click).toHaveBeenCalledOnce();
  });

  it('does not render privacy policy content when none is projected', async () => {
    await setup();

    expect(screen.queryByRole('link', { name: /privacy policy/i })).not.toBeInTheDocument();
  });

  it('renders projected privacy policy content', async () => {
    await setupCustomContent();

    const link = screen.getByRole('link', { name: /privacy policy/i });
    expect(link).toHaveAttribute('href', 'https://example.com/privacy');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('uses projected title content and associates section aria-labelledby with the title id', async () => {
    await setupCustomContent();

    const section = screen.getByRole('region', { name: 'Custom privacy title' });

    expect(screen.getByText('Custom cookie description')).toBeVisible();
    expect(section).toHaveAttribute('aria-labelledby', 'custom-title');
  });

  it('describes the section with the default description', async () => {
    await setup();

    expect(screen.getByRole('region', { name: 'Manage your privacy preferences' })).toHaveAccessibleDescription(
      'Cookies and similar technologies are used to play videos and to improve this website.',
    );
  });

  it('describes the section with projected description content', async () => {
    await setupCustomContent();

    expect(screen.getByRole('region', { name: 'Custom privacy title' })).toHaveAccessibleDescription(
      'Custom cookie description',
    );
  });

  it('renders projected logo content', async () => {
    await setupCustomContent();

    expect(screen.getByRole('img', { name: 'Site logo' })).toBeVisible();
  });

  it('supports projected cookie banner actions with per-action close behavior', async () => {
    const user = userEvent.setup();
    await setupCustomContent();
    const bannerElement = screen.getByTestId('custom-cookie-banner');

    await user.click(screen.getByRole('button', { name: 'Keep open' }));
    expect(screen.getByText('Custom privacy title')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => expect(bannerElement).toHaveClass('ang-cookie-banner--closed'));
  });

  it('reopens the banner when open is called after close', async () => {
    const { fixture } = await setupCustomContent();
    const banner = fixture.componentInstance.banner();
    const bannerElement = screen.getByTestId('custom-cookie-banner');

    banner.close();
    fixture.detectChanges();

    await waitFor(() => expect(bannerElement).toHaveClass('ang-cookie-banner--closed'));

    banner.open();
    fixture.detectChanges();

    expect(bannerElement).toHaveClass('ang-cookie-banner--opened');
  });

  it('hides the banner as soon as it closes', async () => {
    const { user } = await setup();
    const bannerElement = screen
      .getByRole('region', { name: 'Manage your privacy preferences' })
      .closest('.ang-cookie-banner') as HTMLElement;

    await user.click(screen.getByRole('button', { name: 'Allow all' }));

    await waitFor(() => expect(bannerElement).not.toBeVisible());
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('can be anchored to a container component', async () => {
    await setupContainerHost();

    expect(screen.getByTestId('container')).toHaveClass('ang-cookie-banner--container');
    expect(document.body).not.toHaveClass('ang-cookie-banner--container');
  });

  it('loads the container styles once for several banners', async () => {
    const styleLoader = { load: vi.fn() };
    await render(
      `
        <div angCookieBannerContainer data-testid="first-container"><ang-cookie-banner /></div>
        <div angCookieBannerContainer data-testid="second-container"><ang-cookie-banner /></div>
      `,
      {
        imports: [CookieBanner, CookieBannerContainer],
        providers: [
          { provide: RESIZE_OBSERVER, useValue: null },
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
    expect(styleLoader.load).toHaveBeenCalledWith(CookieBannerContainerStyles);
    expect(screen.getByTestId('first-container')).toHaveClass('ang-cookie-banner--container');
    expect(screen.getByTestId('second-container')).toHaveClass('ang-cookie-banner--container');
    const styles = Array.from(document.head.querySelectorAll('style')).filter((style) =>
      style.textContent?.includes('.ang-cookie-banner--container:not(body)'),
    );
    expect(styles).toHaveLength(1);
  });

  it('hides a banner that is initially closed and reserves no spacing', async () => {
    const { fixture, emitResize } = await setupContainerHost({ componentProperties: { opened: signal(false) } });
    const container = screen.getByTestId('container');
    const bannerElement = within(container).getByRole('region', { hidden: true });

    emitResize(72);
    fixture.detectChanges();

    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(bannerElement).not.toBeVisible();
    await waitFor(() => expect(container).toHaveStyle({ '--_ang-cookie-banner-spacing': '0px' }));
    expect(container).not.toHaveClass('ang-cookie-banner--closed');
  });

  it('shows an initially closed banner when it is opened', async () => {
    const { fixture, emitResize } = await setupContainerHost({ componentProperties: { opened: signal(false) } });
    const container = screen.getByTestId('container');

    emitResize(72);
    fixture.componentInstance.opened.set(true);
    fixture.detectChanges();

    expect(screen.getByRole('region', { name: 'Manage your privacy preferences' })).toBeVisible();
    expect(container).toHaveClass('ang-cookie-banner--opened');
    await waitFor(() => expect(container).toHaveStyle({ '--_ang-cookie-banner-spacing': '72px' }));
  });

  it('works when ResizeObserver is not available', async () => {
    const user = userEvent.setup();
    const allowAll = vi.fn();

    await render(CookieBanner, {
      providers: [{ provide: RESIZE_OBSERVER, useValue: undefined }],
      on: { allowAll },
    });

    const bannerElement = screen
      .getByRole('region', { name: 'Manage your privacy preferences' })
      .closest('.ang-cookie-banner') as HTMLElement;

    await user.click(screen.getByRole('button', { name: 'Allow all' }));

    expect(allowAll).toHaveBeenCalledOnce();
    await waitFor(() => expect(bannerElement).toHaveClass('ang-cookie-banner--closed'));
  });

  it('updates container spacing when resize observer reports a new height', async () => {
    const { emitResize } = await setupContainerHost();
    const container = screen.getByTestId('container');

    emitResize(72);

    await waitFor(() => expect(container).toHaveStyle({ '--_ang-cookie-banner-spacing': '72px' }));
  });

  describe('messages', () => {
    it('uses the design-system messages', async () => {
      await setup({
        providers: [
          provideDesignSystemMessages({
            cookieBanner: {
              title: 'Datenschutzeinstellungen',
              description: 'Wir verwenden Cookies.',
              allowAllLabel: 'Alle erlauben',
              allowNecessaryLabel: 'Nur notwendige',
              customizeLabel: 'Anpassen',
            },
          }),
        ],
      });

      expect(screen.getByRole('region', { name: 'Datenschutzeinstellungen' })).toHaveAccessibleDescription(
        'Wir verwenden Cookies.',
      );
      expect(screen.getByRole('button', { name: 'Alle erlauben' })).toBeVisible();
      expect(screen.getByRole('button', { name: 'Nur notwendige' })).toBeVisible();
      expect(screen.getByRole('button', { name: 'Anpassen' })).toBeVisible();
    });

    it('prefers the cookie banner messages over the design-system messages', async () => {
      await setup({
        providers: [
          provideDesignSystemMessages({ cookieBanner: { allowAllLabel: 'Alle erlauben' } }),
          provideCookieBannerMessages({ allowAllLabel: 'Tout accepter' }),
        ],
      });

      expect(screen.getByRole('button', { name: 'Tout accepter' })).toBeVisible();
    });

    it('prefers the messages input over provided messages', async () => {
      await setup({
        inputs: { messages: { customizeLabel: 'Personnaliser' } },
        providers: [provideCookieBannerMessages({ customizeLabel: 'Anpassen' })],
      });

      expect(screen.getByRole('button', { name: 'Personnaliser' })).toBeVisible();
    });
  });
});
