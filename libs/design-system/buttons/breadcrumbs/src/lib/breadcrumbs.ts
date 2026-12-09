import { Component, input } from '@angular/core';
import { provideEventScope } from '@atlasng/analytics';
import { AnyLink, AnyLinkActive, AnyLinkCommand } from '@atlasng/common';
import { injectMessages } from '@atlasng/core';
import { TextLink } from '@atlasng/design-system/links/text-link';
import { BREADCRUMBS_MESSAGES, type BreadcrumbsMessages } from './config';

/** Breadcrumb item */
export interface BreadcrumbItem {
  /** Text of the breadcrumb, such as the page title. */
  name: string;
  /** Command to execute when the breadcrumb is clicked */
  command?: AnyLinkCommand;
}

/**
 * Breadcrumb trail showing the current page's location in the site hierarchy.
 *
 * Renders an ordered list inside a navigation landmark labelled by `aria-label`, or by the `label` message ("Breadcrumb"
 * by default), which `provideBreadcrumbsMessages`, `provideDesignSystemMessages`, or the `messages` input localize.
 * Crumbs with a command render as links, and the link matching the current URL is
 * marked with `aria-current="page"`. Crumbs without a command render as plain text.
 */
@Component({
  selector: 'ang-breadcrumbs',
  imports: [TextLink, AnyLink, AnyLinkActive],
  templateUrl: './breadcrumbs.html',
  styleUrl: './breadcrumbs.scss',
  providers: [provideEventScope('breadcrumbs')],
  host: { class: 'ang-breadcrumbs', '[attr.aria-label]': 'null' },
})
export class Breadcrumbs {
  /** Crumbs to display */
  readonly items = input.required<BreadcrumbItem[]>();

  /** Separator to display between crumbs */
  readonly separator = input('/');

  /** Accessible name of the navigation landmark. Takes precedence over the `label` message. */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  /** Text of these breadcrumbs. Takes precedence over provided messages. */
  readonly messages = input<Partial<BreadcrumbsMessages>>({});

  /** Resolved text, with the `aria-label` input taking precedence over the `label` message. */
  protected readonly resolvedMessages = injectMessages(BREADCRUMBS_MESSAGES, {
    overrides: () => ({ ...this.messages(), label: this.ariaLabel() ?? this.messages().label }),
  });
}
