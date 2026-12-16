import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { render, screen } from '@testing-library/angular';
import { type AngIcon, angIconAttribute, AngIconDirective, resolveAngIcon } from './ang-icon';
import { ANG_ICONS_FONT_CLASS, provideAngIcons } from './ang-icons';

const HEART_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>';

describe('resolveAngIcon', () => {
  it.each([
    ['ang:heart', { svgIcon: 'ang:heart' }],
    [{ svgIcon: 'ang:heart' }, { svgIcon: 'ang:heart' }],
    [{ fontIcon: 'home' }, { fontIcon: 'home' }],
    [
      { fontIcon: 'heart', fontSet: 'ang-icons' },
      { fontIcon: 'heart', fontSet: 'ang-icons' },
    ],
    [{ svgIcon: 'ang:heart', fontIcon: 'home' }, { svgIcon: 'ang:heart' }],
    [{ fontIcon: '' }, undefined],
    ['', undefined],
    [null, undefined],
    [undefined, undefined],
  ])('resolves %j to %j', (icon, resolved) => {
    expect(resolveAngIcon(icon)).toEqual(resolved);
  });

  it('returns an equivalent value for a resolved icon', () => {
    const resolved = resolveAngIcon({ fontIcon: 'heart', fontSet: 'ang-icons' });
    expect(resolveAngIcon(resolved)).toEqual(resolved);
  });
});

describe('angIconAttribute', () => {
  @Component({
    selector: 'ang-test-icon-host',
    template: `<span data-testid="value">{{ icon()?.svgIcon ?? icon()?.fontIcon }}</span>`,
  })
  class IconHost {
    readonly icon = input.required({ transform: angIconAttribute });
  }

  it('transforms required inputs', async () => {
    await render(IconHost, { inputs: { icon: 'ang:heart' } });
    expect(screen.getByTestId('value')).toHaveTextContent('ang:heart');
  });
});

describe('AngIconDirective', () => {
  async function setup(icon: AngIcon | undefined) {
    const result = await render(`<mat-icon data-testid="icon" [angIcon]="icon" />`, {
      imports: [MatIcon, AngIconDirective],
      providers: [provideAngIcons({ literals: { heart: HEART_SVG } })],
      componentProperties: { icon },
    });
    await result.fixture.whenStable();
    return { ...result, icon: screen.getByTestId('icon') };
  }

  it('renders a string as an SVG icon', async () => {
    const { icon } = await setup('ang:heart');
    expect(icon).toHaveAttribute('data-mat-icon-type', 'svg');
    expect(icon.querySelector('svg')).toBeInTheDocument();
  });

  it('renders a font icon in the default font set', async () => {
    const { icon } = await setup({ fontIcon: 'home' });
    expect(icon).toHaveAttribute('data-mat-icon-type', 'font');
    expect(icon).toHaveAttribute('data-mat-icon-name', 'home');
  });

  it('renders a font icon in a custom font set', async () => {
    const { icon } = await setup({ fontIcon: 'heart', fontSet: 'ang-icons' });
    expect(icon).toHaveClass(ANG_ICONS_FONT_CLASS, 'mat-ligature-font');
    expect(icon).toHaveAttribute('fontIcon', 'heart');
  });

  it('switches from an SVG icon to a font icon', async () => {
    const { icon, rerender, fixture } = await setup('ang:heart');
    await rerender({ componentProperties: { icon: { fontIcon: 'heart', fontSet: 'ang-icons' } } });
    await fixture.whenStable();
    expect(icon.querySelector('svg')).not.toBeInTheDocument();
    expect(icon).toHaveClass(ANG_ICONS_FONT_CLASS);
    expect(icon).toHaveAttribute('fontIcon', 'heart');
  });

  it('switches from a font icon to an SVG icon', async () => {
    const { icon, rerender, fixture } = await setup({ fontIcon: 'heart', fontSet: 'ang-icons' });
    await rerender({ componentProperties: { icon: 'ang:heart' } });
    await fixture.whenStable();
    expect(icon).toHaveAttribute('data-mat-icon-type', 'svg');
    expect(icon).not.toHaveAttribute('fontIcon');
    expect(icon.querySelector('svg')).toBeInTheDocument();
  });
});
