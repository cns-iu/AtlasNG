import preview from '@atlasng/design-system/storybook/preview';
import { Surface } from './surface';

/** Shared typography and color styles for demo headings. */
const HEADING_STYLE = 'margin: 0 0 0.5rem; font: var(--mat-sys-title-medium); color: var(--mat-sys-on-surface);';

/** Shared typography and color styles for demo text. */
const TEXT_STYLE = 'margin: 0; font: var(--mat-sys-body-medium); color: var(--mat-sys-on-surface-variant);';

/** Divider above each reference after the first, with space on both sides. */
const DIVIDED_ITEM_STYLE =
  'margin-top: 0.5rem; padding-top: 0.5rem; border-top: 1px solid var(--mat-sys-outline-variant);';

const meta = preview.meta({
  component: Surface,
  title: 'Design System/Surface',
  parameters: {
    docs: {
      description: {
        component: `
A container that sets related content apart on its own background, such as a dashboard stat tile, chart panel, or
reference list. Components such as the stat tile build on it, and apps can use it directly.

The surface adds no semantics. Use \`<ang-surface>\`, or add \`angSurface\` to the element whose semantics fit, such as a
\`section\` with a heading or an \`aside\`.

### Tokens

Every value is a token. Change one everywhere with \`@include ds.surface-overrides((padding: 1.5rem))\` at the root of a
stylesheet, or for one container inside a selector.

| Token | Default |
| --- | --- |
| \`container-color\` | \`surface-container-lowest\` |
| \`container-shape\` | \`corner-small\` |
| \`container-elevation\` | \`level0\` (none) |
| \`content-color\` | \`on-surface\` |
| \`outline-color\` | \`outline-variant\` |
| \`outline-width\` | \`1px\` |
| \`padding\` | \`1rem\` |
        `,
      },
    },
  },
  render: () => ({
    template: `
      <ang-surface>
        <p style="${TEXT_STYLE}">Surfaces group related content, such as a stat, a chart, or a list of references.</p>
      </ang-surface>
    `,
  }),
});

export const Default = meta.story();

/** Add `angSurface` to an element such as a `section`, and name the section by its heading. */
export const OnSection = meta.story({
  render: () => ({
    template: `
      <section angSurface aria-labelledby="surface-usage-heading">
        <h2 id="surface-usage-heading" style="${HEADING_STYLE}">Usage</h2>
        <p style="${TEXT_STYLE}">Data requests, downloads, and page views since March 2026.</p>
      </section>
    `,
  }),
});

/**
 * Change the space around the content with the `padding` token, which takes any CSS `padding` value. Dashboard chart
 * panels use `1.5rem`. Reference lists keep the default `1rem`, so their dividers are inset from the outline.
 */
export const CustomPadding = meta.story({
  render: () => ({
    template: `
      <div style="display: grid; gap: 1rem;">
        <section angSurface aria-labelledby="surface-chart-heading" style="--ang-surface-padding: 1.5rem;">
          <h2 id="surface-chart-heading" style="${HEADING_STYLE}">Chart panel</h2>
          <p style="${TEXT_STYLE}">1.5rem padding on every side.</p>
        </section>
        <section aria-labelledby="surface-references-heading">
          <h2 id="surface-references-heading" style="${HEADING_STYLE} margin-bottom: 1rem;">References</h2>
          <ul angSurface style="${TEXT_STYLE} list-style: none;">
            <li>First reference</li>
            <li style="${DIVIDED_ITEM_STYLE}">Second reference</li>
            <li style="${DIVIDED_ITEM_STYLE}">Third reference</li>
          </ul>
        </section>
      </div>
    `,
  }),
});

/**
 * Change the other tokens for another look, such as a filled container without an outline. Pair a new
 * `container-color` with a `content-color` that has a contrast ratio of at least 4.5:1, such as `on-primary-container`
 * on `primary-container`. To keep the size of outlined neighbors, set `outline-color: transparent` instead of
 * `outline-width: 0`.
 */
export const CustomLook = meta.story({
  render: () => ({
    template: `
      <ang-surface
        style="
          --ang-surface-container-color: var(--mat-sys-primary-container);
          --ang-surface-container-shape: var(--mat-sys-corner-extra-small);
          --ang-surface-outline-width: 0;
          --ang-surface-padding: 0.75rem;
          --ang-surface-content-color: var(--mat-sys-on-primary-container);
        "
      >
        <p style="margin: 0; font: var(--mat-sys-body-medium);">Filled, with no outline and 0.75rem padding.</p>
      </ang-surface>
    `,
  }),
});
