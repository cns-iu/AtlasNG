import { DestroyRef, effect, inject, Service, signal, untracked } from '@angular/core';

/**
 * Keeps overlay drawers from different components mutually exclusive, such as the header shell's
 * navigation drawers and the knowledge graph explorer's filter drawer. When one registered drawer
 * opens, every other registered drawer is closed.
 */
@Service()
export class DrawerCoordinator {
  /** Owner of the drawer that opened most recently and is still open, if any. */
  readonly #active = signal<object | undefined>(undefined);

  /**
   * Registers a drawer group. While `opened` returns `true` the group becomes the active one,
   * and `close` is called whenever another group becomes active while this one is open.
   * Must be called in an injection context; the registration ends when that context is destroyed.
   *
   * @param opened Whether the drawer group is open; read reactively.
   * @param close Closes every drawer of the group.
   */
  register(opened: () => boolean, close: () => void): void {
    const owner = {};

    effect(() => {
      const isOpen = opened();
      untracked(() => {
        if (isOpen) {
          this.#active.set(owner);
        } else if (this.#active() === owner) {
          this.#active.set(undefined);
        }
      });
    });

    effect(() => {
      const active = this.#active();
      if (active !== undefined && active !== owner && untracked(opened)) {
        untracked(close);
      }
    });

    inject(DestroyRef).onDestroy(() => {
      if (this.#active() === owner) {
        this.#active.set(undefined);
      }
    });
  }
}
