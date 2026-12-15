import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';

const meta = preview.meta({
  title: 'Material/Chips',
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=1426-344',
    },
  },
  args: {
    disabled: false,
    closeButton: true,
  },
  argTypes: {
    disabled: {
      control: 'boolean',
      description: 'Disables the chip if true',
    },
    closeButton: {
      control: 'boolean',
      description: 'Shows or hides the close button',
    },
  },
  decorators: [
    moduleMetadata({
      imports: [MatButtonModule, MatIconModule, MatChipsModule],
    }),
  ],
});

export const Single = meta.story({
  render: (args) => ({
    props: args,
    template: `
      <mat-chip-row [disabled]="disabled">
        Label
        @if (closeButton) {
          <button matChipRemove>
            <mat-icon fontIcon="cancel" />
          </button>
        }
      </mat-chip-row>
    `,
  }),
});

export const Group = meta.story({
  render: (args) => ({
    props: args,
    template: `
      <mat-chip-set [disabled]="disabled">
        @for (item of [1,2,3,4,5]; track item) {
          <mat-chip-row>
            Label
            @if (closeButton) {
              <button matChipRemove>
                <mat-icon fontIcon="cancel" />
              </button>
            }
          </mat-chip-row>
        }
      </mat-chip-set>
    `,
  }),
});

export const Stateless = meta.story({
  argTypes: {
    closeButton: { table: { disable: true } },
  },
  render: (args) => ({
    props: args,
    template: `
      <mat-chip-set [disabled]="disabled">
        <mat-chip><span>Label</span></mat-chip>
        <mat-chip>
          <mat-icon matChipLeadingIcon fontIcon="check_circle" />
          <span>Label</span>
        </mat-chip>
      </mat-chip-set>
    `,
    // Labels get their own spans because the chip's internal spans are outside the story's style scope.
    styles: [`mat-chip { --mat-chip-hover-state-layer-opacity: 0; span { user-select: all; } }`],
  }),
});
