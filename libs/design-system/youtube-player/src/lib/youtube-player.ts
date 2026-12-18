import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  Provider,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import { YouTubePlayer as NgYouTubePlayer, YOUTUBE_PLAYER_CONFIG, YouTubePlayerConfig } from '@angular/youtube-player';
import { EventScope, provideEventScope, TrackClick } from '@atlasng/analytics';
import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import { AnalyticsPermissionsManager } from '@atlasng/analytics/permissions';
import { StyleLoader } from '@atlasng/cdk';
import { injectMessages, RESIZE_OBSERVER, type PartialMessages } from '@atlasng/core';
import { EMPTY, Observable, switchMap } from 'rxjs';
import { ConditionalKeys } from 'type-fest';
import { YOUTUBE_PLAYER_MESSAGES, type YouTubePlayerMessages } from './config';
import { YouTubePlayerPlaceholder } from './placeholder/youtube-player-placeholder';

/** Output names exposed by Angular's YouTube player as observables. */
type NgYouTubePlayerOutputs = ConditionalKeys<NgYouTubePlayer, Observable<unknown>>;

/** Default player width in pixels. */
const DEFAULT_PLAYER_WIDTH = 640;

/** Default player height in pixels. */
const DEFAULT_PLAYER_HEIGHT = 390;

/** Player parameters applied before consumer-provided overrides. */
const DEFAULT_PLAYER_VARS: YT.PlayerVars = {
  rel: 0,
};

/**
 * Provides the configuration used by this component and Angular's underlying YouTube player.
 *
 * @param config Default YouTube player configuration.
 * @returns A provider for {@link YOUTUBE_PLAYER_CONFIG}.
 */
export function provideYouTubePlayerConfig(config: YouTubePlayerConfig): Provider {
  return {
    provide: YOUTUBE_PLAYER_CONFIG,
    useValue: config,
  };
}

/**
 * Style-only component that adds the global enable-request rules once per application, so they also apply to
 * content projected into {@link YouTubePlayer}. Loaded by {@link YouTubePlayerEnableRequest} through the
 * {@link StyleLoader}.
 */
@Component({
  selector: 'ang-youtube-player-enable-request-styles',
  template: '',
  styleUrl: './youtube-player-enable-request.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class YouTubePlayerEnableRequestStyles {}

/**
 * Marks custom content to display beneath the disabled YouTube player placeholder.
 *
 * Project marked content into {@link YouTubePlayer} to replace its default enable-request
 * message. The consumer owns the custom content's interaction. To use the same consent flow as the
 * default button, call `AnalyticsPermissionsManager.requestCategories(AnalyticsEventCategory.Marketing)`.
 */
@Directive({
  selector: '[angYouTubePlayerEnableRequest]',
  host: { class: 'ang-youtube-player--enable-request' },
})
export class YouTubePlayerEnableRequest {
  /** Loads the enable-request styles. */
  constructor() {
    inject(StyleLoader).load(YouTubePlayerEnableRequestStyles);
  }
}

/**
 * Displays a permission-aware wrapper around Angular's YouTube player.
 *
 * The underlying player is rendered only when marketing permission is enabled. Otherwise, the
 * component displays a privacy-preserving placeholder that links to the video on YouTube and an
 * enable-request area beneath it. The default area's button requests marketing permission through
 * `AnalyticsPermissionsManager.requestCategories()`, which opens the application's consent dialog
 * when one is provided and otherwise grants the permission directly. Consumers can replace that area
 * with content marked by {@link YouTubePlayerEnableRequest}. Localize the default text with
 * `provideYouTubePlayerMessages`, `provideDesignSystemMessages`, or the `messages` input.
 *
 * `width` and `height` set the largest size and the aspect ratio. In containers narrower than
 * `width`, the player and placeholder shrink to the container's width and keep the aspect ratio.
 *
 * The current Angular player instance is exposed through {@link YouTubePlayer.ngPlayer}. Once the
 * player has been rendered, use `ngPlayer()` to access APIs such as `playVideo()`, `pauseVideo()`,
 * `seekTo()`, and the other methods provided by Angular's `YouTubePlayer` component.
 *
 * @see https://angular.dev/api/youtube-player/YouTubePlayer
 */
@Component({
  selector: 'ang-youtube-player',
  imports: [NgYouTubePlayer, YouTubePlayerPlaceholder, YouTubePlayerEnableRequest, EventScope, TrackClick],
  templateUrl: './youtube-player.html',
  styleUrl: './youtube-player.scss',
  providers: [provideEventScope('youtube-player')],
  host: { class: 'ang-youtube-player' },
})
export class YouTubePlayer {
  /** YouTube video ID to load or link to. */
  readonly videoId = input.required<string>();

  /** Largest player and placeholder width in pixels. Also sets the aspect ratio with {@link height}. */
  readonly width = input(DEFAULT_PLAYER_WIDTH);

  /** Largest player and placeholder height in pixels. Also sets the aspect ratio with {@link width}. */
  readonly height = input(DEFAULT_PLAYER_HEIGHT);

  /** Time, in seconds, at which playback should begin. */
  readonly startSeconds = input<number>();

  /** Time, in seconds, at which playback should stop. */
  readonly endSeconds = input<number>();

  /** Suggested playback quality passed to the underlying player. */
  readonly suggestedQuality = input<YT.SuggestedVideoQuality>();

  /** YouTube IFrame Player API parameters merged over the component defaults. */
  readonly playerVars = input<YT.PlayerVars>();

  /** Optional global defaults supplied through {@link YOUTUBE_PLAYER_CONFIG}. */
  readonly #config = inject(YOUTUBE_PLAYER_CONFIG, { optional: true });

  /** Whether Angular's built-in placeholder should be disabled after the player is enabled. */
  readonly disablePlaceholder = input(this.#config?.disablePlaceholder ?? false);

  /** Thumbnail quality used by the disabled and enabled player placeholders. */
  readonly placeholderImageQuality = input(this.#config?.placeholderImageQuality ?? 'standard');

  /**
   * Text of this player. Takes precedence over the `placeholderButtonLabel` of {@link YOUTUBE_PLAYER_CONFIG} and
   * provided messages.
   */
  readonly messages = input<PartialMessages<YouTubePlayerMessages>>({});

  /**
   * Resolved text. The placeholder button label resolves from the `messages` input, the `placeholderButtonLabel` of
   * {@link YOUTUBE_PLAYER_CONFIG}, and then provided messages.
   */
  protected readonly resolvedMessages = injectMessages(YOUTUBE_PLAYER_MESSAGES, {
    overrides: () => ({
      ...this.messages(),
      placeholderButtonLabel: this.messages().placeholderButtonLabel ?? this.#config?.placeholderButtonLabel,
    }),
  });

  /**
   * Current underlying Angular YouTube player instance.
   *
   * The signal is `undefined` while marketing permission is disabled and before the player view
   * has initialized. Once available, call `ngPlayer()` to invoke player methods directly.
   */
  readonly ngPlayer = viewChild(NgYouTubePlayer);

  /** Observable form of {@link ngPlayer}, used to attach output forwarding lazily. */
  readonly #ngPlayer$ = toObservable(this.ngPlayer);

  /** Emits when the underlying YouTube player is initialized and ready to receive commands. */
  readonly ready = outputFromObservable<YT.PlayerEvent>(this.#getLazyOutputForwarding('ready'));

  /** Emits when the underlying player's playback state changes. */
  readonly stateChange = outputFromObservable<YT.OnStateChangeEvent>(this.#getLazyOutputForwarding('stateChange'));

  /** Emits when the underlying player reports an error. */
  readonly error = outputFromObservable<YT.OnErrorEvent>(this.#getLazyOutputForwarding('error'));

  /** Emits when the underlying player's API changes. */
  readonly apiChange = outputFromObservable<YT.PlayerEvent>(this.#getLazyOutputForwarding('apiChange'));

  /** Emits when the underlying player's playback quality changes. */
  readonly playbackQualityChange = outputFromObservable<YT.OnPlaybackQualityChangeEvent>(
    this.#getLazyOutputForwarding('playbackQualityChange'),
  );

  /** Emits when the underlying player's playback rate changes. */
  readonly playbackRateChange = outputFromObservable<YT.OnPlaybackRateChangeEvent>(
    this.#getLazyOutputForwarding('playbackRateChange'),
  );

  /** YouTube player parameters with component defaults applied before consumer overrides. */
  protected readonly playerVarsWithDefaults = computed(() => ({
    ...DEFAULT_PLAYER_VARS,
    ...this.playerVars(),
  }));

  /** Frame that holds the player or placeholder and is capped at the container's width. */
  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');

  /** Most recently measured frame width in pixels, or `undefined` before the first measurement. */
  readonly #measuredWidth = signal<number | undefined>(undefined);

  /**
   * Player and placeholder size in pixels.
   *
   * Falls back to `width` × `height` before the frame is measured, for example during server-side
   * rendering. Otherwise uses the measured frame width, capped at `width`, with the height derived
   * from the `width` / `height` aspect ratio.
   */
  protected readonly size = computed(() => {
    const maxWidth = this.width();
    const maxHeight = this.height();
    const width = Math.min(this.#measuredWidth() ?? maxWidth, maxWidth);
    if (width === maxWidth) {
      return { width: maxWidth, height: maxHeight };
    }

    return { width: Math.floor(width), height: Math.floor((width * maxHeight) / maxWidth) };
  });

  /** Permission manager used to determine whether the embedded player may be rendered. */
  readonly #permissionsManager = inject(AnalyticsPermissionsManager);

  /** Whether marketing permission currently allows the embedded YouTube player. */
  protected readonly enabled = computed(() => {
    const permissions = this.#permissionsManager.permissions();
    return permissions.isCategoryEnabled(AnalyticsEventCategory.Marketing);
  });

  /** Starts measuring the frame once it has rendered. */
  constructor() {
    const ResizeObserver = inject(RESIZE_OBSERVER);
    const destroyRef = inject(DestroyRef);

    if (ResizeObserver) {
      afterNextRender(() => {
        const resizeObserver = new ResizeObserver((entries) => {
          this.#measuredWidth.set(entries[0].contentBoxSize[0].inlineSize);
        });

        resizeObserver.observe(this.frame().nativeElement);
        destroyRef.onDestroy(() => resizeObserver.disconnect());
      });
    }
  }

  /** Requests marketing permission from the default enable-request button. The player loads once it's granted. */
  protected requestMarketing(): void {
    this.#permissionsManager.requestCategories(AnalyticsEventCategory.Marketing);
  }

  /**
   * Forwards an output from whichever underlying player instance is currently rendered.
   *
   * The returned observable remains silent while the permission-gated player is absent and
   * switches to the selected output when an instance becomes available.
   *
   * @param outputName Name of the Angular YouTube player output to forward.
   * @returns The selected output observable with its original event type.
   */
  #getLazyOutputForwarding<K extends NgYouTubePlayerOutputs>(outputName: K): NgYouTubePlayer[K] {
    return this.#ngPlayer$.pipe(switchMap((player) => player?.[outputName] ?? EMPTY)) as NgYouTubePlayer[K];
  }
}
