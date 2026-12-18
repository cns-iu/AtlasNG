<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->

## AtlasNG Quick Start

- Stack: Nx 23 + Angular 22 monorepo, package manager is npm (`package.json` has no workspace manager override).
- Use `npx nx` for local commands in this repo (matches existing README examples and avoids global CLI drift).
- Primary projects:
  - `AtlasNG` (application)
  - `analytics`, `cdk`, `common`, `content-blocks`, `core`, `design-system`, `labs`, `kg-explorer`, `dashboard` (publishable libraries)
  - `internal-storybook` (internal Storybook configuration and composition)
  - `nx-plugin`, `eslint-plugin`, `commitlint-config`, `prettier-config`, `tsconfig` (publishable tooling packages in `libs/tooling/`)
  - `icons` (publishable resource packages in `libs/resources/`)
- Release groups (see "Releasing" in [README.md](README.md)): libraries are listed by name in the fixed `libraries` group in `nx.json`; application libraries live in `libs/applications/`, tooling packages in `libs/tooling/`, and resource packages in `libs/resources/`, and all three are versioned independently. Add new publishable libraries to the `libraries` group explicitly.

## AI Customizations

- This root `AGENTS.md` is the shared, always-on instruction source for Codex and GitHub Copilot.
- Reusable task workflows live in `.agents/skills/`. `.github/skills` is a symlink to it for GitHub Copilot, so `nx configure-ai-agents --check` passes; never add files or copies there.
- GitHub Copilot-specific, file-pattern guidance lives in `.github/instructions/`.
- Don't edit the Nx skills in `.agents/skills/` (`nx-*`, `monitor-ci`, `link-workspace-packages`); `nx configure-ai-agents` overwrites them. Put repo-specific overrides in the next section.

## Overrides for Nx Skills

These take precedence over the Nx-generated skills.

- `nx-import`: this repository uses ESLint 10 (`eslint@^10`), which Nx 24 supports. Ignore the skill's advice to pin ESLint 9, and align imported packages and any `overrides` with ESLint 10.
- `monitor-ci`:
  - Delegate every Nx Cloud MCP request to a dedicated `ci-monitor-subagent`. Each invocation makes exactly one MCP call, returns its structured result, and exits.
  - The orchestrator may run the deterministic scripts and read-only local Git or Nx checks directly, but must not poll CI or call Nx Cloud MCP tools itself.
  - Don't ask for confirmation before read-only status retrieval, the decision scripts, or local verification the workflow already requires.
  - Ask for confirmation before applying or rejecting a self-healing fix, rerunning environment state, creating commits, or pushing, unless the user explicitly authorized that action in the current request.
  - Don't use CI-provider watch or polling commands; let the subagent-driven Nx Cloud flow control polling.

## High-Value Commands

- Install deps: `npm install`
- List projects: `npx nx show projects`
- Serve app: `npx nx serve AtlasNG`
- Build all: `npx nx run-many -t build`
- Test all: `npx nx run-many -t test`
- Lint all: `npx nx run-many -t lint`
- Test a single project: `npx nx test <project>` (example: `npx nx test cdk`)

## Project-Specific Workflows

- Design-system Storybook:
  - Dev: `npx nx storybook design-system`
  - Static build: `npx nx build-storybook design-system`
- Compodoc for libraries:
  - Build docs: `npx nx build-compodoc <project>`
  - Live docs: `npx nx compodoc <project>`
- Local npm registry target exists at workspace root:
  - `npx nx local-registry @atlasng/monorepo`

## Design-System CSS Class Naming

- Name design-system-owned CSS classes using `ang-<component>` for the component root and `ang-<component>--<class>` for its elements, variants, and states.
- Use kebab case for both `<component>` and `<class>`. The component name should normally match the Angular selector without the `ang-` prefix or, when more appropriate, the component directory name.
- Examples: `ang-cookie-banner`, `ang-cookie-banner--title`, `ang-navigation-toggle--selected`, and `ang-text-link--icons`.
- Do not use a single hyphen to separate the component and class. For example, use `ang-cookie-banner--title`, not `ang-cookie-banner-title`.
- Apply the convention consistently to static template classes, component or directive host classes, SCSS selectors, classes added through Angular APIs such as `Renderer2`, and design-system classes used in stories and tests.
- Classes supplied through dynamic bindings such as `[class]="definition.classes"` are consumer- or data-owned and do not have to follow this convention. Do not rename their values solely to satisfy the design-system pattern.
- Third-party framework classes such as Angular Material icon classes are exempt.
- When renaming a class, update its templates, styles, TypeScript references, stories, and tests together.

## Code Naming

- Don't prefix TypeScript names or file names with `ang`/`Ang`/`ANG_`. Selectors (`ang-cookie-banner`, `[angAnyLink]`) and CSS classes keep the `ang` prefix. For example, write `provideIcons`, `ICONS_FONT_SET`, and `providers.ts`, not `provideAngIcons`, `ANG_ICONS_FONT_SET`, or `ang-icons.ts`.
- Exceptions: `AngError`, and the `angIcon*` SVG literal exports generated by `@atlasng/icons`. Runtime values such as the `ang-icons` font set and the `ang` SVG namespace also keep the prefix.
- Name a component or directive class after its selector without the `ang` prefix, in PascalCase and without a `Component` or `Directive` suffix: `[angAnyLink]` is `AnyLink`, and `mat-icon[angIcon]` is `Icon`.
- Name a type that accepts several forms of a value `Any<Thing>`, for example `AnyLinkCommand` and `AnyIcon`.
- Name input transforms `<thing>Attribute`, after Angular's `booleanAttribute`, for example `commandAttribute` and `iconAttribute`.

## Design-System Prominent Weights

- Read a prominent weight through `sys-token(<style>-weight-prominent)` in a component token default, or through `sys-slot(<style>-weight-prominent)`, never as a literal weight or a hand-written `var(--mat-sys-...)`.
- `slot` and `sys-slot` add a `700` fallback for the prominent weights Angular Material doesn't emit, because apps may leave out `ds.prominent-weights`. Don't pass your own fallback unless the design calls for a different weight.
- When Angular Material adds or drops a prominent weight, update `$prominent-weight-names` in `libs/design-system/src/sass/internal/_sys-tokens.scss`.

## Fonts and Icons

- Declare fonts with `ds.fonts` from Fontsource `scss` metadata maps, not by loading a Fontsource package's CSS, which uses `font-display: swap` for icon fonts too. See "Fonts" in [libs/design-system/README.md](libs/design-system/README.md).
- Every `font-family` value except an icon font needs a generic family, such as `sans-serif`. Regenerate theme typography with `generate-typography-scss` instead of hand-editing font stacks.

## SCSS Comments

These rules apply to every library's SCSS.

1. Comment _why_, never _what_. If deleting a comment loses no information, delete it.
2. Keep comments to 1–2 lines next to the rule they explain. Link an issue or upstream bug instead of narrating it.
3. Comment every `!important`, magic number, third-party internal selector (`.mdc-*`, `.datatable-*`, `ng-scroll-content`), and overlay-scoped rule.
4. Use `///` SassDoc only for mixins and functions forwarded from a library's `src/sass/_index.scss`. Private helpers get at most one `//` line.
5. Write a `TODO` only with an issue link. No commented-out code and no banner comments.

## CSS Units

These rules apply to SCSS, token defaults, `[style.*]` bindings, and story token overrides.

- Use `px` for strokes: border and outline widths, `outline-offset`, divider and text-decoration thickness. WCAG focus minimums are in CSS px.
- Use `rem` for spacing, sizing, type, radii, and offsets, so they follow the user's font size.
- Use `em` or `lh` only for values that follow the element's own text, such as `skeleton.scss`'s text bars.
- Keep `line-height` (when not a token) and opacity unitless.
- Write media-query widths in `em`, through the design-system `breakpoint` mixin when a named breakpoint fits.
- Use `dvh`, not `vh`. Prefer `%` or container units (`cqi`) over `100vw`; comment a `100vw` you keep.
- Write durations in `ms`.
- Keep Material's values as they are, for example `var(--mat-checkbox-state-layer-size, 40px)`.
- In `calc()`, derive a mixed-unit magic number from a token or comment it, and use bare Sass variables, not `#{}`.
- Name runtime CSS variables set from templates or TypeScript `--_ang-<component>-<name>`, so they can't be mistaken for `--ang-<component>-<token>` tokens.

## Member Visibility

- Declare members that the template or host bindings read as `protected`, not `private`. Angular 22.2 and later lets templates read `private` members, but TypeScript then reports them as unused.
- Declare members that only the class itself uses as ECMAScript `#private`. Signal queries (`viewChild`, `contentChild`, and so on) and decorated members can't be `#`, so keep those `protected`.
- Delete unused members.

## Localized Messages

- Name the property that holds the `injectMessages` result `resolvedMessages`, for example `protected readonly resolvedMessages = injectMessages(SEARCH_FIELD_MESSAGES, { overrides: this.messages })`, so it is not confused with the `messages` input or with a message key. Use `#resolvedMessages` when only the class reads it.

## ARIA Inputs

- Declare ARIA inputs as aliased properties named after the attribute in camel case, typed `string | null` with a `null` default, for example `readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' })`. Use `ariaLabelledby` and `ariaDescribedby` (lowercase `by`) for the others.
- When a component forwards an ARIA input to an inner element, set the host attribute to `null` (`'[attr.aria-label]': 'null'`) so the attribute isn't on both elements, and bind it on the inner element in the template.
- Use `injectAriaForwarding` from `@atlasng/cdk/a11y` only when the inner element belongs to a third-party component with no input for the attribute.

## Signal Option Helpers

- In `injectX` helpers that accept `MaybeSignalLike` or `SignalLike` options, never read an option while constructing the helper (including through `untracked`); read it only in a `computed`, an effect, or on first use. Callers pass component inputs from field initializers, where required inputs are not set yet and throw `NG0950`. Cover this with a spec that passes `input.required` options. See "Signal helpers" in [libs/core/README.md](libs/core/README.md).

## Documentation Map (Link, Don’t Duplicate)

- Repo overview and standard commands: [README.md](README.md)
- Library docs:
  - [libs/analytics/README.md](libs/analytics/README.md)
  - [libs/cdk/README.md](libs/cdk/README.md)
  - [libs/common/README.md](libs/common/README.md)
  - [libs/content-blocks/README.md](libs/content-blocks/README.md)
  - [libs/core/README.md](libs/core/README.md)
  - [libs/design-system/README.md](libs/design-system/README.md)
  - [libs/labs/README.md](libs/labs/README.md)
  - [libs/applications/kg-explorer/README.md](libs/applications/kg-explorer/README.md)
  - [libs/applications/dashboard/README.md](libs/applications/dashboard/README.md)
  - [libs/internal/storybook/README.md](libs/internal/storybook/README.md)
- Tooling docs:
  - [libs/tooling/nx-plugin/README.md](libs/tooling/nx-plugin/README.md)
  - [libs/tooling/eslint-plugin/README.md](libs/tooling/eslint-plugin/README.md)
  - [libs/tooling/commitlint-config/README.md](libs/tooling/commitlint-config/README.md)
  - [libs/tooling/prettier-config/README.md](libs/tooling/prettier-config/README.md)
  - [libs/tooling/tsconfig/README.md](libs/tooling/tsconfig/README.md)
- Resource docs:
  - [libs/resources/icons/README.md](libs/resources/icons/README.md)

<!-- atlasng configuration start -->
<!-- Leave the start & end comments to automatically receive updates. -->

## Focused Validation

| Change                                | First validation                                    |
| ------------------------------------- | --------------------------------------------------- |
| Single-library implementation or test | `npx nx test <project>` and `npx nx lint <project>` |
| Cross-library or configuration change | `npx nx affected -t lint,test,build`                |

## Token/Context Efficiency

- Prefer scoped commands (`npx nx test <project>`) over workspace-wide `run-many`/`affected` when only one project changed.
- Use `npx nx show project <name> --json` for non-interactive output; without `--json` it can open an interactive graph UI.
- Never read files under `coverage/` (generated reports, e.g. `lcov.info`, `*.html`); grep for a specific value instead of reading whole reports.
- Pipe verbose command output through `grep`/`head`/`tail` when only a subset is relevant (e.g. `npx nx run-many -t lint 2>&1 | tail -50`).

## Commit Messages

- Use a Conventional Commits subject line, for example `feat(design-system): add content section component`.
- The scope must be one allowed by [commitlint.config.mjs](commitlint.config.mjs) (Nx project names from `npx nx show projects`, plus `release`); any other scope fails CI. If no allowed scope fits, omit the scope, for example `chore: update agent instructions`.
- When adding, renaming, or removing an Nx project, run `npx nx sync` so `conventionalCommits.scopes` in [.vscode/settings.json](.vscode/settings.json) matches.
- Default to a subject line only. Add a body only when it carries context that neither the subject nor the diff shows, such as the reason behind a non-obvious change, and keep it to a sentence or two.
- Do not write long paragraphs or restate the diff file by file; reviewers read the diff anyway.
- Keep every line of the message, including the header, body, and footers, at 100 characters or fewer; commitlint fails CI otherwise. Wrap long lines by hand, especially `BREAKING CHANGE:` footers, which tend to run long.
- Mark a breaking change with `!` after the type or scope and a `BREAKING CHANGE:` footer that says what consumers must change, for example:

  ```
  refactor(core)!: rename the configuration token

  BREAKING CHANGE: APP_CONFIG is renamed to APP_SETTINGS; replace every
  inject(APP_CONFIG) with inject(APP_SETTINGS).
  ```

- Git worktrees don't get the husky `commit-msg` hook, because `.husky/_` is generated per checkout. Run `npx husky` once in a new worktree, and before pushing any branch run `npx commitlint --from origin/main --to HEAD`. CI lints every commit on the branch, so fixing a bad message means rewording that commit, not adding a new one.

## Pull Request Descriptions

- Write the description as a bulleted list of the major changes, each a short imperative sentence, for example:

  ```
  - Add content section component
  - Fix table column sorting edge case
  - Improve types for data loader configs
  ```

- Leave out minor changes such as formatting, test updates for the listed changes, and small refactors.
- Add a short note after the list only when reviewers need context the list and diff do not show, such as a breaking change or a required follow-up.

## Testing Expectations

- Unit tests use `@nx/angular:unit-test` with coverage enabled by default.
- Workspace coverage thresholds are enforced at 85% for branches/functions/lines/statements.
- Use watch mode when iterating: `npx nx test <project> --configuration=watch`.
- When writing tests, prefer Testing Library APIs (`@testing-library/angular`, `@testing-library/dom`) over direct DOM access.
- Prefer `user-event` for interaction and `@testing-library/jest-dom` matchers for assertions on rendered DOM state.
- Import `@testing-library/jest-dom/vitest` in project `test-setup.ts` files, not inside individual `*.spec.ts` files.
- Avoid low-level patterns like `querySelector`, `querySelectorAll`, manual `dispatchEvent`, and raw `element.click()` unless there is no Testing Library equivalent.

## Documentation Expectations

- Generate JSDoc blocks for all code, including private and protected members and non-exported functions, types, constants, and helpers when they add clarity.
- Do not add JSDoc blocks in test files; they are rarely helpful and tend to bloat the tests.
- Place JSDoc blocks for angular components, directives, and similar classes immediately before the class declaration, not between the decorator and the class.
- Document functions with `@param` tags for each parameter and `@returns` when the function returns a value.
- Use only JSDoc tags supported by TypeScript and the workspace tooling. Do not use `@typeParam`, because TypeScript already infers generic type parameters, or other unsupported tags; describe type-parameter intent in prose when it adds clarity.
- Use `@throws`, `@see`, `@deprecated`, and inline links like `{@link ...}` when they improve the API documentation.
- Keep documentation concise and accurate; prefer documenting intent, contracts, and edge cases over restating obvious implementation details.

## Agent Pitfalls

- Prefer `find`/`grep`/`sed` for shell-based searches by default; `rg` is often unavailable in this workspace.
- When generating new code, use nearby existing code as the primary guide for naming, structure, patterns, and APIs.
- Do not use direct DOM manipulation to match a design: no `querySelector` into child or third-party DOM, no `ResizeObserver`, no measuring with `getBoundingClientRect` or `getComputedStyle`, no style writes through `Renderer2`, and no manual scroll syncing. It works around Angular's rendering and complicates server-side rendering. Get as close as templates, bindings, and CSS allow, accept the gap, and propose an issue for the rest.
- After generating code, run `npx nx format:write` to ensure the generated files follow workspace formatting conventions.
- `npx nx show project <name>` may open an interactive project graph UI; use `--json` for non-interactive terminal output.
- Do not edit generated coverage artifacts under `coverage/` unless explicitly requested.

<!-- atlasng configuration end -->
