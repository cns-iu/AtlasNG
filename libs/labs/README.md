# @atlasng/labs

Experimental AtlasNG components that are still being designed. Labs APIs may change or be removed in any release, including patch releases; components that stabilize move to [`@atlasng/design-system`](../design-system/README.md).

Preview the components in the [AtlasNG Storybook](https://cns-iu.github.io/AtlasNG/).

## Installation

```bash
npm install @atlasng/labs
```

Labs builds on `@atlasng/design-system`, so follow its [setup steps](../design-system/README.md#setup) first.

## Components

| Entry point                    | Exports                                                                                                                |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `@atlasng/labs/cookie-modal`   | `CookieModal`, its data and provider types, `provideCookieModalPermissionsRequest()`, and `provideCookieModalMessages` |
| `@atlasng/labs/grid-container` | `GridContainer`                                                                                                        |
| `@atlasng/labs/i18n`           | `provideLabsMessages`, `LABS_MESSAGES`, `LabsMessages`                                                                 |

The `cookie-modal-overrides` token override mixin is available through `@use '@atlasng/labs' as labs;`.

## Localization

Components default to English text built on the [core localization API](../core/README.md#localization). `provideLabsMessages` from `@atlasng/labs/i18n` sets the text of every labs component at once, keyed by component (`cookieModal`):

```ts
import { provideLabsMessages } from '@atlasng/labs/i18n';

provideLabsMessages({
  cookieModal: { allowCategoryLabel: ({ title }) => `${title}-Cookies erlauben` },
});
```

Each component's own provider, such as `provideCookieModalMessages`, takes precedence for a subtree; the cookie modal takes `messages` in its dialog data instead of an input.
