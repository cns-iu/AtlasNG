import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { AnyLink } from '@atlasng/common';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { ErrorPage, ErrorPageAction, ErrorPageDescription, ErrorPageTitle } from '../error-page';
import { NOT_FOUND_PAGE_MESSAGES, type NotFoundPageMessages } from './config';

/**
 * A component that displays a 404 Not Found page. Localize the text with `provideNotFoundPageMessages`,
 * `provideDesignSystemMessages`, or the `messages` input.
 */
@Component({
  selector: 'ang-not-found-page',
  imports: [ErrorPage, ErrorPageTitle, ErrorPageDescription, ErrorPageAction, MatButtonModule, AnyLink, TrackClick],
  templateUrl: './not-found-page.html',
  styleUrl: './not-found-page.scss',
  providers: [provideEventScope('not-found-page')],
  host: { class: 'ang-not-found-page' },
})
export class NotFoundPage {
  /** Text of this page. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<NotFoundPageMessages>>({});

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(NOT_FOUND_PAGE_MESSAGES, { overrides: this.messages });
}
