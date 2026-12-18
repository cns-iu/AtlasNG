import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, type Type, ViewEncapsulation } from '@angular/core';
import { type BreadcrumbItem, Breadcrumbs } from '@atlasng/design-system/buttons/breadcrumbs';

/**
 * Page body of the dashboard: a heading with its breadcrumbs, followed by the dashboard content.
 *
 * The routes of `createDashboardRoutes` set the `heading`, `breadcrumbs`, and `content` inputs from their data, so
 * the app's router needs `withComponentInputBinding()`. In a template, project the content instead of setting
 * `content`. The breadcrumbs are hidden when empty.
 */
@Component({
  selector: 'ang-dashboard-view',
  imports: [Breadcrumbs, NgComponentOutlet],
  templateUrl: './dashboard-view.html',
  styleUrl: './dashboard-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ang-dashboard-view' },
})
export class DashboardView {
  /** Heading shown above the dashboard content. */
  readonly heading = input.required<string>();

  /** Breadcrumb trail shown in the heading. Hidden when empty. */
  readonly breadcrumbs = input<readonly BreadcrumbItem[]>([]);

  /** Component shown as the content, before any projected content. */
  readonly content = input<Type<unknown>>();
}
