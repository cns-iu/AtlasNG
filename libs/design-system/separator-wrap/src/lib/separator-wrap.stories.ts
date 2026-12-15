import { argsToTemplate, moduleMetadata } from '@storybook/angular';
import preview from '@atlasng/design-system/storybook/preview';
import { DEFAULT_SEPARATOR_WRAP_CHARACTERS, SeparatorWrap } from './separator-wrap';

/** Inline styles of the narrow container that forces the text to wrap. */
const CONTAINER_STYLE = `width: 14rem; padding: 1rem; border: 1px dashed var(--mat-sys-outline-variant);
  border-radius: var(--mat-sys-corner-medium); font: var(--mat-sys-body-medium);`;

/** Strings without spaces that overflow a narrow container unless they get break opportunities. */
const EXAMPLES = [
  { label: 'URL', text: 'https://apps.humanatlas.io/eui/?organ=kidney&sex=female&tab=anatomical-structures' },
  { label: 'IRI', text: 'http://purl.obolibrary.org/obo/UBERON_0002113' },
  { label: 'File name', text: 'hra_v2.3_asct-b_kidney-cortex_2026-11-12.final.xlsx' },
];

/**
 * Inputs under their template aliases, the names Compodoc gives the controls. The component's own arg types use the
 * property names `text` and `characters`, which the template can't bind.
 */
interface SeparatorWrapArgs {
  /** Text to render. */
  angSeparatorWrap: string;
  /** Symbols to break after. */
  angSeparatorWrapCharacters?: string | readonly string[];
}

const meta = preview.type<{ args: SeparatorWrapArgs }>().meta({
  component: SeparatorWrap,
  title: 'Design System/Separator Wrap',
  args: {
    angSeparatorWrap: EXAMPLES[0].text,
    angSeparatorWrapCharacters: [...DEFAULT_SEPARATOR_WRAP_CHARACTERS],
  },
  argTypes: {
    angSeparatorWrapCharacters: {
      description: 'Symbols to break after, as a string of characters or a list of symbols.',
    },
  },
  decorators: [
    moduleMetadata({
      imports: [SeparatorWrap],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `
      <p style="${CONTAINER_STYLE}">
        <span ${argsToTemplate(args)}></span>
      </p>
    `,
  }),
});

export const Default = meta.story();

/** A long URL, an IRI, and a file name in a narrow container, each wrapping after its separators. */
export const Examples = meta.story({
  argTypes: {
    angSeparatorWrap: { table: { disable: true } },
  },
  render: (args) => ({
    props: { ...args, examples: EXAMPLES },
    template: `
      <dl style="${CONTAINER_STYLE} margin: 0;">
        @for (example of examples; track example.label) {
          <dt style="font: var(--mat-sys-label-medium); color: var(--mat-sys-on-surface-variant);">
            {{ example.label }}
          </dt>
          <dd style="margin: 0 0 1rem;">
            <span [angSeparatorWrap]="example.text" [angSeparatorWrapCharacters]="angSeparatorWrapCharacters"></span>
          </dd>
        }
      </dl>
    `,
  }),
});

/** Break only after slashes, so a path wraps between its segments. */
export const CustomCharacters = meta.story({
  args: {
    angSeparatorWrap: '/usr/local/share/applications/human-reference-atlas/kidney.desktop',
    angSeparatorWrapCharacters: '/',
  },
});

/** The same text with and without the component, so the difference in wrapping is visible side by side. */
export const Comparison = meta.story({
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 1rem;">
        <p style="${CONTAINER_STYLE}">
          <strong style="display: block; margin-bottom: 0.5rem;">Without</strong>
          <span>{{ angSeparatorWrap }}</span>
        </p>
        <p style="${CONTAINER_STYLE}">
          <strong style="display: block; margin-bottom: 0.5rem;">Separator wrap</strong>
          <span ${argsToTemplate(args)}></span>
        </p>
      </div>
    `,
  }),
});
