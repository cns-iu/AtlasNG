import { computed, DestroyRef, inject, InjectionToken, Provider, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import { createConfigurationToken, LOCAL_STORAGE, SafeStorage, type, WINDOW } from '@atlasng/core';
import { Observable, of, Subscription, take } from 'rxjs';
import { AnalyticsPermissions } from './permissions';

/**
 * Configuration for {@link AnalyticsPermissionsManager}.
 */
export interface AnalyticsPermissionsManagerConfig {
  /**
   * Name of the custom browser event used to broadcast permission changes.
   * Set to `false` to disable custom-event synchronization.
   */
  changeEventName?: string | false;

  /**
   * Storage backend used for persistence.
   * Set to `false` to disable persistence.
   */
  storage?: Storage | false;

  /**
   * Storage key used when reading and writing permissions.
   */
  storageKey?: string;

  /**
   * Whether `storage` events should be observed for cross-tab synchronization.
   */
  storageEvents?: boolean;
}

/**
 * Where the current permissions of an {@link AnalyticsPermissionsManager} came from.
 *
 * - `'initial'`: no decision has been made; the initial permissions are active.
 * - `'storage'`: loaded from the configured storage backend.
 * - `'local'`: set through the manager in this browser context.
 * - `'external'`: received from another tab or application.
 */
export type AnalyticsPermissionsSource = 'initial' | 'storage' | 'local' | 'external';

/** Detail payload of the custom permissions change event. */
interface PermissionsChangeEventDetail {
  /** Serialized permissions. */
  permissions: string;
  /** Identifies the manager that dispatched the event. */
  sender: symbol;
}

/**
 * Checks whether a value is a {@link PermissionsChangeEventDetail}.
 *
 * @param value Value to check.
 * @returns `true` when the value has a string `permissions` and a symbol `sender`.
 */
function isPermissionsChangeEventDetail(value: unknown): value is PermissionsChangeEventDetail {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as PermissionsChangeEventDetail).permissions === 'string' &&
    typeof (value as PermissionsChangeEventDetail).sender === 'symbol'
  );
}

/** Permission manager configuration. */
const ANALYTICS_PERMISSIONS_CONFIG = createConfigurationToken({
  name: 'ANALYTICS_PERMISSIONS_CONFIG',
  config: type<AnalyticsPermissionsManagerConfig>(),
  defaults: () => ({
    changeEventName: 'atlasng:analytics:permissions-change',
    storage: inject(LOCAL_STORAGE) ?? false,
    storageKey: '__atlasng_analytics_permissions__',
    storageEvents: true,
  }),
});

/**
 * Provides configuration for {@link AnalyticsPermissionsManager}.
 *
 * @param config Partial manager configuration.
 * @returns Provider entry for the config token.
 */
export const provideAnalyticsPermissionsManagerConfig = ANALYTICS_PERMISSIONS_CONFIG.provide;

/**
 * Initial permissions for {@link AnalyticsPermissionsManager}.
 */
const INITIAL_ANALYTICS_PERMISSIONS = new InjectionToken<AnalyticsPermissions>('ANALYTICS_PERMISSIONS', {
  providedIn: 'root',
  factory: () => AnalyticsPermissions.DEFAULT,
});

/**
 * Provides initial permissions for {@link AnalyticsPermissionsManager}.
 *
 * @param permissions Initial permissions to set.
 * @returns Provider entry for the initial permissions.
 */
export function provideInitialAnalyticsPermissions(permissions: AnalyticsPermissions): Provider {
  return {
    provide: INITIAL_ANALYTICS_PERMISSIONS,
    useValue: permissions,
  };
}

/**
 * Asks the user to approve requested permissions, for example in a consent dialog.
 *
 * @param requested Current permissions with the requested categories enabled.
 * @param categories The requested categories, for example to point them out in the dialog.
 * @returns An observable whose first value is the user's decision, or `undefined` when the user dismisses the request.
 */
export type AnalyticsPermissionsRequestHandler = (
  requested: AnalyticsPermissions,
  categories: AnalyticsEventCategory[],
) => Observable<AnalyticsPermissions | undefined>;

/**
 * Handler used by {@link AnalyticsPermissionsManager.requestCategories}.
 * Grants the requested permissions directly unless an application provides its own handler.
 */
const ANALYTICS_PERMISSIONS_REQUEST_HANDLER = new InjectionToken<AnalyticsPermissionsRequestHandler>(
  'ANALYTICS_PERMISSIONS_REQUEST_HANDLER',
  {
    providedIn: 'root',
    factory: () => (requested) => of(requested),
  },
);

/**
 * Provides the handler {@link AnalyticsPermissionsManager.requestCategories} uses to ask the user for consent.
 * Add it to the application's root providers, where the manager is created.
 *
 * @param factory Creates the handler. Runs in an injection context.
 * @returns Provider entry for the request handler.
 */
export function provideAnalyticsPermissionsRequestHandler(factory: () => AnalyticsPermissionsRequestHandler): Provider {
  return {
    provide: ANALYTICS_PERMISSIONS_REQUEST_HANDLER,
    useFactory: factory,
  };
}

/**
 * Manages active analytics permissions.
 *
 * By default permissions are persisted to {@link localStorage} and
 * synchronized across browser contexts through storage and custom events.
 * This behavior can be customized through the manager configuration.
 */
@Service()
export class AnalyticsPermissionsManager {
  /** Resolved manager configuration with defaults applied. */
  readonly config = ANALYTICS_PERMISSIONS_CONFIG.inject();

  /** Window abstraction used for browser event wiring, or `undefined` when no window is available. */
  readonly #window = inject(WINDOW);

  /** Error-safe adapter for the configured storage backend. */
  readonly #storage = new SafeStorage(this.config.storage || undefined);

  /** Permissions used until a decision is loaded or made, and after a stored decision is removed. */
  readonly #initialPermissions = inject(INITIAL_ANALYTICS_PERMISSIONS);

  /**
   * Writable permission state signal.
   * Compares values with {@link AnalyticsPermissions.equals} so equal updates don't notify consumers.
   */
  readonly #permissions = signal(this.#initialPermissions, { equal: (a, b) => a.equals(b) });

  /** Writable permissions source signal. */
  readonly #permissionsSource = signal<AnalyticsPermissionsSource>('initial');

  /** Identifies change events dispatched by this manager so it can ignore its own broadcasts. */
  readonly #sender = Symbol('AnalyticsPermissionsManager');

  /** Destroy hook used to remove browser listeners and cancel a pending permissions request. */
  readonly #destroyRef = inject(DestroyRef);

  /** Asks the user to approve the permissions passed to {@link requestCategories}. */
  readonly #requestHandler = inject(ANALYTICS_PERMISSIONS_REQUEST_HANDLER);

  /** Subscription to the request started by {@link requestCategories}, cleared once it settles. */
  #pendingRequest?: Subscription | undefined;

  /** Current permissions. */
  readonly permissions = this.#permissions.asReadonly();

  /**
   * Where the current permissions came from.
   *
   * Returns to `'initial'` when the stored decision is removed in another tab.
   */
  readonly permissionsSource = this.#permissionsSource.asReadonly();

  /**
   * Whether the user has made a consent decision, i.e. {@link permissionsSource} is not `'initial'`.
   * Use it to decide whether to show a cookie banner.
   */
  readonly hasDecision = computed(() => this.#permissionsSource() !== 'initial');

  /** Initializes event listeners and attempts initial storage sync. */
  constructor() {
    this.#initializePermissionsChangeListeners();
    this.syncFromStorage(false);
  }

  /**
   * Sets the active permissions and broadcast the change.
   *
   * @param permissions Permissions to set.
   */
  setPermissions(permissions: AnalyticsPermissions): void {
    this.updatePermissions(() => permissions);
  }

  /** Sets the default permissions preset. */
  setDefaultPermissions(): void {
    this.setPermissions(AnalyticsPermissions.DEFAULT);
  }

  /** Sets the full permissions preset. */
  setFullPermissions(): void {
    this.setPermissions(AnalyticsPermissions.FULL);
  }

  /**
   * Updates the active permissions through a callback and broadcasts the change.
   * Before the first decision, the result is recorded as a decision even when it equals the current permissions,
   * so choosing the defaults (for example "necessary only") is persisted too. After that, unchanged results are ignored.
   *
   * @param updater Callback that receives the current permissions and returns the new permissions.
   */
  updatePermissions(updater: (permissions: AnalyticsPermissions) => AnalyticsPermissions): void {
    const permissions = this.#permissions();
    const newPermissions = updater(permissions);
    if (newPermissions.equals(permissions) && this.hasDecision()) {
      return;
    }

    this.#permissions.set(newPermissions);
    this.#permissionsSource.set('local');
    this.#broadcastPermissionsChange();
    this.syncToStorage();
  }

  /**
   * Asks the user to enable the given categories through the provided request handler, and applies the decision.
   * Without a handler, the categories are enabled directly. A dismissed request leaves the permissions unchanged.
   *
   * Only the handler's first value is used. Calls made while an earlier request is pending are ignored,
   * so repeated clicks don't open a second dialog.
   *
   * @param categories Categories to request.
   */
  requestCategories(...categories: AnalyticsEventCategory[]): void {
    if (this.#pendingRequest) {
      return;
    }

    const requested = categories.reduce(
      (permissions, category) => permissions.enableCategory(category),
      this.#permissions(),
    );
    const request = this.#requestHandler(requested, categories)
      .pipe(take(1), takeUntilDestroyed(this.#destroyRef))
      .subscribe((permissions) => {
        if (permissions) {
          this.setPermissions(permissions);
        }
      });

    // Teardowns added to a closed subscription run immediately, so this also clears a request that settled synchronously
    this.#pendingRequest = request;
    request.add(() => (this.#pendingRequest = undefined));
  }

  /**
   * Persists current permissions to the configured storage backend.
   *
   * @returns `true` when permissions were written, otherwise `false`.
   */
  syncToStorage(): boolean {
    return this.#storage.setItem(this.config.storageKey, JSON.stringify(this.permissions()));
  }

  /**
   * Reads permissions from storage and applies them when valid.
   *
   * @param broadcastChange Whether to broadcast the applied change.
   * @returns `true` when permissions were loaded and applied, otherwise `false`.
   */
  syncFromStorage(broadcastChange = true): boolean {
    const storedPermissions = this.#storage.getItem(this.config.storageKey);
    const newPermissions = AnalyticsPermissions.tryFromJSON(storedPermissions ?? '');
    if (!newPermissions) {
      return false;
    }

    this.#permissions.set(newPermissions);
    this.#permissionsSource.set('storage');
    if (broadcastChange) {
      this.#broadcastPermissionsChange();
    }

    return true;
  }

  /** Registers and tears down browser listeners for permission synchronization. Does nothing without a window. */
  #initializePermissionsChangeListeners(): void {
    const window = this.#window;
    if (!window) {
      return;
    }

    const { changeEventName, storage, storageEvents } = this.config;
    const handler = this.#onPermissionsChange.bind(this);
    const destroyRef = this.#destroyRef;

    if (changeEventName) {
      window.addEventListener(changeEventName, handler);
      destroyRef.onDestroy(() => window.removeEventListener(changeEventName, handler));
    }

    if (storage && storageEvents) {
      window.addEventListener('storage', handler);
      destroyRef.onDestroy(() => window.removeEventListener('storage', handler));
    }
  }

  /** Broadcasts the current permissions through the configured custom event. Does nothing without a window. */
  #broadcastPermissionsChange(): void {
    const { changeEventName } = this.config;
    if (!changeEventName || !this.#window) {
      return;
    }

    const detail: PermissionsChangeEventDetail = {
      permissions: JSON.stringify(this.permissions()),
      sender: this.#sender,
    };
    const event = new CustomEvent(changeEventName, { detail });
    this.#window.dispatchEvent(event);
  }

  /**
   * Handles incoming storage/custom events and updates local permissions when possible.
   *
   * @param event Browser event carrying potential permission data.
   */
  #onPermissionsChange(event: Event): void {
    let value: unknown;
    if (event instanceof StorageEvent) {
      const { storage, storageKey } = this.config;
      // A null key means the whole storage area was cleared
      if (event.storageArea !== storage || (event.key !== null && event.key !== storageKey)) {
        return;
      } else if (event.newValue === null) {
        this.#resetDecision();
        return;
      }

      value = event.newValue;
    } else if (event instanceof CustomEvent && isPermissionsChangeEventDetail(event.detail)) {
      if (event.detail.sender === this.#sender) {
        return;
      }

      value = event.detail.permissions;
    }

    const newPermissions = typeof value === 'string' && AnalyticsPermissions.tryFromJSON(value, this.#permissions());
    if (newPermissions) {
      this.#permissions.set(newPermissions);
      this.#permissionsSource.set('external');
    }
  }

  /** Restores the initial permissions after the stored decision was removed in another browser context. */
  #resetDecision(): void {
    this.#permissions.set(this.#initialPermissions);
    this.#permissionsSource.set('initial');
  }
}
