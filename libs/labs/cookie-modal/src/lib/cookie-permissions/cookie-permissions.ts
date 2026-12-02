import { CdkAccordionModule } from '@angular/cdk/accordion';
import { afterNextRender, Component, computed, ElementRef, input, model, viewChildren } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { EventScope } from '@atlasng/analytics';
import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import { AnalyticsPermissions } from '@atlasng/analytics/permissions';
import { injectMessages } from '@atlasng/core';
import { COOKIE_MODAL_MESSAGES } from '../config';
import { CookiePermissionInfo, CookiePermissionItem } from '../cookie-permission-item/cookie-permission-item';
import { CookiePermissionProvidersByCategory } from '../provider-list/provider-list';

/**
 * Displays the cookie permission categories and updates selected permission state.
 */
@Component({
  selector: 'ang-cookie-permissions',
  imports: [CdkAccordionModule, MatDividerModule, CookiePermissionItem, EventScope],
  templateUrl: './cookie-permissions.html',
  styleUrl: './cookie-permissions.scss',
  host: {
    class: 'ang-cookie-permissions',
  },
})
export class CookiePermissions {
  /**
   * Mutable cookie permission state shared with the parent modal.
   */
  readonly permissions = model.required<AnalyticsPermissions>();

  /**
   * Category metadata rendered as accordion items. Defaults to the four analytics categories, with titles and
   * descriptions from the cookie modal messages.
   */
  readonly info = input<CookiePermissionInfo[]>();

  /**
   * Providers grouped by cookie category.
   */
  readonly providers = input<CookiePermissionProvidersByCategory>({});

  /**
   * Category scrolled into view after the list first renders, for example the category the user is asked to allow.
   */
  readonly scrollToCategory = input<AnalyticsEventCategory>();

  /**
   * Resolved cookie modal messages used for the default categories.
   */
  protected readonly resolvedMessages = injectMessages(COOKIE_MODAL_MESSAGES, {
    exclude: ['allowCategoryLabel', 'disallowCategoryLabel'],
  });

  /**
   * Rendered categories: {@link info}, or else the default categories.
   */
  protected readonly items = computed((): CookiePermissionInfo[] => {
    const text = this.resolvedMessages();
    return (
      this.info() ?? [
        {
          category: AnalyticsEventCategory.Necessary,
          title: text.necessaryTitle,
          description: text.necessaryDescription,
          required: true,
        },
        {
          category: AnalyticsEventCategory.Preferences,
          title: text.preferencesTitle,
          description: text.preferencesDescription,
        },
        {
          category: AnalyticsEventCategory.Statistics,
          title: text.statisticsTitle,
          description: text.statisticsDescription,
        },
        {
          category: AnalyticsEventCategory.Marketing,
          title: text.marketingTitle,
          description: text.marketingDescription,
        },
      ]
    );
  });

  /**
   * Host elements of the rendered items, in the same order as {@link items}.
   */
  private readonly itemElements = viewChildren<CookiePermissionItem, ElementRef<HTMLElement>>(CookiePermissionItem, {
    read: ElementRef,
  });

  /**
   * Scrolls {@link scrollToCategory} into view once the items have rendered.
   */
  constructor() {
    afterNextRender(() => {
      const index = this.items().findIndex((item) => item.category === this.scrollToCategory());
      this.itemElements()[index]?.nativeElement.scrollIntoView({ block: 'nearest' });
    });
  }

  /**
   * Updates a single cookie category permission in the current state.
   *
   * @param category The cookie category to update.
   * @param value The new enabled state for the category.
   */
  protected updatePermissions(category: AnalyticsEventCategory, value: boolean): void {
    this.permissions.update((current) => current.setCategory(category, value));
  }
}
