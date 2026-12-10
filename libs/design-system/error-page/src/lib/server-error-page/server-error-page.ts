import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { EventScope, provideEventScope, TrackClick } from '@atlasng/analytics';
import { NewTabHint } from '@atlasng/cdk/a11y';
import { AnyLink, AnyLinkCommand } from '@atlasng/common';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { ErrorPage, ErrorPageAction, ErrorPageDescription, ErrorPageTitle } from '../error-page';
import { SERVER_ERROR_PAGE_MESSAGES, type ServerErrorPageMessages } from './config';

/**
 * A component that displays a 500 Server Error page. Localize the text with `provideServerErrorPageMessages`,
 * `provideDesignSystemMessages`, or the `messages` input.
 */
@Component({
  selector: 'ang-server-error-page',
  imports: [
    ErrorPage,
    ErrorPageTitle,
    ErrorPageDescription,
    ErrorPageAction,
    MatButtonModule,
    AnyLink,
    NewTabHint,
    EventScope,
    TrackClick,
  ],
  templateUrl: './server-error-page.html',
  styleUrl: './server-error-page.scss',
  providers: [provideEventScope('server-error-page')],
  host: { class: 'ang-server-error-page' },
})
export class ServerErrorPage {
  /** Link for the report issue CTA */
  readonly reportIssueLink = input.required<AnyLinkCommand>();

  /** Text of this page. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<ServerErrorPageMessages>>({});

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(SERVER_ERROR_PAGE_MESSAGES, { overrides: this.messages });
}
