import { CommonModule } from '@angular/common';
import { MatButtonAppearance, MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';

interface CustomizationArgs {
  appearance: MatButtonAppearance;
  icon?: string;
  disabled: boolean;
}

const meta = preview.type<{ args: CustomizationArgs }>().meta({
  title: 'Material/Buttons',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=5-842',
    },
  },
  args: {
    appearance: 'text',
    disabled: false,
  },
  argTypes: {
    appearance: {
      control: { type: 'select' },
      description: 'The appearance of the button.',
      options: ['text', 'filled', 'outlined', 'tonal'],
    },
    icon: {
      control: { type: 'text' },
      description: 'The icon to display in the button.',
    },
    disabled: {
      control: { type: 'boolean' },
      description: 'Whether the button is disabled.',
    },
  },
  decorators: [
    moduleMetadata({
      imports: [CommonModule, MatButtonModule, MatIconModule],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `
      <button [matButton]="appearance" [disabled]="disabled">
        <mat-icon [fontIcon]="icon" [style.display]="icon ? null : 'none'" />
        {{ appearance | titlecase }}
      </button>
    `,
  }),
});

export const Text = meta.story();

export const TextWithIcon = meta.story({
  args: {
    icon: 'download',
  },
});

export const Filled = meta.story({
  args: {
    appearance: 'filled',
  },
});

export const Outlined = meta.story({
  args: {
    appearance: 'outlined',
  },
});

export const Tonal = meta.story({
  args: {
    appearance: 'tonal',
  },
});
