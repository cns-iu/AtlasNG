import { MatButtonAppearance, MatButtonModule } from '@angular/material/button';
import { TextLink } from '@atlasng/design-system/links/text-link';
import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { AnimatedArrow } from './animated-arrow';

const meta: Meta<AnimatedArrow> = {
  title: 'Design System/Links/Animated Arrow',
  component: AnimatedArrow,
  decorators: [
    moduleMetadata({
      imports: [MatButtonModule, TextLink],
    }),
  ],
};

export default meta;
type Story = StoryObj<AnimatedArrow>;

function buttonStory(appearance: MatButtonAppearance): Story {
  return {
    render: () => ({
      template: `
        <a matButton="${appearance}" href="https://example.com" target="_blank">
          Read more
          <ang-animated-arrow matButtonIcon iconPositionEnd />
        </a>
      `,
    }),
  };
}

export const InTextLink: Story = {
  render: () => ({
    template: `
      Lorem ipsum dolor sit amet,
      <a angTextLink href="https://example.com" target="_blank">
        consectetur adipiscing elit.
        <ang-animated-arrow />
      </a>
      Donec suscipit auctor dui, a efficitur ligula.
    `,
  }),
};

export const TextButton = buttonStory('text');

export const FilledButton = buttonStory('filled');

export const ElevatedButton = buttonStory('elevated');

export const OutlinedButton = buttonStory('outlined');

export const TonalButton = buttonStory('tonal');
