import { booleanAttribute, Component, computed, DOCUMENT, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { injectMessages } from '@atlasng/core';
import { SKIP_LINK_MESSAGES, type SkipLinkMessages } from './config';
import { SkipLinkTargetRegistry } from './skip-link-target';

/**
 * Removes a leading `#` from an id, so fragment-style values such as `#main` work too.
 *
 * @param value Id, with or without a leading `#`.
 * @returns The id without a leading `#`.
 */
function stripLeadingHash(value: string | undefined): string | undefined {
  return value?.replace(/^#/, '');
}

/**
 * Link that lets keyboard and assistive technology users skip straight to the page's main content.
 * It is hidden until it receives focus.
 *
 * The link goes to the element whose id is {@link SkipLink.anchorId} or, without one, to the page's
 * {@link SkipLinkTarget}. Activating it moves focus to that element and scrolls it into view,
 * without leaving the current route. With neither, the link is disabled. Localize the label with
 * `provideSkipLinkMessages`, `provideDesignSystemMessages`, or the `messages` input.
 */
@Component({
  selector: 'ang-skip-link',
  imports: [MatButtonModule, MatIconModule, TrackClick],
  templateUrl: './skip-link.html',
  styleUrl: './skip-link.scss',
  providers: [provideEventScope('skip-link')],
  host: {
    class: 'ang-skip-link',
  },
})
export class SkipLink {
  /**
   * Id of the element to skip to, with or without a leading `#`. Takes precedence over the page's
   * {@link SkipLinkTarget}.
   */
  readonly anchorId = input<string | undefined, string | undefined>(undefined, { transform: stripLeadingHash });

  /**
   * Label for the link. Takes precedence over the `label` message while set.
   *
   * @deprecated Use the `messages` input or `provideSkipLinkMessages`.
   */
  readonly label = input<string>();

  /** Disables the link, even when it has a target. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Text of this skip link. Takes precedence over provided messages. */
  readonly messages = input<Partial<SkipLinkMessages>>({});

  /** Resolved text. The deprecated `label` input takes precedence over the `label` message while set. */
  protected readonly resolvedMessages = injectMessages(SKIP_LINK_MESSAGES, {
    overrides: () => ({ ...this.messages(), label: this.label() ?? this.messages().label }),
  });

  /** Id of the element the link goes to, or `undefined` when there is none. */
  protected readonly targetId = computed(() => this.anchorId() || this.#targets.first()?.id);

  /** Whether the link is disabled, either by {@link SkipLink.disabled} or because it has no target. */
  protected readonly resolvedDisabled = computed(() => this.disabled() || !this.targetId());

  /** Fragment link to the target, shown on hover and used when the link is copied, or `null` while disabled. */
  protected readonly href = computed(() => (this.resolvedDisabled() ? null : `#${this.targetId()}`));

  /** Targets marked with {@link SkipLinkTarget}. */
  readonly #targets = inject(SkipLinkTargetRegistry);

  /** Document used to look up the target element. */
  readonly #document = inject(DOCUMENT);

  /**
   * Moves focus to the target and scrolls it into view.
   *
   * The default navigation is prevented because a fragment `href` resolves against `<base href>`,
   * which would leave the current route on any page but the root. A target that can't receive
   * focus gets `tabindex="-1"`, so focus can move to it without adding it to the tab order.
   *
   * @param event Click event from the link.
   */
  protected skip(event: Event): void {
    event.preventDefault();
    const id = this.targetId();
    const target = id ? this.#document.getElementById(id) : null;
    if (this.disabled() || !target) {
      return;
    }

    if (!target.hasAttribute('tabindex') && target.tabIndex < 0) {
      target.setAttribute('tabindex', '-1');
    }

    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  }
}
