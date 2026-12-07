/**
 * Returns whether a link activation asks for a new browsing context: a `target` other than `_self`, a non-primary
 * mouse button, or a Ctrl, Meta, or Shift modifier.
 *
 * @param event Triggering DOM event.
 * @param target Link `target` attribute.
 * @returns `true` when the link should open in a new tab or window.
 */
export function opensNewBrowsingContext(event: Event, target: string | null | undefined): boolean {
  if (target && target !== '_self') {
    return true;
  } else if (event instanceof MouseEvent && event.button !== 0) {
    return true;
  } else if (event instanceof MouseEvent || event instanceof KeyboardEvent) {
    return event.ctrlKey || event.metaKey || event.shiftKey;
  }

  return false;
}
