# @atlasng/nx-plugin

[Nx](https://nx.dev/) plugin for AtlasNG and other Nx Angular workspaces. It sets up the shared tooling packages, infers Compodoc targets, provides release and Figma token SCSS executors and ships an `nx.json` preset.

## Installation

```bash
npx nx add @atlasng/nx-plugin
```

`nx add` installs the plugin and runs its [`init` generator](#init-generator).

## Init generator

`npx nx g @atlasng/nx-plugin:init` sets up a new or existing workspace:

- adds `@atlasng/eslint-plugin`, `@atlasng/prettier-config`, `@atlasng/commitlint-config` and `@atlasng/tsconfig` as devDependencies, using the version ranges in the plugin's own optional `peerDependencies` (`nx release` keeps them in step with the released config packages)
- writes a thin root `eslint.config.mjs` built on the `@atlasng/eslint-plugin` configs, with the Angular selector prefix and an `@nx/enforce-module-boundaries` block to adjust
- sets the `prettier` key in `package.json` to `@atlasng/prettier-config` (a default Nx `.prettierrc` that only sets `singleQuote` is removed)
- writes `commitlint.config.mjs` extending `@atlasng`
- makes `tsconfig.base.json` extend `@atlasng/tsconfig/angular.json` (or `node.json` with `--tsconfigPreset=node`)
- registers the plugin in `nx.json`
- registers the [sync generator](#sync-generator) under `sync.globalGenerators` (storing `--prefix` in its options) and runs it

It never overwrites existing custom configuration: an existing ESLint, Prettier or commitlint config, or a different `extends` in `tsconfig.base.json`, is kept and a warning explains what to change by hand. Running it again changes nothing.

| Option            | Default                                  | Description                                      |
| ----------------- | ---------------------------------------- | ------------------------------------------------ |
| `prefix`          | the `nx.json` generator prefix, or `app` | Angular selector prefix for the ESLint rules     |
| `tsconfigPreset`  | `angular`                                | The `@atlasng/tsconfig` preset to extend         |
| `skipPackageJson` | `false`                                  | Do not add the config packages to `package.json` |
| `skipFormat`      | `false`                                  | Do not format the changed files                  |

## Sync generator

`@atlasng/nx-plugin:sync` is a global [sync generator](https://nx.dev/concepts/sync-generators) that keeps the files every workspace shares up to date. `init` registers it; to add it by hand:

```json
{
  "sync": {
    "globalGenerators": ["@atlasng/nx-plugin:sync"],
    "generatorOptions": {
      "@atlasng/nx-plugin:sync": {
        "prefix": "ang",
        "extraScopes": ["release"],
        "exclude": []
      }
    }
  }
}
```

`npx nx sync` applies the changes and `npx nx sync:check` fails when a managed file has drifted, which makes it a good CI step.

| Option        | Default                                  | Description                                                                          |
| ------------- | ---------------------------------------- | ------------------------------------------------------------------------------------ |
| `prefix`      | the `nx.json` generator prefix, or `app` | Angular selector prefix used in the managed files and the Angular generator defaults |
| `extraScopes` | `[]`                                     | Commit scopes added to the project names in `conventionalCommits.scopes`             |
| `exclude`     | `[]`                                     | Managed-file ids or paths to leave alone; a directory skips everything below it      |

| Id                     | File                                           | Strategy                                                                                                                                    |
| ---------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `editorconfig`         | `.editorconfig`                                | Whole file                                                                                                                                  |
| `gitattributes`        | `.gitattributes`                               | Whole file                                                                                                                                  |
| `nvmrc`                | `.nvmrc`                                       | Whole file                                                                                                                                  |
| `husky-commit-msg`     | `.husky/commit-msg`                            | Whole file, executable                                                                                                                      |
| `husky-pre-commit`     | `.husky/pre-commit`                            | Whole file, executable                                                                                                                      |
| `testing-instructions` | `.github/instructions/testing.instructions.md` | Whole file                                                                                                                                  |
| `angular-instructions` | `.github/instructions/angular.instructions.md` | Whole file with the prefix filled in                                                                                                        |
| `skills`               | `.agents/skills/atlasng-*`                     | Whole files; `atlasng-*` skills and files the plugin no longer ships are removed. Other skills, such as the Nx ones, are never touched      |
| `vscode-extensions`    | `.vscode/extensions.json`                      | JSON merge: union of `recommendations`                                                                                                      |
| `vscode-settings`      | `.vscode/settings.json`                        | JSON merge: Nx Console generator allow and block lists; `conventionalCommits.scopes` is set to the sorted project names plus `extraScopes`  |
| `mcp`                  | `.mcp.json`                                    | JSON merge: the `angular-cli` MCP server                                                                                                    |
| `claude-settings`      | `.claude/settings.json`                        | JSON merge: the Nx Claude Code marketplace and plugin                                                                                       |
| `nx-json`              | `nx.json`                                      | JSON merge: `namedInputs`, `targetDefaults` and `generators` from [`presets/nx.json`](#nx-preset), plus `prefix` for the Angular generators |
| `agents-md`            | `AGENTS.md`                                    | Marker block between `<!-- atlasng configuration start -->` and `<!-- atlasng configuration end -->`, appended when missing                 |

A JSON merge keeps every local key:

- Objects are merged key by key.
- Arrays keep every local entry and get the missing shared entries appended. An object entry counts as present when a local entry has the same identity keys: `plugin`, `type`, `name`, `id`, `glob`, `input`, `target`, `projects`, `dependencies`, `fileset`, `runtime`, `env` and `dependentTasksOutputFiles` are compared by value, and `externalDependencies` by presence. The matched local entry keeps its values and only gets the keys and array items it lacks. A customised entry, such as an Angular budget `{ "type": "initial", "maximumWarning": "600kb" }`, is therefore kept and the preset's `initial` budget is not added next to it.
- Other values, such as strings, numbers and booleans outside array entries, are always set to the shared value, so preset updates reach every workspace. A local change to one of them, for example `targetDefaults.test.options.coverageThresholds`, is reverted by `nx sync` and reported by `nx sync:check`. Override such values in the project's `project.json`, which takes precedence over `targetDefaults`, or exclude `nx-json`.

A file is only rewritten when its parsed value changes, so comments survive a run with nothing to do. Removing a shared entry from every workspace, or changing a value inside an existing array entry, therefore needs a migration.

Nx caches sync results in the daemon and does not see a file mode change on its own. If only the executable bit of a hook was lost, run `NX_DAEMON=false npx nx sync`.

## Inferred Compodoc targets

When the plugin is registered in `nx.json`, every project with an `ng-package.json`, a `tsconfig.lib.json` and a `project.json` or `package.json` gets two targets:

| Target           | Description                                                      |
| ---------------- | ---------------------------------------------------------------- |
| `build-compodoc` | Builds the static API docs to `dist/compodoc/<project>` (cached) |
| `compodoc`       | Serves the API docs and rebuilds them on change (continuous)     |

Projects that also have a `.storybook` directory get a third target:

| Target                     | Description                                                                     |
| -------------------------- | ------------------------------------------------------------------------------- |
| `build-storybook-compodoc` | Builds the Compodoc JSON that Storybook reads to `.storybook/compodoc` (cached) |

ng-packagr secondary entry points are skipped. The targets run `npx compodoc`, so the workspace needs `@compodoc/compodoc` installed. `build-storybook-compodoc` then sorts and renumbers the JSON, so it is the same on every run. The target names are options:

```json
{
  "plugins": [
    {
      "plugin": "@atlasng/nx-plugin",
      "options": {
        "buildCompodocTargetName": "build-compodoc",
        "compodocTargetName": "compodoc",
        "buildStorybookCompodocTargetName": "build-storybook-compodoc"
      }
    }
  ]
}
```

## Changelog renderer

`@atlasng/nx-plugin/changelog-renderer` extends the default Nx changelog renderer to clean up the "Thank You" section:

- Authors and `Co-authored-by` trailers are resolved through the repository's [`.mailmap`](https://git-scm.com/docs/gitmailmap), so a person who commits under several names or emails is thanked once.
- AI coding assistants (Claude and GitHub Copilot) are left out. Nx already skips `[bot]` accounts.

Nx only finds a GitHub `@username` for an email that is a GitHub noreply address or public on a GitHub profile. Map each identity to the person's noreply address to get the username reliably:

```text
Jane Doe <12345+janedoe@users.noreply.github.com> <jane@example.com>
```

Set the renderer for project and release group changelogs in `nx.json`:

```json
{
  "release": {
    "changelog": {
      "projectChangelogs": {
        "renderer": "@atlasng/nx-plugin/changelog-renderer"
      }
    }
  }
}
```

A release group's own `changelog` options replace `projectChangelogs`, so set the renderer there too.

## Executors

### `release-notes`

Combines the `CHANGELOG.md` sections of a fixed release group into one set of GitHub release notes. Projects whose section only records a version bump are left out, and projects without a section for the version are left out with a warning. Version headings may carry a date (`## 1.2.3 (2026-01-02)`), no date (`## 1.2.3`) or a compare link (`## [1.2.3](...)`). The group's projects come from `nx.json` and may be names, globs, directories or tags.

| Option   | Default     | Description                                                                         |
| -------- | ----------- | ----------------------------------------------------------------------------------- |
| `group`  | `libraries` | Release group name in `nx.json`                                                     |
| `tag`    | (required)  | Release tag, for example `v1.2.3`; the version is read with the group's tag pattern |
| `output` |             | File to write the notes to, relative to the workspace root                          |

```json
{
  "targets": {
    "release-notes": {
      "executor": "@atlasng/nx-plugin:release-notes",
      "options": { "group": "libraries" }
    }
  }
}
```

Use `--output` in CI: without it the notes go to stdout, mixed with the Nx task header and summary.

```bash
npx nx run @atlasng/monorepo:release-notes --tag=v1.2.3 --output=tmp/release-notes.md
gh release create v1.2.3 --notes-file tmp/release-notes.md
```

### `bootstrap-npm-packages`

npm trusted publishing can only be configured for packages that already exist on the registry. This executor builds every project with an `nx-release-publish` target that is not on npm yet, publishes each one with `npm publish` (dependencies first, attached to the terminal so npm can wait for two-factor authentication), then runs `npm trust github` so later releases can be published from CI.

- Packages already on npm are skipped. Only an `E404` from `npm view` counts as "not published"; any other `npm view` failure, such as a network or authentication error, stops the executor before anything is built or published.
- A failed `npm publish` stops the executor, because later packages may depend on the package.
- A failed `npm trust` does not stop the remaining packages, but the executor fails and prints the `npm trust github` command for each affected package. A rerun skips these packages because they now exist on npm, so run the printed commands by hand.
- On Windows, `npm` and `npx` are run through the shell, because they are `.cmd` scripts.

| Option       | Default             | Description                                         |
| ------------ | ------------------- | --------------------------------------------------- |
| `repository` | the `origin` remote | GitHub repository (`owner/name`) allowed to publish |
| `workflow`   | `publish.yml`       | Workflow file that publishes the packages           |
| `dryRun`     | `false`             | Only print the commands that would run              |

```bash
npm login
npx nx run @atlasng/monorepo:bootstrap-npm-packages --dryRun
npx nx run @atlasng/monorepo:bootstrap-npm-packages
```

### `generate-palettes-scss`

Generates Angular Material core palette maps (`$_palettes`, `$primary-palette` and `$tertiary-palette`) from the `palettes` group of a Figma palette tokens JSON export and, when the tokens have an `ext` group, an `$ext-palettes` map of extension palettes. Palette and group names match case-insensitively, ignoring separators, and both flat (`Primary 40`) and nested (`Primary.40`) exports work. The executor fails when a required tone is missing or is not a six-digit hex color. The file starts with a banner naming the Nx target that regenerates it.

| Option   | Default                                      | Description                                              |
| -------- | -------------------------------------------- | -------------------------------------------------------- |
| `input`  | (required)                                   | Palette tokens JSON file, relative to the workspace root |
| `output` | `<input name>.palettes.scss` next to `input` | Output SCSS file, relative to the workspace root         |

```json
{
  "targets": {
    "generate-palettes-scss": {
      "executor": "@atlasng/nx-plugin:generate-palettes-scss",
      "options": {
        "input": "{projectRoot}/src/theme/palette.tokens.json",
        "output": "{projectRoot}/src/theme/_palettes.scss"
      }
    }
  }
}
```

```bash
npx nx run my-theme:generate-palettes-scss
```

### `generate-shape-scss`

Generates a `$shape-overrides` SCSS map from the `Corner` group of a Figma shape tokens JSON export. Each supported key (`none`, `extra-small`, `extra-small-top`, `small`, `medium`, `large`, `large-top`, `large-start`, `large-end`, `extra-large`, `extra-large-top`, `full`) becomes a `corner-<key>` entry; `-top`, `-start` and `-end` keys only round those corners. Other keys are ignored, and a supported key without a numeric `$value` fails the executor. The file starts with a banner naming the Nx target that regenerates it.

| Option   | Default                                   | Description                                            |
| -------- | ----------------------------------------- | ------------------------------------------------------ |
| `input`  | (required)                                | Shape tokens JSON file, relative to the workspace root |
| `output` | `<input name>.shape.scss` next to `input` | Output SCSS file, relative to the workspace root       |

```json
{
  "targets": {
    "generate-shape-scss": {
      "executor": "@atlasng/nx-plugin:generate-shape-scss",
      "options": {
        "input": "{projectRoot}/src/theme/shape.tokens.json",
        "output": "{projectRoot}/src/theme/_shape.scss"
      }
    }
  }
}
```

```bash
npx nx run my-theme:generate-shape-scss
```

### `generate-typography-scss`

Generates a `$typography` map of font families and weights from the `Static` group of a Figma font tokens JSON export, and a `$typography-overrides` map of the Angular Material typescale styles from the `Static` group of a typescale tokens JSON export. The file starts with a banner naming the Nx target that regenerates it.

Every font family ends with the `fallback` stack, so text uses a similar system font instead of the browser's default serif font while web fonts load.

Token names ignore case and separators, so `Line height` and `line-height` both work. A style's `weight-prominent` variable becomes `<style>-weight-prominent`. Material only reads the label large and label medium ones, so emit the rest with `ds.prominent-weights` from [`@atlasng/design-system`](../../design-system/README.md#prominent-weights).

Figma exports a typescale variable that aliases another collection, such as a font family from Font Theme, with the value from that collection's default (first) mode, not the mode being exported. Before exporting a brand's typescale mode, move that brand's mode first in both collections, or the export carries another brand's fonts.

| Option          | Default                                                    | Description                                                                                  |
| --------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `input`         | (required)                                                 | Font tokens JSON file, relative to the workspace root                                        |
| `typescale`     | (required)                                                 | Typescale tokens JSON file, relative to the workspace root                                   |
| `output`        | `<input name>.typography.scss` next to `input`             | Output SCSS file, relative to the workspace root                                             |
| `plainVariable` | `false`                                                    | Append ` Variable` to the plain font family name (and the matching typescale fonts)          |
| `brandVariable` | `false`                                                    | Append ` Variable` to the brand font family name (and the matching typescale fonts)          |
| `fallback`      | `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` | Font stack appended to every font family. Must include a generic family such as `sans-serif` |

```json
{
  "targets": {
    "generate-typography-scss": {
      "executor": "@atlasng/nx-plugin:generate-typography-scss",
      "options": {
        "input": "{projectRoot}/src/theme/font.tokens.json",
        "typescale": "{projectRoot}/src/theme/typescale.tokens.json",
        "output": "{projectRoot}/src/theme/_typography.scss",
        "plainVariable": true
      }
    }
  }
}
```

```bash
npx nx run my-theme:generate-typography-scss
```

### `last-modified-dates`

Writes a JSON file that maps page routes to the timestamp (milliseconds since the Unix epoch) of the last Git commit that changed each page's source file, for `ang-last-modified` from [`@atlasng/design-system`](../../design-system/README.md). Layout, style, and component changes don't affect the dates.

- A route with one `:param` segment, such as `/dataset/:datasetId`, gets one entry per file matched by its `source` glob, named after the file without its extension.
- A route without a `:param` that matches several files gets the latest timestamp.
- Only files tracked by Git are used. Uncommitted new files are left out with a warning.
- The executor warns in a shallow clone, where every file would get the timestamp of the latest commit. In GitHub Actions, check out the full history with `fetch-depth: 0`.

| Option       | Default    | Description                                                                        |
| ------------ | ---------- | ---------------------------------------------------------------------------------- |
| `pages`      | (required) | Routes and their source file or glob, relative to the workspace root               |
| `outputFile` | (required) | JSON file to write, relative to the workspace root, usually in the app's `public/` |

```json
{
  "targets": {
    "last-modified-dates": {
      "executor": "@atlasng/nx-plugin:last-modified-dates",
      "cache": false,
      "options": {
        "outputFile": "apps/portal/public/last-modified.json",
        "pages": [
          { "route": "/dataset/:datasetId", "source": "apps/portal/public/assets/datasets/*.json" },
          { "route": "/about", "source": "apps/portal/content/about.yaml" }
        ]
      }
    },
    "build": { "dependsOn": ["last-modified-dates", "^build"] },
    "serve": { "dependsOn": ["last-modified-dates"] }
  }
}
```

Load the file in the app with `inject(LastModifiedDates).loadFromUrl('last-modified.json')`, and add it to `.gitignore`, since it is regenerated on every build.

## Nx preset

`presets/nx.json` holds the shared `namedInputs`, `targetDefaults` and `generators` defaults (without a selector prefix). It is **not** meant to be used through `nx.json` `"extends"`.

Nx merges an extended `nx.json` with a shallow, top-level spread (`{ ...preset, ...nxJson }`), which was confirmed with Nx 23.2 and 24.1:

- a top-level key present in both files, such as `targetDefaults`, `namedInputs`, `generators` or `plugins`, is taken entirely from the local `nx.json`; nothing from the preset's copy survives, not even entries the local file does not mention
- a key only in the preset is used as is
- `updateNxJson` in generators writes back every top-level key that differs from the preset, so the first generator that adds a target default copies the whole preset key into the local file

Every real workspace needs local `targetDefaults`, `namedInputs` and `generators`, so `extends` would drop the preset's values. The [sync generator](#sync-generator) merges these keys into `nx.json` instead.

## Migrations

`migrations.json` is registered through `nx-migrations` in `package.json`, so breaking changes can ship as migrations that run with `npx nx migrate @atlasng/nx-plugin@latest`. There are none yet.
