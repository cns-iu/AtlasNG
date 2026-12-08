import { opensNewBrowsingContext } from './browsing-context';

describe('opensNewBrowsingContext', () => {
  it('opens a new context for targets other than _self', () => {
    expect(opensNewBrowsingContext(new Event('click'), '_blank')).toBe(true);
    expect(opensNewBrowsingContext(new Event('click'), '_self')).toBe(false);
    expect(opensNewBrowsingContext(new Event('click'), null)).toBe(false);
  });

  it.each([
    ['a non-primary button', new MouseEvent('click', { button: 1 })],
    ['the ctrl key', new MouseEvent('click', { ctrlKey: true })],
    ['the meta key', new MouseEvent('click', { metaKey: true })],
    ['the shift key', new MouseEvent('click', { shiftKey: true })],
    ['the ctrl key on Enter', new KeyboardEvent('keydown', { ctrlKey: true })],
  ])('opens a new context for %s', (_name, event) => {
    expect(opensNewBrowsingContext(event, undefined)).toBe(true);
  });

  it('keeps the current context for plain and alt clicks', () => {
    expect(opensNewBrowsingContext(new MouseEvent('click'), undefined)).toBe(false);
    expect(opensNewBrowsingContext(new MouseEvent('click', { altKey: true }), undefined)).toBe(false);
    expect(opensNewBrowsingContext(new KeyboardEvent('keydown'), undefined)).toBe(false);
  });
});
