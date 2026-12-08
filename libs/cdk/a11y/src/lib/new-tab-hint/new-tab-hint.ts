import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  inputBinding,
  ViewContainerRef,
} from '@angular/core';
import { ANY_LINK, IdGenerator } from '@atlasng/common';
import { injectMessages } from '@atlasng/core';
import { NEW_TAB_HINT_MESSAGES } from './config';

/** `target` keywords that navigate an existing browsing context instead of opening a new one. */
const EXISTING_CONTEXT_TARGETS = new Set(['', '_self', '_parent', '_top']);

/**
 * Hidden element holding the text of a {@link NewTabHint}. Assistive technology reads it only through the link's
 * `aria-describedby`, so it is not announced again when reading the page.
 */
@Component({
  selector: 'ang-new-tab-hint-text',
  template: '{{ text() }}',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    hidden: '',
    '[id]': 'id()',
  },
})
export class NewTabHintText {
  /** Id referenced by the link's `aria-describedby`. */
  readonly id = input.required<string>();

  /** Text of the hint. */
  readonly text = input.required<string>();
}

/**
 * Describes a link that opens in a new tab with a localized "Opens in a new tab" hint, referenced through
 * `aria-describedby` so it is announced even when the link sets `aria-label` or `aria-labelledby`.
 *
 * The hint applies only while the link's `target` opens a new browsing context. On an `angAnyLink` element, the target
 * resolved by its link handler is used; otherwise the `target` input. The directive does not set `rel`: browsers imply
 * `noopener` for `target="_blank"`.
 *
 * Localize the hint with `provideNewTabHintMessages`, `provideCdkMessages`, or the `angNewTabHintMessage` input.
 *
 * Pass other descriptions through the directive's `aria-describedby` input, not `[attr.aria-describedby]`. Don't combine
 * it with `matTooltip` on the same element: the tooltip writes `aria-describedby` itself, and the two overwrite each
 * other.
 *
 * @example
 * ```html
 * <a angNewTabHint target="_blank" angAnyLink="https://example.com">Example</a>
 * ```
 */
@Directive({
  selector: '[angNewTabHint]',
  host: {
    '[attr.target]': 'targetAttribute()',
    '[attr.aria-describedby]': 'describedby()',
  },
})
export class NewTabHint {
  /** Browsing context the link opens in. Read from the `angAnyLink` on the same element when there is one. */
  readonly target = input<string | null>();

  /** Space-separated ids of elements describing the link, announced before the hint. */
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  /** Text of the hint. Takes precedence over provided messages. */
  readonly message = input<string | undefined>(undefined, { alias: 'angNewTabHintMessage' });

  /** Link directive on the same element, whose host binding owns the `target` attribute when present. */
  readonly #link = inject(ANY_LINK, { self: true, optional: true });

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(NEW_TAB_HINT_MESSAGES, {
    overrides: () => ({ hint: this.message() }),
  });

  /** `target` attribute value, matching the link directive's when there is one so the two bindings agree. */
  protected readonly targetAttribute = computed(() => (this.#link ? this.#link.targetAttribute() : this.target()));

  /** Whether the link opens a new browsing context. */
  protected readonly opensNewTab = computed(() => {
    const target = this.targetAttribute();
    return typeof target === 'string' && !EXISTING_CONTEXT_TARGETS.has(target.toLowerCase());
  });

  /** Id of the hidden hint element. */
  readonly #hintId = inject(IdGenerator).getId('ang-new-tab-hint');

  /** Ids describing the link: the consumer's descriptions followed by the hint while it applies. */
  protected readonly describedby = computed(
    () => [this.ariaDescribedby(), this.opensNewTab() ? this.#hintId : null].filter(Boolean).join(' ') || null,
  );

  /** Renders the hidden hint element after the link. */
  constructor() {
    inject(ViewContainerRef).createComponent(NewTabHintText, {
      bindings: [inputBinding('id', () => this.#hintId), inputBinding('text', () => this.resolvedMessages().hint)],
    });
  }
}
