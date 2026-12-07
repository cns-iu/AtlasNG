import { TestBed } from '@angular/core/testing';
import { CoreEvents } from '@atlasng/analytics/events';
import { AnalyticsPermissions, provideInitialAnalyticsPermissions } from '@atlasng/analytics/permissions';
import { Analytics } from './analytics';
import { injectTrackEvent } from './inject-track-event';
import { provideAnalytics, withCustomBackend, withPermissionsConfig } from './provider';
import { EVENT_SCOPE } from './scope';

describe('injectTrackEvent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  function setup() {
    const trackEvent = vi.fn(() => Promise.resolve());
    TestBed.configureTestingModule({
      providers: [
        { provide: Analytics, useValue: { trackEvent } },
        { provide: EVENT_SCOPE, useValue: { name: () => 'scope', path: () => 'root.scope', parentScope: null } },
      ],
    });

    const track = TestBed.runInInjectionContext(() => injectTrackEvent());
    return { track, trackEvent };
  }

  it('should require an injection context', () => {
    expect(() => injectTrackEvent()).toThrow();
  });

  it('should track events with the scope path', () => {
    const { track, trackEvent } = setup();

    track(CoreEvents.Change, { trigger: 'selectionChange', path: 'ignored' }, { source: 'test' });

    expect(trackEvent).toHaveBeenCalledWith(
      CoreEvents.Change,
      { trigger: 'selectionChange', path: 'root.scope' },
      { source: 'test' },
    );
  });

  it('should not cause an unhandled rejection when the backend rejects', async () => {
    const trackError = new Error('Cyclic object value');
    const backendTrack = vi.fn().mockRejectedValue(trackError);
    TestBed.configureTestingModule({
      providers: [
        provideAnalytics(
          {},
          withCustomBackend(() => ({ page: vi.fn().mockResolvedValue(undefined), track: backendTrack })),
          withPermissionsConfig({ storage: false, changeEventName: false, storageEvents: false }),
        ),
        provideInitialAnalyticsPermissions(AnalyticsPermissions.FULL),
        { provide: EVENT_SCOPE, useValue: { name: () => 'scope', path: () => 'root.scope', parentScope: null } },
      ],
    });
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const track = TestBed.runInInjectionContext(() => injectTrackEvent());

    track(CoreEvents.Click, {});

    await vi.waitFor(() =>
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to track analytics event', CoreEvents.Click, trackError),
    );
    expect(backendTrack).toHaveBeenCalledWith(CoreEvents.Click, { path: 'root.scope' }, undefined);
  });
});
