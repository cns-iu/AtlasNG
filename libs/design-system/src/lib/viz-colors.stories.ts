import { Component } from '@angular/core';
import { moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';

/** A data visualization color shown as a swatch. */
interface VizColor {
  /** Token name after `--ang-ext-viz-`. */
  name: string;
  /** Token name after `--ang-ext-viz-` of the text color used on the swatch, if any. */
  on?: string;
  /** Text shown on the swatch in the `on` color. */
  sample?: string;
}

/** Data visualization colors shown together under one heading. */
interface VizColorGroup {
  /** Group heading. */
  label: string;
  /** Colors in scale order. */
  colors: VizColor[];
}

/** Every data visualization color, grouped by scale. */
const GROUPS: VizColorGroup[] = [
  { label: 'Focal', colors: [{ name: 'focal' }] },
  {
    label: 'Categorical',
    colors: ['red', 'orange', 'gold', 'green', 'teal', 'blue', 'violet', 'magenta'].map((hue) => ({
      name: `categorical-${hue}`,
    })),
  },
  {
    label: 'Sequential',
    colors: ['01', '02', '03', '04', '05', '06'].map((step) => ({
      name: `sequential-${step}`,
      on: `on-sequential-${step}`,
      sample: step,
    })),
  },
  {
    label: 'Diverging',
    colors: ['negative-3', 'negative-2', 'negative-1', '0', 'positive-1', 'positive-2', 'positive-3'].map((step) => ({
      name: `diverging-${step}`,
    })),
  },
];

/** Story-only gallery of the `--ang-ext-viz-*` colors emitted by `ds.viz-colors`. */
@Component({
  selector: 'ang-viz-color-gallery',
  template: `
    @for (group of groups; track group.label) {
      <section class="ang-viz-color-gallery--group">
        <h2>{{ group.label }}</h2>
        <ul class="ang-viz-color-gallery--grid">
          @for (color of group.colors; track color.name) {
            <li class="ang-viz-color-gallery--tile">
              <span
                class="ang-viz-color-gallery--swatch"
                [style.background-color]="'var(--ang-ext-viz-' + color.name + ')'"
                [style.color]="color.on ? 'var(--ang-ext-viz-' + color.on + ')' : null"
              >
                {{ color.sample }}
              </span>
              <code>--ang-ext-viz-{{ color.name }}</code>
              @if (color.on) {
                <code>--ang-ext-viz-{{ color.on }}</code>
              }
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: `
    :host {
      display: block;

      .ang-viz-color-gallery--grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
        gap: 1rem;
        padding: 0;
        list-style: none;
      }

      .ang-viz-color-gallery--tile {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .ang-viz-color-gallery--swatch {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 4rem;
        border: 1px solid var(--mat-sys-outline-variant);
        border-radius: var(--mat-sys-corner-small);
        font: var(--mat-sys-title-medium);
      }
    }
  `,
})
class VizColorGallery {
  /** Color groups shown in the gallery. */
  protected readonly groups = GROUPS;
}

const meta = preview.meta({
  title: 'Design System/Data Visualization Colors',
  decorators: [moduleMetadata({ imports: [VizColorGallery] })],
  parameters: {
    docs: {
      description: {
        component: `
Colors for charts and other data visualizations, emitted as \`--ang-ext-viz-*\` CSS variables by \`ds.viz-colors\`. The categorical, sequential, and diverging colors are the same in every brand. Each brand sets its own \`focal\` color.

\`\`\`scss
.light-theme {
  @include mat.theme($theme);
  @include ds.viz-colors(light, (focal: (light: #006b9b, dark: #58c8f2)));
}
\`\`\`
        `,
      },
    },
  },
});

/** Every data visualization color in the current brand and color mode. */
export const Gallery = meta.story({
  render: () => ({
    template: `<ang-viz-color-gallery />`,
  }),
});
