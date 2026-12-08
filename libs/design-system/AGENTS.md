# Design-System Library Guidance

- `@atlasng/design-system` may import `@atlasng/cdk`, `@atlasng/analytics`, `@atlasng/common`, and `@atlasng/core`. Do not import `@atlasng/labs`.
- For every component behavior change, update or add an accessible keyboard and screen-reader interaction test, a unit test, and a Storybook story as applicable.
- Use the root `ang-<component>` and `ang-<component>--<element-or-state>` CSS class convention for design-system-owned styles.
- Keep its API additive by default. Do not remove or change existing exports or behavior without an explicit request.
- Validate changes with `npx nx test design-system` and `npx nx lint design-system`.
- The cookie banner's `ResizeObserver` and `Renderer2` writes to its external container are an accepted exception to the no-DOM-manipulation rule: the banner can't reserve its own space in CSS, and the observer is SSR-safe through `RESIZE_OBSERVER`. Don't copy the pattern.

## SCSS Comments

1. Comment _why_, never _what_. If deleting a comment loses no information, delete it.
2. Keep comments to 1–2 lines next to the rule they explain. Link an issue or upstream bug instead of narrating it.
3. Comment every `!important`, magic number, third-party internal selector (`.mdc-*`, `.datatable-*`, `ng-scroll-content`), and overlay-scoped rule.
4. Use `///` SassDoc only for mixins and functions forwarded from `src/sass/_index.scss`. Private helpers get at most one `//` line.
5. Write a `TODO` only with an issue link. No commented-out code and no banner comments.
