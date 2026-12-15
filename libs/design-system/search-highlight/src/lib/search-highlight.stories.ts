import type { SearchRange } from '@atlasng/cdk/search';
import { moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { SearchHighlight } from './search-highlight';

/** Story args. */
interface SearchHighlightArgs {
  /** Text to render. */
  text: string;
  /** Half-open `[start, end)` ranges of `text` to highlight. */
  ranges: SearchRange[];
}

const meta = preview.type<{ args: SearchHighlightArgs }>().meta({
  title: 'Design System/Search Highlight',
  args: {
    text: 'Cortex of kidney',
    ranges: [
      [0, 3],
      [10, 13],
    ],
  },
  argTypes: {
    text: {
      control: 'text',
      description: 'Text to render.',
    },
    ranges: {
      control: 'object',
      description: 'Half-open `[start, end)` ranges of the text to highlight.',
    },
  },
  decorators: [
    moduleMetadata({
      imports: [SearchHighlight],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `<span style="font: var(--mat-sys-body-large);" [angSearchHighlight]="text" [angSearchHighlightRanges]="ranges"></span>`,
  }),
});

export const Default = meta.story();

/** Matches restyled through the `search-highlight` tokens. */
export const CustomTokens = meta.story({
  render: (args) => ({
    props: args,
    template: `
      <span
        style="
          font: var(--mat-sys-body-large);
          --ang-search-highlight-background: transparent;
          --ang-search-highlight-color: var(--mat-sys-primary);
          --ang-search-highlight-weight: 700;
        "
        [angSearchHighlight]="text"
        [angSearchHighlightRanges]="ranges"
      ></span>
    `,
  }),
});
