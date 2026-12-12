import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/**
 * Decorative, animated `arrow_right_alt` icon to place inside a link, such as an `angTextLink`.
 *
 * @example
 * ```html
 * <a angTextLink href="/somewhere">Read more <ang-animated-arrow /></a>
 * ```
 */
@Component({
  selector: 'ang-animated-arrow',
  imports: [MatIconModule],
  template: `<mat-icon class="ang-animated-arrow--icon" aria-hidden="true">arrow_right_alt</mat-icon>`,
  styleUrl: './animated-arrow.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ang-animated-arrow',
  },
})
export class AnimatedArrow {}
