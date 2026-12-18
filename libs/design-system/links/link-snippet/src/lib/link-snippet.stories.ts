import { componentWrapperDecorator } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { LinkSnippet } from './link-snippet';

const meta = preview.meta({
  title: 'Design System/Links/Link Snippet',
  component: LinkSnippet,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=4453-105',
    },
  },
  args: {
    url: 'https://purl.humanatlas.io/2d-ftu/skin-hair-follicle',
  },
});

export const Default = meta.story();

/** A URL wider than its container scrolls horizontally, with its edges fading while there is more to scroll to. */
export const LongUrl = meta.story({
  args: {
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-female-left/v1.3/assets/3d-vh-f-kidney-l.glb',
  },
  decorators: [componentWrapperDecorator((story) => `<div style="max-width: 25rem">${story}</div>`)],
});
