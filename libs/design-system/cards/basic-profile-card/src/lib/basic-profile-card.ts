import { coerceArray } from '@angular/cdk/coercion';
import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { provideEventScope } from '@atlasng/analytics';
import { NewTabHint } from '@atlasng/cdk/a11y';
import { AnyLink, AnyLinkCommand } from '@atlasng/common';
import { TextLink } from '@atlasng/design-system/links/text-link';

/**
 * A basic profile card component that displays a profile picture, name, description(s), and an optional link.
 */
@Component({
  selector: 'ang-basic-profile-card',
  imports: [NgOptimizedImage, TextLink, AnyLink, NewTabHint],
  templateUrl: './basic-profile-card.html',
  styleUrl: './basic-profile-card.scss',
  providers: [provideEventScope('basic-profile-card')],
  host: { class: 'ang-basic-profile-card' },
})
export class BasicProfileCard {
  /** URL of the profile picture. The picture is decorative, because the name is shown beside it. */
  readonly image = input.required<string>();

  /** Field for profile name */
  readonly name = input.required<string>();

  /** Description line or lines shown under the name */
  readonly descriptions = input.required({ transform: coerceArray<string> });

  /** Field for profile name link */
  readonly link = input<AnyLinkCommand>();
}
