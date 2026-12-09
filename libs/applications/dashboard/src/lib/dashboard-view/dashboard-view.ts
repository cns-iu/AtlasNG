import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';

/** Page body of the dashboard: a heading followed by the projected dashboard content. */
@Component({
  selector: 'ang-dashboard-view',
  templateUrl: './dashboard-view.html',
  styleUrl: './dashboard-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-dashboard-view' },
})
export class DashboardView {
  /** Heading shown above the dashboard content. */
  readonly heading = input.required<string>();
}
