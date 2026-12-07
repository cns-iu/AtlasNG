import { DOCUMENT, inject, InjectionToken, PLATFORM_ID } from '@angular/core';
import { isStorageAvailable, SafeStorage } from './utils/storage';

/**
 * Re-export of Angular's platform-agnostic document token.
 */
export { DOCUMENT };

/**
 * Platform ID of the browser platform, matching what `isPlatformBrowser` from `@angular/common` checks.
 * Inlined so that this package does not depend on `@angular/common`.
 */
const PLATFORM_BROWSER_ID = 'browser';

/**
 * Resolves a web storage when running in the browser and the storage is usable.
 *
 * @param getStorage Reads the storage from the window; may throw when access is denied
 * @returns The storage, or `undefined` outside the browser platform, without a window, or when the storage is unusable
 */
function injectStorage(getStorage: (window: Window) => Storage): Storage | undefined {
  if (inject(PLATFORM_ID) !== PLATFORM_BROWSER_ID) {
    return undefined;
  }

  const window = inject(WINDOW);
  if (!window) {
    return undefined;
  }

  const get = () => getStorage(window);
  return isStorageAvailable(get) ? get() : undefined;
}

/**
 * Injection token for the global {@link Window} object, when available.
 *
 * Resolves to `DOCUMENT.defaultView`, falling back to the global `window`, and to `undefined`
 * when neither is available, for example during server-side rendering.
 */
export const WINDOW = new InjectionToken<(Window & typeof globalThis) | undefined>('WINDOW', {
  providedIn: 'root',
  factory: () => {
    const document = inject(DOCUMENT);
    if (document.defaultView) {
      return document.defaultView;
    } else if (typeof window !== 'undefined') {
      return window;
    }

    return undefined;
  },
});

/**
 * Injection token for the current {@link Location} object, when available.
 *
 * Resolves to `DOCUMENT.location`, falling back to the location of {@link WINDOW}, and to `undefined`
 * when neither is available, for example during server-side rendering.
 */
export const LOCATION = new InjectionToken<Location | undefined>('LOCATION', {
  providedIn: 'root',
  factory: () => inject(DOCUMENT).location ?? inject(WINDOW)?.location ?? undefined,
});

/**
 * Injection token for the browser {@link CustomElementRegistry}, when available.
 *
 * Resolves to `undefined` when no window is available, for example during server-side rendering.
 */
export const CUSTOM_ELEMENT_REGISTRY = new InjectionToken<CustomElementRegistry | undefined>(
  'CUSTOM_ELEMENT_REGISTRY',
  {
    providedIn: 'root',
    factory: () => {
      const window = inject(WINDOW);
      if (typeof window?.customElements === 'object') {
        return window.customElements;
      }

      return undefined;
    },
  },
);

/**
 * Injection token for the browser {@link Navigation} API, when available.
 *
 * Resolves to `undefined` when no window is available or the browser does not support the Navigation API.
 */
export const NAVIGATION = new InjectionToken<Navigation | undefined>('NAVIGATION', {
  providedIn: 'root',
  factory: () => {
    const window = inject(WINDOW);
    if (typeof window?.navigation === 'object' && window.navigation !== null) {
      return window.navigation;
    }

    return undefined;
  },
});

/**
 * Injection token for the browser {@link ResizeObserver} API, when available.
 *
 * Resolves to `undefined` when no window is available, for example during server-side rendering.
 */
export const RESIZE_OBSERVER = new InjectionToken<typeof ResizeObserver | undefined>('RESIZE_OBSERVER', {
  providedIn: 'root',
  factory: () => {
    const window = inject(WINDOW);
    if (typeof window?.ResizeObserver === 'function') {
      return window.ResizeObserver;
    }

    return undefined;
  },
});

/**
 * Injection token for the browser {@link localStorage} API, when available.
 *
 * Resolves to `undefined` when not running on the browser platform (for example during server-side rendering),
 * when no window is available, or when the storage is unusable, for example because access is denied.
 */
export const LOCAL_STORAGE = new InjectionToken<Storage | undefined>('LOCAL_STORAGE', {
  providedIn: 'root',
  factory: () => injectStorage((window) => window.localStorage),
});

/**
 * Injection token for the browser {@link sessionStorage} API, when available.
 *
 * Resolves to `undefined` when not running on the browser platform (for example during server-side rendering),
 * when no window is available, or when the storage is unusable, for example because access is denied.
 */
export const SESSION_STORAGE = new InjectionToken<Storage | undefined>('SESSION_STORAGE', {
  providedIn: 'root',
  factory: () => injectStorage((window) => window.sessionStorage),
});

/**
 * Injection token for a {@link SafeStorage} wrapping {@link LOCAL_STORAGE}.
 *
 * Always resolves to an adapter; when local storage is unavailable, its reads return empty results and its writes fail.
 */
export const SAFE_LOCAL_STORAGE = new InjectionToken<SafeStorage>('SAFE_LOCAL_STORAGE', {
  providedIn: 'root',
  factory: () => new SafeStorage(inject(LOCAL_STORAGE)),
});

/**
 * Injection token for a {@link SafeStorage} wrapping {@link SESSION_STORAGE}.
 *
 * Always resolves to an adapter; when session storage is unavailable, its reads return empty results and its writes fail.
 */
export const SAFE_SESSION_STORAGE = new InjectionToken<SafeStorage>('SAFE_SESSION_STORAGE', {
  providedIn: 'root',
  factory: () => new SafeStorage(inject(SESSION_STORAGE)),
});
