import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { provideAngIcons } from '@atlasng/design-system/icons';
import { TextLink } from '@atlasng/design-system/links/text-link';
import preview from '@atlasng/design-system/storybook/preview';
import { applicationConfig, moduleMetadata, type Args, type IStory } from '@storybook/angular';
import { Card, CardAction, CardFreeContent, type CardVariant } from './card';

/** Story-only args: the description projected into the card. */
type CardArgs = { content: string };

const meta = preview.type<{ args: CardArgs }>().meta({
  title: 'Design System/Cards/Card',
  component: Card,
  subcomponents: { CardAction, CardFreeContent },
  args: {
    image: 'assets/placeholder-256x256.png',
    label: 'Label',
    content: 'This is a placeholder one sentence short description and ideally it contains less than 125 characters.',
  },
  argTypes: {
    variant: { control: false },
    content: { control: 'text', description: 'Projected description.' },
  },
  decorators: [
    applicationConfig<Args>({ providers: [provideAngIcons({ spriteUrl: 'ang-icons/sprite.svg' })] }),
    moduleMetadata({ imports: [CardAction, CardFreeContent, MatButton, MatIcon, TextLink] }),
  ],
});

/**
 * Renders a card of the given variant with the story's args and actions.
 *
 * @param variant Card variant.
 * @param actions Template of the card's actions.
 * @returns The story render function.
 */
function renderCard(variant: CardVariant, actions = ''): (args: Args) => IStory {
  return (args) => ({
    props: args,
    template: `
      <ang-card
        variant="${variant}"
        [eyebrow]="eyebrow"
        [label]="label"
        [image]="image"
        [icon]="icon"
        [link]="link"
        [external]="external"
      >
        {{ content }}
        ${actions}
      </ang-card>
    `,
  });
}

/** Two text link actions, one at each end of the action row. */
const LINK_ACTIONS = `
  <a angTextLink angCardAction href="https://example.com">Action 1</a>
  <a angTextLink angCardAction alignment="end" href="https://example.com">Action 2</a>
`;

export const Elevated = meta.story({
  args: {
    eyebrow: 'Small label',
  },
  render: renderCard(
    'elevated',
    `
      <button matButton angCardAction>Action 1</button>
      <button matButton="filled" angCardAction alignment="end">Action 2</button>
    `,
  ),
});

export const Flat = meta.story({
  render: renderCard(
    'flat',
    `
      <button matButton angCardAction>
        Action 1
        <mat-icon iconPositionEnd fontIcon="arrow_right_alt" />
      </button>
      <button matButton angCardAction alignment="end">
        Action 2
        <mat-icon iconPositionEnd fontIcon="arrow_right_alt" />
      </button>
    `,
  ),
});

export const Outlined = meta.story({
  args: {
    eyebrow: 'Standard operating procedure',
    label: 'Create an HRA data mirror',
    content: 'Follow the standard operating procedure for hosting and maintaining an HRA data mirror.',
  },
  render: renderCard('outlined', `<a angTextLink angCardAction href="https://example.com">Learn more</a>`),
});

export const OutlinedWithoutEyebrow = meta.story({
  args: {
    label: 'Explore Human Reference Atlas data',
    content: 'Find data, tools, and resources for using the Human Reference Atlas.',
  },
  render: renderCard('outlined', `<a angTextLink angCardAction href="https://example.com">Explore data</a>`),
});

export const OutlinedWithIcon = meta.story({
  args: {
    icon: 'ang:data',
  },
  render: renderCard('outlined', LINK_ACTIONS),
});

export const WithFreeContent = meta.story({
  render: renderCard(
    'outlined',
    `
      <a angTextLink angCardAction href="https://example.com">Learn more</a>
      <p angCardFreeContent style="margin: 0">Free content at the bottom of the card, after the actions.</p>
    `,
  ),
});

/** The whole card is a link, so it has no actions. */
export const Clickable = meta.story({
  args: {
    eyebrow: 'App',
    label: 'ASCT+B Reporter',
    content: 'Explore relationships between anatomical structures, cell types, and biomarkers.',
    link: 'https://apps.humanatlas.io/asctb-reporter/',
    external: true,
  },
  render: renderCard('outlined'),
});

export const ClickableWithIcon = meta.story({
  args: {
    ...Clickable.input.args,
    eyebrow: undefined,
    icon: 'ang:asctb',
  },
  render: renderCard('outlined'),
});

export const ResponsiveCardGroup = meta.story({
  args: {
    icon: 'ang:data',
  },
  render: (args) => ({
    props: args,
    styles: [':host { display: grid; grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr)); gap: 1.5rem; }'],
    template: `
      @for (i of [1, 2, 3, 4, 5, 6, 7, 8, 9]; track i) {
        <ang-card variant="outlined" [label]="label" [icon]="icon">
          {{ content }}
          ${LINK_ACTIONS}
        </ang-card>
      }
    `,
  }),
});

/** The card's content comes from one `data` object, such as an item from a list. */
export const FromData = meta.story({
  args: {
    data: {
      label: 'ASCT+B Reporter',
      description: 'Explore relationships between anatomical structures, cell types, and biomarkers.',
      icon: 'ang:asctb',
      link: 'https://apps.humanatlas.io/asctb-reporter/',
    },
  },
  render: (args) => ({
    props: args,
    template: `<ang-card variant="outlined" [data]="data" external />`,
  }),
});
