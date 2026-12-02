import { Clipboard } from '@angular/cdk/clipboard';
import { Component, computed, inject, input, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EventScope, provideEventScope, TrackClick } from '@atlasng/analytics';
import { AnyLink, IdGenerator } from '@atlasng/common';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import { VisuallyHidden } from '@atlasng/cdk/a11y';
import { injectMessages } from '@atlasng/core';
import { LINK_SNIPPET_MESSAGES, type LinkSnippetMessages } from './config';

/** Regular expression to match URL prefixes. */
const URL_PREFIX_REGEX = /^(https?:\/\/)?(www\.)?/i;

/**
 * Displays a link in a code-snippet-style presentation with an open-in-new-tab link and a copy button.
 * A URL too long for the available width scrolls horizontally in an {@link ScrollArea}.
 *
 * Localize the hint, the copy button, and the notifications with `provideLinkSnippetMessages`,
 * `provideDesignSystemMessages`, or the `messages` input.
 */
@Component({
  selector: 'ang-link-snippet',
  imports: [AnyLink, VisuallyHidden, MatIconModule, MatButtonModule, ScrollArea, EventScope, TrackClick],
  templateUrl: './link-snippet.html',
  styleUrl: './link-snippet.scss',
  providers: [provideEventScope('link-snippet')],
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-link-snippet',
  },
})
export class LinkSnippet {
  /** Url to display */
  readonly url = input.required<string>();

  /**
   * Visually hidden hint announcing that the link opens in a new tab. Takes precedence over the `newTabHint` message
   * while set.
   *
   * @deprecated Use the `messages` input or `provideLinkSnippetMessages`.
   */
  readonly newTabHint = input<string>();

  /** Text of this link snippet. Takes precedence over provided messages. */
  readonly messages = input<Partial<LinkSnippetMessages>>({});

  /** Resolved text. The deprecated `newTabHint` input takes precedence over the `newTabHint` message while set. */
  protected readonly resolvedMessages = injectMessages(LINK_SNIPPET_MESSAGES, {
    overrides: () => ({ ...this.messages(), newTabHint: this.newTabHint() ?? this.messages().newTabHint }),
  });

  /** Label for the url with the URL prefix removed */
  protected readonly urlLabel = computed(() => this.url().replace(URL_PREFIX_REGEX, ''));

  /** ID for the url label */
  protected readonly labelId = inject(IdGenerator).getId('ang-link-snippet--label');

  /** ID for the hint announcing that the link opens in a new tab */
  protected readonly newTabHintId = inject(IdGenerator).getId('ang-link-snippet--new-tab-hint');

  /** Clipboard service */
  readonly #clipboard = inject(Clipboard);

  /** Snackbar service */
  readonly #snackbar = inject(MatSnackBar);

  /**
   * Copies the URL to the clipboard and shows a snackbar notification.
   * The notification reports a failure when the browser refuses the copy.
   */
  copyUrl(): void {
    const { copiedNotification, copyFailedNotification } = this.resolvedMessages();
    const message = this.#clipboard.copy(this.url()) ? copiedNotification : copyFailedNotification;
    this.#snackbar.open(message, '', {
      duration: 2000,
      panelClass: 'ang-link-snippet--copy-notification-panel',
      verticalPosition: 'top',
      politeness: 'polite',
    });
  }
}
