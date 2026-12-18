import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Content of the dashboard data coverage page, projected into `ang-dashboard-view`. Blank for now. */
@Component({
  selector: 'ang-dashboard-data-coverage-page',
  templateUrl: './data-coverage-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-dashboard-data-coverage-page' },
})
export class DashboardDataCoveragePage {}
