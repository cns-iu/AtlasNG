import { MatIconModule } from '@angular/material/icon';
import { moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { TextLink } from './text-link';

interface WithIcon {
  icon?: string;
}

const meta = preview.type<{ args: WithIcon }>().meta({
  title: 'Design System/Links/Text Link',
  component: TextLink,
  decorators: [
    moduleMetadata({
      imports: [MatIconModule],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `
      Lorem ipsum dolor sit amet,
      <a angTextLink href="https://example.com" target="_blank">
        consectetur adipiscing elit.
        @if (icon) {
          <mat-icon [fontIcon]="icon" />
        }
      </a>
      Donec suscipit auctor dui, a efficitur ligula.
    `,
  }),
});

export const Default = meta.story();

export const WithIcon = meta.story({
  args: {
    icon: 'arrow_right_alt',
  },
  argTypes: {
    icon: {
      control: 'text',
    },
  },
});
