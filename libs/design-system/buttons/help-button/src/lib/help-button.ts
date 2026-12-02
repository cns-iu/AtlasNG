import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule, MatMenuPanel } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { provideEventScope, TrackClick } from '@atlasng/analytics';
import { AnyLink, AnyLinkCommand } from '@atlasng/common';
import { injectMessages } from '@atlasng/core';
import { HELP_BUTTON_MESSAGES, type HelpButtonMessages } from './config';

/**
 * Display a help icon button that either opens a menu or a link in a new tab.
 *
 * Localize the tooltip and the accessible labels with `provideHelpButtonMessages`, `provideDesignSystemMessages`, or
 * the `messages` input.
 */
@Component({
  selector: 'ang-help-button',
  imports: [MatButtonModule, MatIconModule, MatMenuModule, MatTooltipModule, TrackClick, AnyLink],
  templateUrl: './help-button.html',
  providers: [provideEventScope('help-button')],
  host: {
    class: 'ang-help-button',
    '[attr.aria-label]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export class HelpButton {
  /** Optional menu attached to the help button trigger. */
  readonly menu = input<MatMenuPanel<unknown>>();

  /** Optional destination used when the help button acts as a link. */
  readonly link = input<AnyLinkCommand>();

  /**
   * Tooltip shown when hovering or focusing the button. Takes precedence over the `tooltip` message while set.
   *
   * @deprecated Use the `messages` input or `provideHelpButtonMessages`.
   */
  readonly tooltip = input<string>();

  /**
   * Accessible name of the button. Defaults to the `menuLabel` message ("Open help menu") with a `menu` and the
   * `linkLabel` message ("Open help page in a new tab") otherwise.
   */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  /** Space-separated ids of elements describing the button. */
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  /** Text of this help button. Takes precedence over provided messages. */
  readonly messages = input<Partial<HelpButtonMessages>>({});

  /** Resolved text. The deprecated `tooltip` input takes precedence over the `tooltip` message while set. */
  protected readonly resolvedMessages = injectMessages(HELP_BUTTON_MESSAGES, {
    overrides: () => ({ ...this.messages(), tooltip: this.tooltip() ?? this.messages().tooltip }),
  });
}
