import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Content of the dashboard glossary page, projected into `ang-dashboard-view`. Blank for now. */
@Component({
  selector: 'ang-dashboard-glossary-page',
  templateUrl: './glossary-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-dashboard-glossary-page' },
})
export class DashboardGlossaryPage {}
