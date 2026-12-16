# internal-storybook

This internal library provides the shared Storybook configuration and themes for AtlasNG. It also hosts the composition Storybook that combines the design-system, labs, content-blocks, kg-explorer, and dashboard Storybooks.

Start the full local composition with:

```sh
npx nx storybook internal-storybook
```

Nx starts every referenced Storybook before the composition. The local ports are:

| Storybook      | Port |
| -------------- | ---: |
| Composition    | 4400 |
| design-system  | 4401 |
| labs           | 4402 |
| content-blocks | 4403 |
| kg-explorer    | 4404 |
| dashboard      | 4405 |

## Writing stories

Stories use [CSF Next](https://storybook.js.org/docs/api/csf/csf-next). Each library's `.storybook/preview.ts` calls `definePreview` with `createStorybookPreview`, and stories import that preview through the library's `@atlasng/<library>/storybook/preview` alias in `tsconfig.base.json`:

```ts
import preview from '@atlasng/design-system/storybook/preview';

const meta = preview.meta({ component: Heading, title: 'Design System/Content/Heading' });

export const Default = meta.story({ args: { level: 2 } });
```

Add the same alias for each new library with a Storybook. Keep it ending in `/preview`, because Storybook only indexes stories whose preview import does.

Type story-only args that aren't component inputs with `preview.type<{ args: { content: string } }>().meta(...)`. Add addons with preview annotations to `PREVIEW_ADDONS` in [`src/index.ts`](src/index.ts), because a CSF Next preview ignores the preview annotations of the addons in `main.ts`. Keep [`src/main.ts`](src/main.ts) free of browser-only imports, because Node loads it.

Storybook reads a component's inputs, their JSDoc, and their controls from Compodoc, so only add `argTypes` for what it can't infer: story-only args, ranges, and options for union types it can't resolve, such as aliases from another entry point or package. The shared preview types nullable primitive inputs, such as `string | null`, as their primitive so they get a text, number, or boolean control.

## Toolbar globals workaround

Storybook doesn't send toolbar globals, such as the theme and background, to composed Storybooks ([storybookjs/storybook#15805](https://github.com/storybookjs/storybook/issues/15805), [#20001](https://github.com/storybookjs/storybook/issues/20001), [#30058](https://github.com/storybookjs/storybook/issues/30058)). As a workaround, [`.storybook/manager.ts`](.storybook/manager.ts) registers an addon that forwards them to each composed Storybook. Storybook 11 still doesn't, so remove it once Storybook does this itself.

## Theme SCSS

The `src/themes/<theme>/_palettes.scss`, `_shape.scss`, and `_typography.scss` files are generated from the theme's Figma `*.tokens.json` files. Regenerate them with:

```sh
npx nx run internal-storybook:generate-palettes-scss:<theme>
npx nx run internal-storybook:generate-shape-scss:<theme>
npx nx run internal-storybook:generate-typography-scss:<theme>
```

Figma's "HRA & CNS" mode feeds both the `cns` and `hra` token files. Before exporting typescale tokens, see the [export note](../../tooling/nx-plugin/README.md#generate-typography-scss) on mode order.
