import { MatSlideToggle, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';

interface CustomizationControls {
  label?: string;
}

const meta = preview.type<{ args: CustomizationControls }>().meta({
  title: 'Material/Slide Toggle',
  component: MatSlideToggle,
  args: {
    checked: false,
    disabled: false,
    hideIcon: false,
    label: 'Slide toggle',
    labelPosition: 'after',
  },
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Whether the slide toggle is checked.',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the slide toggle is disabled.',
    },
    hideIcon: {
      control: 'boolean',
      description: 'Whether the icon inside the slide toggle is hidden.',
    },
    label: {
      control: 'text',
      description: 'The label displayed next to the slide toggle.',
    },
    labelPosition: {
      control: 'select',
      description: 'Position of the label relative to the slide toggle.',
      options: ['before', 'after'],
    },
  },
  decorators: [
    moduleMetadata({
      imports: [MatSlideToggleModule],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `<mat-slide-toggle ${argsToTemplate(args, { exclude: ['label'] })}>
      {{ label }}
    </mat-slide-toggle>`,
  }),
});

export const Default = meta.story();

export const Checked = meta.story({
  args: {
    checked: true,
  },
});

export const Disabled = meta.story({
  args: {
    disabled: true,
  },
});

export const WithoutIcon = meta.story({
  args: {
    hideIcon: true,
  },
});

export const LabelBefore = meta.story({
  args: {
    labelPosition: 'before',
  },
});
