import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Content of the dashboard landing page, projected into `ang-dashboard-view`. Blank for now. */
@Component({
  selector: 'ang-dashboard-home-page',
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-dashboard-home-page' },
})
export class DashboardHomePage {}
