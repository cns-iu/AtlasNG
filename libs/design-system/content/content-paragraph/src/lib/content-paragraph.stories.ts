import preview from '@atlasng/design-system/storybook/preview';
import { ContentParagraph } from './content-paragraph';

/** Story-only args, such as the projected text. */
type ContentParagraphArgs = { content: string };

const meta = preview.type<{ args: ContentParagraphArgs }>().meta({
  component: ContentParagraph,
  title: 'Design System/Content/Content Paragraph',
  args: {
    content:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec a diam lectus. Sed sit amet ipsum mauris. ' +
      'Maecenas congue ligula ac quam viverra nec consectetur ante hendrerit.',
  },
  argTypes: {
    content: {
      control: 'text',
      description: 'The text projected into the paragraph.',
    },
  },
  render: (args) => ({
    props: args,
    template: `<ang-content-paragraph>{{ content }}</ang-content-paragraph>`,
  }),
});

export const Default = meta.story();
