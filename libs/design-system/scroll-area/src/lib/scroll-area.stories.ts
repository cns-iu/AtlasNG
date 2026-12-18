import { argsToTemplate } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { ScrollArea, type ScrollbarOrientation, type ScrollbarPosition, type ScrollbarVisibility } from './scroll-area';

/** Paragraphs of filler text long enough to overflow the demo containers. */
const PARAGRAPHS = Array.from(
  { length: 12 },
  (_, index) =>
    `Paragraph ${index + 1}. Overlay scrollbars sit on top of the content instead of reserving space beside it, ` +
    'so layouts keep their full width. Hover the container to reveal the scrollbar, then drag the thumb or ' +
    'scroll with the wheel, trackpad, or keyboard.',
);

/** Rows for the table demo. */
const ROWS = Array.from({ length: 30 }, (_, index) => ({
  id: index + 1,
  name: `Dataset ${index + 1}`,
  organ: ['Kidney', 'Heart', 'Lung', 'Liver', 'Spleen'][index % 5],
  donors: 10 + ((index * 7) % 40),
  samples: 100 + ((index * 37) % 900),
  technology: ['scRNA-seq', 'CODEX', 'MERFISH', 'Visium', 'snATAC-seq'][index % 5],
  publication: `Journal of Spatial Biology, vol. ${(index % 9) + 1}`,
}));

/** Options for the menu demo. */
const MENU_ITEMS = Array.from({ length: 20 }, (_, index) => `Menu option ${index + 1}`);

/** Shared typography and color styles for demo content. */
const TEXT_STYLE = 'font: var(--mat-sys-body-large); color: var(--mat-sys-on-surface);';

/** Shared style for the surfaces the scrollbar is placed in. */
const SURFACE_STYLE =
  'display: block; --ang-scroll-area-container-color: var(--mat-sys-surface-container-low); ' +
  'border: 1px solid var(--mat-sys-outline-variant); border-radius: var(--mat-sys-corner-medium);';

const meta = preview.meta({
  component: ScrollArea,
  title: 'Design System/Scroll Area',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=214-1253',
    },
  },
  args: {
    orientation: 'auto',
    visibility: 'hover',
    position: 'native',
    disableFade: false,
  },
  argTypes: {
    orientation: {
      control: 'select',
      options: ['auto', 'vertical', 'horizontal'] satisfies ScrollbarOrientation[],
    },
    visibility: {
      control: 'select',
      options: ['hover', 'visible', 'native'] satisfies ScrollbarVisibility[],
    },
    position: {
      control: 'select',
      options: ['native', 'invertY', 'invertX', 'invertAll'] satisfies ScrollbarPosition[],
    },
  },
  render: (args) => ({
    props: { ...args, paragraphs: PARAGRAPHS },
    template: `
      <ang-scroll-area ${argsToTemplate(args)} style="${SURFACE_STYLE} height: 20rem; max-width: 30rem;">
        <div style="${TEXT_STYLE} padding: 1rem;">
          @for (paragraph of paragraphs; track $index) {
            <p>{{ paragraph }}</p>
          }
        </div>
      </ang-scroll-area>
    `,
  }),
});

/**
 * Vertically scrolling text. The scrollbar stays hidden until the container is hovered or scrolled, and the
 * top and bottom edges fade while there is more content to scroll to in that direction.
 */
export const Default = meta.story();

/** A row of cards that only scrolls horizontally, with the start and end edges fading while there is more to scroll to. */
export const Horizontal = meta.story({
  args: { orientation: 'horizontal' },
  render: (args) => ({
    props: { ...args, cards: Array.from({ length: 12 }, (_, index) => index + 1) },
    template: `
      <ang-scroll-area ${argsToTemplate(args)} style="${SURFACE_STYLE} max-width: 40rem;">
        <div style="${TEXT_STYLE} display: flex; gap: 1rem; padding: 1rem; width: max-content;">
          @for (card of cards; track card) {
            <div style="width: 10rem; height: 7.5rem; padding: 1rem; box-sizing: border-box;
              background: var(--mat-sys-surface-container-highest); border-radius: var(--mat-sys-corner-small);">
              Card {{ card }}
            </div>
          }
        </div>
      </ang-scroll-area>
    `,
  }),
});

/**
 * A wide table that overflows in both directions, with a sticky header row. The edge fades are turned off
 * because the top fade would cover the sticky header.
 */
export const Table = meta.story({
  args: { disableFade: true },
  render: (args) => ({
    props: { ...args, rows: ROWS },
    template: `
      <ang-scroll-area ${argsToTemplate(args)} style="${SURFACE_STYLE} height: 22.5rem; max-width: 45rem;">
        <table style="${TEXT_STYLE} border-collapse: collapse; white-space: nowrap;">
          <thead>
            <tr style="position: sticky; top: 0; background: var(--mat-sys-surface-container-high);">
              @for (column of ['ID', 'Name', 'Organ', 'Donors', 'Samples', 'Technology', 'Publication']; track column) {
                <th style="padding: 0.75rem 1rem; text-align: left; font: var(--mat-sys-title-small);">{{ column }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows; track row.id) {
              <tr style="border-top: 1px solid var(--mat-sys-outline-variant);">
                <td style="padding: 0.75rem 1rem;">{{ row.id }}</td>
                <td style="padding: 0.75rem 1rem;">{{ row.name }}</td>
                <td style="padding: 0.75rem 1rem;">{{ row.organ }}</td>
                <td style="padding: 0.75rem 1rem;">{{ row.donors }}</td>
                <td style="padding: 0.75rem 1rem;">{{ row.samples }}</td>
                <td style="padding: 0.75rem 1rem;">{{ row.technology }}</td>
                <td style="padding: 0.75rem 1rem;">{{ row.publication }}</td>
              </tr>
            }
          </tbody>
        </table>
      </ang-scroll-area>
    `,
  }),
});

/** A dialog-style surface whose header and actions stay fixed while the body scrolls. */
export const InModal = meta.story({
  args: { orientation: 'vertical' },
  render: (args) => ({
    props: { ...args, paragraphs: PARAGRAPHS },
    template: `
      <div role="dialog" aria-labelledby="scroll-area-modal-title"
        style="${TEXT_STYLE} display: flex; flex-direction: column; width: 30rem; max-height: 26.25rem;
          background: var(--mat-sys-surface-container-high); border-radius: var(--mat-sys-corner-extra-large);
          box-shadow: var(--mat-sys-level3);">
        <h2 id="scroll-area-modal-title" style="margin: 0; padding: 1.5rem 1.5rem 1rem; font: var(--mat-sys-headline-small);">
          Terms of use
        </h2>
        <ang-scroll-area ${argsToTemplate(args)}
          style="flex: 1 1 auto; min-height: 0; --ang-scroll-area-container-color: var(--mat-sys-surface-container-high);">
          <div style="padding: 0 1.5rem;">
            @for (paragraph of paragraphs; track $index) {
              <p>{{ paragraph }}</p>
            }
          </div>
        </ang-scroll-area>
        <div style="display: flex; justify-content: flex-end; gap: 0.5rem; padding: 1rem 1.5rem 1.5rem;">
          <button type="button">Decline</button>
          <button type="button">Accept</button>
        </div>
      </div>
    `,
  }),
});

/** A menu-style list with more options than fit in its maximum height. */
export const InMenu = meta.story({
  args: { orientation: 'vertical' },
  render: (args) => ({
    props: { ...args, items: MENU_ITEMS },
    template: `
      <ang-scroll-area ${argsToTemplate(args)}
        style="${TEXT_STYLE} width: 15rem; max-height: 15rem; --ang-scroll-area-container-color: var(--mat-sys-surface-container);
          border-radius: var(--mat-sys-corner-extra-small); box-shadow: var(--mat-sys-level2);">
        <ul role="menu" style="list-style: none; margin: 0; padding: 0.5rem 0;">
          @for (item of items; track item) {
            <li role="menuitem" tabindex="-1" style="padding: 0.75rem 1rem; cursor: pointer;">{{ item }}</li>
          }
        </ul>
      </ang-scroll-area>
    `,
  }),
});
