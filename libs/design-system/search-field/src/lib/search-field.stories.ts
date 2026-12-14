import { normalizeSearchText, provideSearch, SearchEngine, SearchIndex, withCustomEngine } from '@atlasng/cdk/search';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { applicationConfig } from '@storybook/angular';
import preview from '../../../.storybook/preview';
import { SearchField } from './search-field';

const ORGANS = [
  'Bone Marrow',
  'Brain',
  'Eye',
  'Fallopian Tube',
  'Heart',
  'Kidney',
  'Large Intestine',
  'Liver',
  'Lung',
  'Lymph Node',
  'Ovary',
  'Pancreas',
  'Pâncreas Accessório',
  'Placenta',
  'Prostate',
  'Skin',
  'Small Intestine',
  'Spleen',
  'Thymus',
  'Ureter',
  'Urinary Bladder',
  'Uterus',
  'Vasculature',
  'Vésicule Biliaire',
];

/** A search engine that only matches values starting with the term, ignoring case and accents. */
class StartsWithSearchEngine implements SearchEngine {
  createIndex<T>(items: readonly T[]): SearchIndex<T> {
    const values = items.map(String);
    const matches = (value: string, term: string) => normalizeSearchText(value).startsWith(normalizeSearchText(term));
    return {
      search: ({ term }) =>
        items.flatMap((item, index) =>
          matches(values[index], term)
            ? [
                {
                  item,
                  matches: [{ field: 'value', value: values[index], ranges: [[0, term.trim().length] as const] }],
                },
              ]
            : [],
        ),
      suggest: (term, limit) =>
        values
          .filter((value) => matches(value, term))
          .slice(0, limit)
          .map((value) => ({ value, ranges: [[0, term.trim().length] as const] })),
    };
  }
}

const meta = preview.meta({
  component: SearchField,
  title: 'Design System/Search Field',
  args: {
    placeholder: '',
    disabled: false,
    value: '',
  },
  argTypes: {
    disabled: {
      control: 'boolean',
    },
    debounce: {
      control: 'number',
    },
  },
  render: (args) => ({
    props: args,
    styles: ['ang-search-field { max-width: 36.25rem; }'],
  }),
});

export const Default = meta.story({
  args: {
    items: ORGANS,
  },
});

export const HighlightedSuggestions = meta.story({
  args: {
    items: ORGANS,
    label: 'Search organs',
    placeholder: 'Try "pancreas" or "vesicule"',
    value: 'pa',
  },
});

export const ExplicitSuggestions = meta.story({
  args: {
    suggestions: ['Kidney', 'Kidney, left', 'Kidney, right'],
    label: 'Search remote organs',
    value: 'kid',
  },
});

export const CustomEngine = meta.story({
  args: {
    items: ORGANS,
    label: 'Search organs by prefix',
  },
  decorators: [
    applicationConfig({
      providers: [
        provideSearch(
          {},
          withCustomEngine(() => new StartsWithSearchEngine()),
        ),
      ],
    }),
  ],
});

export const Disabled = meta.story({
  args: {
    items: ORGANS,
    disabled: true,
    value: 'Heart',
  },
});

export const Localized = meta.story({
  args: {
    items: ORGANS,
    value: 'Heart',
  },
  decorators: [
    applicationConfig({
      providers: [provideDesignSystemMessages({ searchField: { label: 'Suchen', clearLabel: 'Suche löschen' } })],
    }),
  ],
});
