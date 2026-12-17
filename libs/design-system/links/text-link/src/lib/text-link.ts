import { FocusMonitor, FocusOrigin } from '@angular/cdk/a11y';
import { Component, DestroyRef, ElementRef, inject, ViewEncapsulation } from '@angular/core';
import { TrackClick } from '@atlasng/analytics';

/**
 * Styles an anchor as an AtlasNG text link. Apply it as an attribute, `<a angTextLink>`.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'a[angTextLink]',
  templateUrl: './text-link.html',
  styleUrl: './text-link.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-text-link',
  },
  hostDirectives: [
    {
      directive: TrackClick,
      inputs: ['angTrackClick: angTrackTextLink', 'angTrackClickOptions: angTrackTextLinkOptions'],
    },
  ],
})
export class TextLink {
  /** Focus manager that moves focus and applies focus-origin classes to the host. */
  readonly #focusMonitor = inject(FocusMonitor);

  /** Native host anchor element. */
  readonly #element = inject(ElementRef).nativeElement as HTMLElement;

  /** Stops focus monitoring when the link is destroyed. */
  readonly #destroyRef = inject(DestroyRef);

  /** Monitors the host so its `cdk-*-focused` classes follow the focus origin. */
  constructor() {
    this.#focusMonitor.monitor(this.#element);
    this.#destroyRef.onDestroy(() => this.#focusMonitor.stopMonitoring(this.#element));
  }

  /**
   * Moves focus to the host anchor using the Angular CDK focus monitor.
   *
   * @param origin Focus origin to apply when moving focus.
   * @param options Optional focus options passed to the underlying focus call.
   */
  focus(origin: FocusOrigin = 'program', options?: FocusOptions): void {
    if (origin) {
      this.#focusMonitor.focusVia(this.#element, origin, options);
    } else {
      this.#element.focus(options);
    }
  }
}
