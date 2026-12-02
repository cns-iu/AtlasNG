# @atlasng/labs

Experimental AtlasNG components that are still being designed. Labs APIs may change or be removed in any release, including patch releases; components that stabilize move to [`@atlasng/design-system`](../design-system/README.md).

Preview the components in the [AtlasNG Storybook](https://cns-iu.github.io/AtlasNG/).

## Installation

```bash
npm install @atlasng/labs
```

Labs builds on `@atlasng/design-system`, so follow its [setup steps](../design-system/README.md#setup) first.

## Components

| Entry point                    | Exports                                                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `@atlasng/labs/cookie-modal`   | `CookieModal`, its data and provider types, `provideCookieModalPermissionsRequest()`, and `provideCookieModalMessages`        |
| `@atlasng/labs/grid-container` | `GridContainer`                                                                                                               |
| `@atlasng/labs/header-shell`   | `HeaderShell`, `HeaderShellAction`, `NavigationMenu`, `NavigationContainer`, and their `provide<Component>Messages` functions |
| `@atlasng/labs/i18n`           | `provideLabsMessages`, `LABS_MESSAGES`, `LabsMessages`                                                                        |

Token override mixins (`cookie-modal-overrides` and `header-shell-overrides`) are available through `@use '@atlasng/labs' as labs;`.

`NavigationContainer` fills the visible window below the header shell. When the header shell is taller than 3.5rem, put both in a full-height flex column (for example `display: flex; flex-direction: column; height: 100dvh`) and the container fills the space left below the header.

`NavigationContainer` sets `--ang-header-shell-height` to the header shell's height (3.5rem) for the page content inside it, so sticky elements can stay below the header.

## Localization

Components default to English text built on the [core localization API](../core/README.md#localization). `provideLabsMessages` from `@atlasng/labs/i18n` sets the text of every labs component at once, keyed by component (`cookieModal`, `headerShell`, `navigationContainer`, and `navigationMenu`):

```ts
import { provideLabsMessages } from '@atlasng/labs/i18n';

provideLabsMessages({
  headerShell: { logoLabel: 'Zur Startseite', appsMenuLabel: 'App-Umschalter' },
  cookieModal: { allowCategoryLabel: ({ title }) => `${title}-Cookies erlauben` },
});
```

Each component's own provider, such as `provideHeaderShellMessages`, takes precedence for a subtree, and its `messages` input for one instance; the cookie modal takes `messages` in its dialog data instead. The header shell's skip link reads the design-system `skipLink` messages.
