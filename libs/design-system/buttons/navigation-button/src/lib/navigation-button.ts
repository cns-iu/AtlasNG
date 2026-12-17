import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { AnyLink, AnyLinkCommand } from '@atlasng/common';
import { NewTabHint } from '@atlasng/cdk/a11y';
import { injectMessages, type PartialMessages } from '@atlasng/core';
import { NAVIGATION_BUTTON_MESSAGES, type NavigationButtonMessages } from './config';

/**
 * Text button used in site navigation that links to another page in a new tab.
 * A hidden hint announces that the link opens in a new tab. Localize it with `provideNewTabHintMessages` or
 * `provideCdkMessages` from `@atlasng/cdk`.
 * Clicks are tracked in the `navigation-button` analytics event scope.
 */
@Component({
  selector: 'ang-navigation-button',
  imports: [MatButtonModule, AnyLink, NewTabHint, TrackClick],
  templateUrl: './navigation-button.html',
  styleUrl: './navigation-button.scss',
  providers: [provideEventScope('navigation-button')],
  host: {
    class: 'ang-navigation-button',
    '[attr.aria-label]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export class NavigationButton {
  /** The link to navigate to */
  readonly link = input<AnyLinkCommand>();

  /** Accessible name of the link. Defaults to the projected text. */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  /** Space-separated ids of elements describing the link, announced before the new-tab hint. */
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  /** Text of this navigation button. Takes precedence over provided messages. */
  readonly messages = input<PartialMessages<NavigationButtonMessages>>({});

  /** Resolved text. */
  protected readonly resolvedMessages = injectMessages(NAVIGATION_BUTTON_MESSAGES, {
    overrides: this.messages,
  });
}
