import { Component, inject, signal, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDivider } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { EventScope, provideEventScope, TrackChange, TrackClick } from '@atlasng/analytics';
import { AnalyticsEventCategory } from '@atlasng/analytics/events';
import { AnalyticsPermissions } from '@atlasng/analytics/permissions';
import { injectMessages } from '@atlasng/core';
import { ScrollArea } from '@atlasng/design-system/scroll-area';
import { COOKIE_MODAL_MESSAGES, type CookieModalMessages } from './config';
import { CookiePermissions } from './cookie-permissions/cookie-permissions';
import { CookiePermissionProvidersByCategory } from './provider-list/provider-list';
import { VisuallyHidden } from '@atlasng/cdk/a11y';

/**
 * Input data required to initialize the cookie modal dialog.
 */
export interface CookieModalData {
  /**
   * Tab index that should be active when the modal opens.
   */
  activeTab?: number;

  /**
   * Initial analytics permissions.
   */
  permissions: AnalyticsPermissions;

  /**
   * Optional logo image source.
   */
  logoSrc?: string;

  /**
   * Accessible label for the optional logo, such as the site name. Takes precedence over the `logoAlt` message, which
   * defaults to "Logo".
   */
  logoLabel?: string;

  /**
   * Text of this modal, including its category list. Takes precedence over provided messages.
   */
  messages?: Partial<CookieModalMessages>;

  /**
   * Visually hidden dialog title, used as the dialog's accessible name. Takes precedence over all messages while set.
   *
   * @deprecated Use the `messages` data or `provideCookieModalMessages`.
   */
  title?: string;

  /**
   * Accessible name of the tab list. Takes precedence over all messages while set.
   *
   * @deprecated Use the `messages` data or `provideCookieModalMessages`.
   */
  tabsLabel?: string;

  /**
   * Optional providers grouped by category for display in the details tab.
   */
  providers?: CookiePermissionProvidersByCategory;

  /**
   * Category scrolled into view when the details tab opens, for example the category the user is asked to allow.
   */
  scrollToCategory?: AnalyticsEventCategory;
}

/**
 * Result returned when the cookie modal closes.
 */
export type CookieModalResult = AnalyticsPermissions | undefined;

/**
 * Dialog component used to review and update cookie permissions.
 *
 * Localize the text with `provideCookieModalMessages`, `provideLabsMessages`, or the `messages` data.
 */
@Component({
  selector: 'ang-cookie-modal',
  imports: [
    VisuallyHidden,
    MatButtonModule,
    MatDialogModule,
    MatDivider,
    MatIconModule,
    MatTabsModule,
    CookiePermissions,
    EventScope,
    ScrollArea,
    TrackChange,
    TrackClick,
  ],
  templateUrl: './cookie-modal.html',
  styleUrl: './cookie-modal.scss',
  providers: [
    provideEventScope('cookie-modal'),
    // Provides the `messages` data to the whole modal, including the category list and provider links.
    COOKIE_MODAL_MESSAGES.provide(() => inject<CookieModalData>(MAT_DIALOG_DATA).messages ?? {}),
  ],
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-cookie-modal',
  },
})
export class CookieModal {
  /**
   * Reference to the hosting material dialog.
   */
  private readonly dialogRef = inject(MatDialogRef);

  /**
   * Data passed to the dialog when it is opened.
   */
  private readonly data = inject<CookieModalData>(MAT_DIALOG_DATA);

  /**
   * Active tab index shown in the modal.
   */
  protected readonly activeTab = signal(this.data.activeTab ?? 0);

  /**
   * Mutable permission state edited in the modal.
   */
  protected readonly permissions = signal(this.data.permissions);

  /**
   * Optional logo source rendered in the header.
   */
  protected readonly logoSrc = this.data.logoSrc;

  /**
   * Resolved messages. The `logoLabel` data and the deprecated `title` and `tabsLabel` data take precedence over the
   * messages, which include the `messages` data.
   */
  protected readonly resolvedMessages = injectMessages(COOKIE_MODAL_MESSAGES, {
    overrides: () => ({ logoAlt: this.data.logoLabel, title: this.data.title, tabsLabel: this.data.tabsLabel }),
    exclude: ['allowCategoryLabel', 'disallowCategoryLabel'],
  });

  /**
   * Providers grouped by category for the permissions view.
   */
  protected readonly providers = this.data.providers ?? {};

  /**
   * Category scrolled into view when the details tab opens.
   */
  protected readonly scrollToCategory = this.data.scrollToCategory;

  /**
   * Predefined permission state that enables every category.
   */
  protected readonly allowAllPermissions = AnalyticsPermissions.FULL;

  /**
   * Predefined permission state that enables only required categories.
   */
  protected readonly allowNecessaryPermissions = AnalyticsPermissions.DEFAULT;

  /**
   * Indicates whether the modal backdrop close action is disabled.
   */
  protected get disableClose(): boolean {
    return this.dialogRef.disableClose ?? false;
  }

  /**
   * Adds a custom panel class for cookie modal-specific dialog styling.
   */
  constructor() {
    this.dialogRef.addPanelClass('ang-cookie-modal--panel');
  }
}
