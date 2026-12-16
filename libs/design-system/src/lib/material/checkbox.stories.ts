import { MatCheckbox, MatCheckboxModule } from '@angular/material/checkbox';
import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';

interface CustomizationControls {
  label?: string | undefined;
}

const meta = preview.type<{ args: CustomizationControls }>().meta({
  title: 'Material/Checkbox',
  component: MatCheckbox,
  args: {
    checked: false,
    disabled: false,
    indeterminate: false,
    labelPosition: 'after',
    label: undefined,
  },
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Whether the checkbox is checked.',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the checkbox is disabled.',
    },
    indeterminate: {
      control: 'boolean',
      description: 'Whether the checkbox is in an indeterminate state.',
    },
    labelPosition: {
      control: 'select',
      description: 'Position of the label relative to the checkbox.',
      options: ['before', 'after'],
    },
    label: {
      control: 'text',
      description: 'The label displayed next to the checkbox.',
    },
  },
  decorators: [
    moduleMetadata({
      imports: [MatCheckboxModule],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `<mat-checkbox ${argsToTemplate(args, { exclude: ['label'] })} aria-label="Sample Checkbox">
      ${args.label ?? ''}
    </mat-checkbox>`,
  }),
});

export const Default = meta.story();

export const WithLabel = meta.story({
  args: {
    label: 'Sample Checkbox',
  },
});
