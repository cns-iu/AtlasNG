import { Component, inject, ViewEncapsulation } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import {
  MAT_SNACK_BAR_DATA,
  MatSnackBarAction,
  MatSnackBarActions,
  MatSnackBarConfig,
  MatSnackBarLabel,
  MatSnackBarRef,
} from '@angular/material/snack-bar';
import { EventScope, provideEventScope, TrackClick } from '@atlasng/analytics';
import { injectMessages } from '@atlasng/core';
import { SNACKBAR_MESSAGES } from './config';

/** Data passed to the {@link Snackbar} component */
export interface SnackBarData {
  /** Message in the snackbar */
  message: string;
  /** Action button text */
  action?: string;
  /** Whether to put snackbar actions on a separate bottom row */
  actionRow?: boolean;
  /** Flag to show/hide the close button */
  showClose?: boolean;
  /** Accessible name of the close button. Takes precedence over the `closeLabel` message ("Close snack bar"). */
  closeLabel?: string;
  /**
   * Duration in milliseconds before the snackbar closes
   * @deprecated Never read. Set `duration` on the {@link SnackBarConfig} passed to {@link createSnackBarConfig} instead.
   */
  duration?: number;
}

/**
 * Snackbar configuration accepted by {@link createSnackBarConfig}.
 * `verticalPosition: 'top'` adds the `ang-snackbar--top-panel` panel class, which places the snackbar below the app header.
 */
export interface SnackBarConfig extends MatSnackBarConfig<never>, Omit<SnackBarData, 'message' | 'duration'> {}

/**
 * Creates a `MatSnackBar` configuration for opening the {@link Snackbar} component.
 * Snackbars with an action or close button stay open until dismissed.
 * Snackbars with `verticalPosition: 'top'` get the `ang-snackbar--top-panel` panel class, which
 * `ds.mat-snack-bar-defaults()` uses to place them below the app header.
 * Use Material's `politeness` and `announcementMessage` options to control the screen-reader announcement.
 *
 * @param message Message to show in the snackbar
 * @param config Additional snackbar configuration
 * @returns Configuration to pass to `MatSnackBar.openFromComponent`
 */
export function createSnackBarConfig(message: string, config: SnackBarConfig = {}): MatSnackBarConfig<SnackBarData> {
  const { action, actionRow = false, showClose = false, closeLabel, panelClass = [], verticalPosition } = config;
  const positionClasses = verticalPosition === 'top' ? ['ang-snackbar--top-panel'] : [];

  const duration = action || showClose ? undefined : config.duration;

  return {
    ...config,
    data: {
      message,
      action,
      actionRow,
      showClose,
      closeLabel,
    },
    duration,
    panelClass: [
      ...(typeof panelClass === 'string' ? [panelClass] : panelClass),
      'ang-snackbar--panel',
      ...positionClasses,
    ],
  };
}

/**
 * Snackbar component. Localize the close button label with `provideSnackbarMessages` or `provideDesignSystemMessages`
 * in the injector that opens the snackbar, or with the `closeLabel` option for one snackbar.
 */
@Component({
  selector: 'ang-snackbar',
  imports: [
    EventScope,
    MatButton,
    MatIcon,
    MatIconButton,
    MatSnackBarAction,
    MatSnackBarActions,
    MatSnackBarLabel,
    TrackClick,
  ],
  templateUrl: './snackbar.html',
  styleUrl: './snackbar.scss',
  providers: [provideEventScope('snackbar')],
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-snackbar',
    '[class.ang-snackbar--action-row]': '(data.action || data.showClose) && data.actionRow',
  },
})
export class Snackbar {
  /** Reference to the MatSnackbarRef */
  protected readonly snackbarRef = inject(MatSnackBarRef);

  /** Injection token for the snackbar data*/
  protected readonly data = inject<SnackBarData>(MAT_SNACK_BAR_DATA);

  /** Resolved text, with the `closeLabel` option taking precedence over the `closeLabel` message. */
  protected readonly resolvedMessages = injectMessages(SNACKBAR_MESSAGES, {
    overrides: () => ({ closeLabel: this.data.closeLabel }),
  });
}
