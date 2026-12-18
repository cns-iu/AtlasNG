import { EventEmitter, type Provider } from '@angular/core';
import { By } from '@angular/platform-browser';
import { YouTubePlayer as NgYouTubePlayer } from '@angular/youtube-player';
import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import {
  AnalyticsPermissions,
  AnalyticsPermissionsManager,
  AnalyticsPermissionsRequestHandler,
  provideAnalyticsPermissionsManagerConfig,
  provideAnalyticsPermissionsRequestHandler,
  provideInitialAnalyticsPermissions,
} from '@atlasng/analytics/permissions';
import { StyleLoader } from '@atlasng/cdk';
import { RESIZE_OBSERVER } from '@atlasng/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { ComponentInput, render, screen, waitFor } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { Subject } from 'rxjs';
import { provideYouTubePlayerMessages } from './config';
import {
  provideYouTubePlayerConfig,
  YouTubePlayer,
  YouTubePlayerEnableRequest,
  YouTubePlayerEnableRequestStyles,
} from './youtube-player';

describe('YouTubePlayer', () => {
  const permissionsConfig = provideAnalyticsPermissionsManagerConfig({
    changeEventName: false,
    storage: false,
    storageEvents: false,
  });

  async function setup(
    options: {
      enabled?: boolean;
      inputs?: ComponentInput<YouTubePlayer>;
      requestHandler?: AnalyticsPermissionsRequestHandler;
      resizeObserver?: boolean;
      providers?: Provider[];
    } = {},
  ) {
    const {
      enabled = false,
      inputs = {},
      requestHandler,
      resizeObserver: withResizeObserver = true,
      providers = [],
    } = options;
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

    const result = await render(YouTubePlayer, {
      inputs: {
        videoId: 'pzUFmDhQEO8',
        ...inputs,
      },
      providers: [
        provideInitialAnalyticsPermissions(enabled ? AnalyticsPermissions.FULL : AnalyticsPermissions.DEFAULT),
        permissionsConfig,
        ...(requestHandler ? [provideAnalyticsPermissionsRequestHandler(() => requestHandler)] : []),
        { provide: RESIZE_OBSERVER, useValue: withResizeObserver ? ResizeObserverMock : undefined },
        ...providers,
      ],
    });

    return {
      ...result,
      permissionsManager: result.fixture.debugElement.injector.get(AnalyticsPermissionsManager),
      user: userEvent.setup(),
      resizeObserver,
      async emitResize(inlineSize: number): Promise<void> {
        resizeObserverCallback?.(
          [{ contentBoxSize: [{ inlineSize }] } as unknown as ResizeObserverEntry],
          resizeObserver as unknown as ResizeObserver,
        );
        result.fixture.detectChanges();
        await result.fixture.whenStable();
      },
    };
  }

  function getFrame(): HTMLElement {
    return screen.getByRole('link', { name: 'Play video' }).closest('.ang-youtube-player--frame') as HTMLElement;
  }

  function getPlaceholder(): HTMLElement {
    return screen.getByRole('link', { name: 'Play video' }).closest('.ang-youtube-player-placeholder') as HTMLElement;
  }

  function getNgPlayer(fixture: Awaited<ReturnType<typeof setup>>['fixture']): NgYouTubePlayer {
    return fixture.debugElement.query(By.directive(NgYouTubePlayer)).componentInstance as NgYouTubePlayer;
  }

  it('renders the privacy-preserving placeholder when marketing permission is disabled', async () => {
    const { fixture } = await setup();

    expect(screen.getByRole('link', { name: 'Play video' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=pzUFmDhQEO8',
    );
    expect(screen.getByRole('button', { name: 'Enable cookies' })).toBeVisible();
    expect(fixture.debugElement.query(By.directive(NgYouTubePlayer))).toBeNull();
    expect(fixture.componentInstance.ngPlayer()).toBeUndefined();
  });

  it('grants marketing permission and loads the player when the default request button is clicked', async () => {
    const { fixture, permissionsManager, user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Enable cookies' }));

    expect(permissionsManager.permissions().isCategoryEnabled(AnalyticsEventCategory.Marketing)).toBe(true);
    expect(fixture.componentInstance.ngPlayer()).toBe(getNgPlayer(fixture));
    expect(screen.queryByRole('button', { name: 'Enable cookies' })).not.toBeInTheDocument();
  });

  it('requests marketing permission through the provided request handler', async () => {
    const decision = new Subject<AnalyticsPermissions | undefined>();
    const requestHandler = vi.fn(() => decision);
    const { fixture, user } = await setup({ requestHandler });

    await user.click(screen.getByRole('button', { name: 'Enable cookies' }));

    expect(requestHandler).toHaveBeenCalledWith(
      AnalyticsPermissions.DEFAULT.enableCategory(AnalyticsEventCategory.Marketing),
      [AnalyticsEventCategory.Marketing],
    );
    expect(fixture.componentInstance.ngPlayer()).toBeUndefined();

    decision.next(AnalyticsPermissions.FULL);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.ngPlayer()).toBe(getNgPlayer(fixture));
  });

  it('projects custom enable-request content instead of the default message', async () => {
    await render(
      `<ang-youtube-player videoId="pzUFmDhQEO8">
        <button angYouTubePlayerEnableRequest>Review privacy settings</button>
      </ang-youtube-player>`,
      {
        imports: [YouTubePlayer, YouTubePlayerEnableRequest],
        providers: [provideInitialAnalyticsPermissions(AnalyticsPermissions.DEFAULT), permissionsConfig],
      },
    );

    expect(screen.getByRole('button', { name: 'Review privacy settings' })).toHaveClass(
      'ang-youtube-player--enable-request',
    );
    expect(screen.queryByRole('button', { name: 'Enable cookies' })).not.toBeInTheDocument();
  });

  it('styles custom enable-request content projected into the player', async () => {
    await render(
      `<ang-youtube-player videoId="pzUFmDhQEO8">
        <p angYouTubePlayerEnableRequest>Review privacy settings</p>
      </ang-youtube-player>`,
      {
        imports: [YouTubePlayer, YouTubePlayerEnableRequest],
        providers: [provideInitialAnalyticsPermissions(AnalyticsPermissions.DEFAULT), permissionsConfig],
      },
    );

    expect(screen.getByText('Review privacy settings')).toHaveStyle({ marginTop: '8px' });
  });

  it('styles the default enable-request message', async () => {
    await setup();

    expect(screen.getByRole('button', { name: 'Enable cookies' }).parentElement).toHaveStyle({ marginTop: '8px' });
  });

  it('loads the enable-request styles once for several requests', async () => {
    const styleLoader = { load: vi.fn() };
    await render(
      `<ang-youtube-player videoId="pzUFmDhQEO8">
        <p angYouTubePlayerEnableRequest>First request</p>
      </ang-youtube-player>
      <ang-youtube-player videoId="pzUFmDhQEO8">
        <p angYouTubePlayerEnableRequest>Second request</p>
      </ang-youtube-player>
      <ang-youtube-player videoId="pzUFmDhQEO8" />`,
      {
        imports: [YouTubePlayer, YouTubePlayerEnableRequest],
        providers: [
          provideInitialAnalyticsPermissions(AnalyticsPermissions.DEFAULT),
          permissionsConfig,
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

    expect(styleLoader.load).toHaveBeenCalledTimes(3);
    expect(styleLoader.load).toHaveBeenCalledWith(YouTubePlayerEnableRequestStyles);
    const styles = Array.from(document.head.querySelectorAll('style')).filter((style) =>
      style.textContent?.includes('.ang-youtube-player--enable-request'),
    );
    expect(styles).toHaveLength(1);
  });

  it('uses global placeholder configuration when inputs are not provided', async () => {
    await render(YouTubePlayer, {
      inputs: { videoId: 'pzUFmDhQEO8' },
      providers: [
        provideInitialAnalyticsPermissions(AnalyticsPermissions.DEFAULT),
        permissionsConfig,
        provideYouTubePlayerConfig({
          disablePlaceholder: true,
          placeholderButtonLabel: 'Watch the example',
          placeholderImageQuality: 'high',
        }),
      ],
    });

    expect(screen.getByRole('link', { name: 'Watch the example' })).toBeVisible();
    expect(screen.getByRole('presentation')).toHaveAttribute(
      'src',
      'https://i.ytimg.com/vi/pzUFmDhQEO8/maxresdefault.jpg',
    );
  });

  it('renders and exposes the underlying player when marketing permission is enabled', async () => {
    const { fixture } = await setup({ enabled: true });
    const ngPlayer = getNgPlayer(fixture);

    expect(ngPlayer).toBeTruthy();
    expect(fixture.componentInstance.ngPlayer()).toBe(ngPlayer);
    expect(screen.queryByRole('button', { name: 'Enable cookies' })).not.toBeInTheDocument();
  });

  it('forwards inputs and merges player variable defaults into the underlying player', async () => {
    const { fixture } = await setup({
      enabled: true,
      inputs: {
        videoId: 'dQw4w9WgXcQ',
        width: 800,
        height: 450,
        startSeconds: 10,
        endSeconds: 45,
        suggestedQuality: 'hd720',
        playerVars: { autoplay: 1, rel: 1 },
        disablePlaceholder: true,
        messages: { placeholderButtonLabel: 'Play demo' },
        placeholderImageQuality: 'high',
      },
    });
    const ngPlayer = getNgPlayer(fixture);

    expect(ngPlayer.videoId).toBe('dQw4w9WgXcQ');
    expect(ngPlayer.width).toBe(800);
    expect(ngPlayer.height).toBe(450);
    expect(ngPlayer.startSeconds).toBe(10);
    expect(ngPlayer.endSeconds).toBe(45);
    expect(ngPlayer.suggestedQuality).toBe('hd720');
    expect(ngPlayer.playerVars).toEqual({ autoplay: 1, rel: 1 });
    expect(ngPlayer.disablePlaceholder).toBe(true);
    expect(ngPlayer.placeholderButtonLabel).toBe('Play demo');
    expect(ngPlayer.placeholderImageQuality).toBe('high');
    expect(ngPlayer.disableCookies).toBe(true);
    expect(ngPlayer.loadApi).toBe(true);
  });

  it('reacts to marketing permission changes', async () => {
    const { fixture, permissionsManager } = await setup();

    permissionsManager.setFullPermissions();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.ngPlayer()).toBe(getNgPlayer(fixture));

    permissionsManager.setDefaultPermissions();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.debugElement.query(By.directive(NgYouTubePlayer))).toBeNull();
    expect(fixture.componentInstance.ngPlayer()).toBeUndefined();
  });

  it('forwards events from the current underlying player', async () => {
    const ready = vi.fn();
    const { fixture } = await render(YouTubePlayer, {
      inputs: { videoId: 'pzUFmDhQEO8' },
      on: { ready },
      providers: [provideInitialAnalyticsPermissions(AnalyticsPermissions.FULL), permissionsConfig],
    });
    const ngPlayer = getNgPlayer(fixture);
    const event = { target: {} } as YT.PlayerEvent;

    (ngPlayer.ready as EventEmitter<YT.PlayerEvent>).emit(event);

    await waitFor(() => expect(ready).toHaveBeenCalledWith(event));
  });

  describe('sizing', () => {
    it('sizes the frame from width and height and keeps the enable request outside it', async () => {
      await setup({ inputs: { width: 800, height: 450 } });
      const frame = getFrame();

      expect(frame).toHaveStyle({ width: '800px', aspectRatio: '800 / 450' });
      expect(frame).not.toContainElement(screen.getByRole('button', { name: 'Enable cookies' }));
    });

    it('uses width and height before the frame is measured', async () => {
      const { resizeObserver } = await setup();

      expect(resizeObserver.observe).toHaveBeenCalledWith(getFrame());
      expect(getPlaceholder()).toHaveStyle({ width: '640px', height: '390px' });
    });

    it('uses width and height when ResizeObserver is unavailable', async () => {
      await setup({ resizeObserver: false });

      expect(getPlaceholder()).toHaveStyle({ width: '640px', height: '390px' });
    });

    it('shrinks the placeholder to a container narrower than width', async () => {
      const { emitResize } = await setup();

      await emitResize(321);

      expect(getPlaceholder()).toHaveStyle({ width: '321px', height: '195px' });
    });

    it('does not grow the placeholder past width in a wider container', async () => {
      const { emitResize } = await setup();

      await emitResize(1000);

      expect(getPlaceholder()).toHaveStyle({ width: '640px', height: '390px' });
    });

    it('passes the measured size to the underlying player', async () => {
      const { emitResize, fixture } = await setup({ enabled: true });

      await emitResize(320);

      expect(getNgPlayer(fixture).width).toBe(320);
      expect(getNgPlayer(fixture).height).toBe(195);

      await emitResize(1000);

      expect(getNgPlayer(fixture).width).toBe(640);
      expect(getNgPlayer(fixture).height).toBe(390);
    });

    it('stops measuring when destroyed', async () => {
      const { fixture, resizeObserver } = await setup();

      fixture.destroy();

      expect(resizeObserver.disconnect).toHaveBeenCalledOnce();
    });
  });

  describe('messages', () => {
    it('uses the design-system messages', async () => {
      await setup({
        providers: [
          provideDesignSystemMessages({
            youTubePlayer: {
              placeholderButtonLabel: 'Video abspielen',
              enableRequestPrefix: 'Um Videos anzusehen,',
              enableRequestButton: 'Cookies aktivieren',
              enableRequestSuffix: '',
            },
          }),
        ],
      });

      expect(screen.getByRole('link', { name: 'Video abspielen' })).toBeVisible();
      const button = screen.getByRole('button', { name: 'Cookies aktivieren' });
      expect(button.parentElement).toHaveTextContent(/^Um Videos anzusehen,\s*Cookies aktivieren$/);
    });

    it('prefers the YouTube player messages over the design-system messages', async () => {
      await setup({
        providers: [
          provideDesignSystemMessages({ youTubePlayer: { enableRequestButton: 'Cookies aktivieren' } }),
          provideYouTubePlayerMessages({ enableRequestButton: 'Activer les cookies' }),
        ],
      });

      expect(screen.getByRole('button', { name: 'Activer les cookies' })).toBeVisible();
    });

    it('prefers the messages input over the player configuration and provided messages', async () => {
      await setup({
        inputs: { messages: { placeholderButtonLabel: 'Lire la vidéo' } },
        providers: [
          provideYouTubePlayerConfig({ placeholderButtonLabel: 'Watch the example' }),
          provideYouTubePlayerMessages({ placeholderButtonLabel: 'Video abspielen' }),
        ],
      });

      expect(screen.getByRole('link', { name: 'Lire la vidéo' })).toBeVisible();
    });
  });
});
