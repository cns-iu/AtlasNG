import { MatButtonModule, type MatButtonAppearance } from '@angular/material/button';
import { TextLink } from '@atlasng/design-system/links/text-link';
import preview from '@atlasng/design-system/storybook/preview';
import { moduleMetadata, type IStory } from '@storybook/angular';
import { AnimatedArrow } from './animated-arrow';

const meta = preview.meta({
  title: 'Design System/Links/Animated Arrow',
  component: AnimatedArrow,
  decorators: [
    moduleMetadata({
      imports: [MatButtonModule, TextLink],
    }),
  ],
});

/**
 * Renders the arrow inside a link button of the given appearance.
 *
 * @param appearance Material button appearance.
 * @returns The story render function.
 */
function renderButton(appearance: MatButtonAppearance): () => IStory {
  return () => ({
    template: `
      <a matButton="${appearance}" href="https://example.com" target="_blank">
        Read more
        <ang-animated-arrow matButtonIcon iconPositionEnd />
      </a>
    `,
  });
}

export const InTextLink = meta.story({
  render: () => ({
    template: `
      Lorem ipsum dolor sit amet,
      <a angTextLink href="https://example.com" target="_blank">
        consectetur adipiscing elit.
        <ang-animated-arrow matButtonIcon />
      </a>
      Donec suscipit auctor dui, a efficitur ligula.
    `,
  }),
});

export const TextButton = meta.story({ render: renderButton('text') });

export const FilledButton = meta.story({ render: renderButton('filled') });

export const ElevatedButton = meta.story({ render: renderButton('elevated') });

export const OutlinedButton = meta.story({ render: renderButton('outlined') });

export const TonalButton = meta.story({ render: renderButton('tonal') });
