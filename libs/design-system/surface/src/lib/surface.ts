import { Component } from '@angular/core';

/**
 * Container that gives projected content a background, outline, corner shape, padding, and elevation.
 *
 * The surface adds no semantics of its own. Use the `ang-surface` element, or add the `angSurface` attribute to the
 * element whose semantics fit, such as a `section` or an `aside`.
 * It defaults to an outlined container with no elevation. Change its look with the surface tokens, such as
 * `padding`, or `container-color` together with a matching `content-color`.
 */
@Component({
  selector: 'ang-surface, [angSurface]',
  template: '<ng-content />',
  styleUrl: './surface.scss',
  host: { class: 'ang-surface' },
})
export class Surface {}
