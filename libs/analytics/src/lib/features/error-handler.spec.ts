import { TestBed } from '@angular/core/testing';
import { AnalyticsPermissions, provideInitialAnalyticsPermissions } from '@atlasng/analytics/permissions';
import { Analytics } from '../analytics';
import { provideAnalytics, withCustomBackend, withPermissionsConfig } from '../provider';
import { AnalyticsErrorHandler } from './error-handler';
import { CoreEvents } from '@atlasng/analytics/events';

describe('AnalyticsErrorHandler', () => {
  const error = new Error('Test error');

  function runWithProdMode<T>(callback: () => T): T {
    const global = globalThis as Record<string, unknown>;
    const originalNgDevMode = global['ngDevMode'];
    global['ngDevMode'] = false;
    try {
      return callback();
    } finally {
      global['ngDevMode'] = originalNgDevMode;
    }
  }

  function setup() {
    const analytics = TestBed.inject(Analytics);
    const handler = TestBed.inject(AnalyticsErrorHandler);
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const logEventSpy = vi.spyOn(analytics, 'trackEvent').mockImplementation(() => Promise.resolve());

    return { handler, consoleErrorSpy, logEventSpy };
  }

  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  it('should log unhandled errors to the console in development mode', () => {
    const { handler, consoleErrorSpy } = setup();
    handler.handleError(error);

    expect(consoleErrorSpy).toHaveBeenCalledWith('Unhandled error', error);
  });

  it('should not log unhandled errors to the console in production mode', () => {
    const { handler, consoleErrorSpy } = setup();

    runWithProdMode(() => {
      handler.handleError(error);

      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  it('should log unhandled errors as analytics events', () => {
    const { handler, logEventSpy } = setup();
    handler.handleError(error);

    expect(logEventSpy).toHaveBeenCalledWith(CoreEvents.Error, {
      message: 'Unhandled error',
      reason: error,
    });
  });

  it('should not cause an unhandled rejection when the backend rejects', async () => {
    const trackError = new Error('Cyclic object value');
    const track = vi.fn().mockRejectedValue(trackError);
    TestBed.configureTestingModule({
      providers: [
        provideAnalytics(
          {},
          withCustomBackend(() => ({ page: vi.fn().mockResolvedValue(undefined), track })),
          withPermissionsConfig({ storage: false, changeEventName: false, storageEvents: false }),
        ),
        provideInitialAnalyticsPermissions(AnalyticsPermissions.FULL),
      ],
    });
    const handler = TestBed.inject(AnalyticsErrorHandler);
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    handler.handleError(error);

    await vi.waitFor(() =>
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to track analytics event', CoreEvents.Error, trackError),
    );
    expect(track).toHaveBeenCalledTimes(1);
  });
});
