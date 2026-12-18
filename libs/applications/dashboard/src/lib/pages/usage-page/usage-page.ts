import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Content of the dashboard usage page, projected into `ang-dashboard-view`. Blank for now. */
@Component({
  selector: 'ang-dashboard-usage-page',
  templateUrl: './usage-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-dashboard-usage-page' },
})
export class DashboardUsagePage {}
