import { afterRenderEffect, type AfterRenderRef, Renderer2 } from '@angular/core';
import { resolveInjector, type InjectorOptions, type SignalLike } from '@atlasng/core';

/** Attribute values to forward. `null`, `undefined`, and empty values remove the attribute. */
export type ForwardedAttributes = Record<string, string | null | undefined>;

/**
 * Forwards attributes, such as ARIA attributes, to an element a component does not render itself, for example one
 * inside a third-party component that offers no input for them.
 *
 * Prefer binding the attributes in the template, which needs no DOM writes. Use this only when there is no template
 * to bind in. The attributes are written after rendering, so they are not part of server-rendered HTML; hydration adds
 * them.
 *
 * Neither argument is read until after the first render, so both can read required inputs. Call it from a component's
 * injection context, or pass the component's `injector`.
 *
 * @example
 * ```ts
 * private readonly scrollbar = viewChild.required(NgScrollbar);
 * readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
 *
 * constructor() {
 *   injectAriaForwarding(
 *     () => this.scrollbar().adapter.viewportElement,
 *     () => ({ 'aria-label': this.ariaLabel() }),
 *   );
 * }
 * ```
 *
 * @param element Element to write to. Nothing is written while it returns `null` or `undefined`.
 * @param attributes Attribute values to write, keyed by attribute name.
 * @param options Injector used outside an injection context.
 * @returns Reference that stops the forwarding when destroyed. It also stops with the injector.
 * @throws If no injector is given outside an injection context.
 */
export function injectAriaForwarding(
  element: SignalLike<Element | null | undefined>,
  attributes: SignalLike<ForwardedAttributes>,
  options?: InjectorOptions,
): AfterRenderRef {
  const injector = resolveInjector(injectAriaForwarding, options);
  const renderer = injector.get(Renderer2);

  return afterRenderEffect(
    {
      write: () => {
        const target = element();
        if (!target) {
          return;
        }
        for (const [name, value] of Object.entries(attributes())) {
          if (value) {
            renderer.setAttribute(target, name, value);
          } else {
            renderer.removeAttribute(target, name);
          }
        }
      },
    },
    { injector },
  );
}
