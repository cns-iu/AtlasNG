import { moduleMetadata } from '@storybook/angular';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import preview from '@atlasng/design-system/storybook/preview';

const meta = preview.meta({
  title: 'Material/Plain Tooltip',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=1011-9744',
    },
  },
  args: {
    text: 'Tooltip text',
  },
  decorators: [
    moduleMetadata({
      imports: [MatButtonModule, MatTooltipModule],
    }),
  ],
});

export const Default = meta.story({
  render: (args) => ({
    props: args,
    template: `
      <button mat-flat-button [matTooltip]="text">
        Hover me
      </button>
    `,
  }),
});
