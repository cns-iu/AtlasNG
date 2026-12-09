import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import { injectAriaForwarding } from './aria-forwarding';

@Component({
  selector: 'ang-test-forwarding',
  template: '<div role="region" #target>Content</div>',
})
class TestForwarding {
  readonly label = input.required<string | null>();
  readonly labelledby = input<string | null>(null);
  readonly target = viewChild.required<ElementRef<HTMLElement>>('target');

  constructor() {
    injectAriaForwarding(
      () => this.target().nativeElement,
      () => ({ 'aria-label': this.label(), 'aria-labelledby': this.labelledby() }),
    );
  }
}

@Component({
  selector: 'ang-test-missing-target',
  template: '',
})
class TestMissingTarget {
  constructor() {
    injectAriaForwarding(
      () => null,
      () => ({ 'aria-label': 'Ignored' }),
    );
  }
}

describe('injectAriaForwarding', () => {
  it('writes the attributes after rendering, reading required inputs', async () => {
    await render(TestForwarding, { inputs: { label: 'Results' } });

    expect(screen.getByRole('region', { name: 'Results' })).not.toHaveAttribute('aria-labelledby');
  });

  it('updates and removes attributes as the values change', async () => {
    const { fixture } = await render(TestForwarding, { inputs: { label: 'Results' } });

    fixture.componentRef.setInput('label', null);
    fixture.componentRef.setInput('labelledby', 'heading');
    await fixture.whenStable();

    const region = screen.getByRole('region');
    expect(region).not.toHaveAttribute('aria-label');
    expect(region).toHaveAttribute('aria-labelledby', 'heading');
  });

  it('writes nothing while there is no element', async () => {
    await expect(render(TestMissingTarget)).resolves.toBeDefined();
  });

  it('stops when the returned reference is destroyed', async () => {
    const label = signal('First');
    const { fixture } = await render('<div data-testid="target"></div>');
    const element = screen.getByTestId('target');

    const ref = injectAriaForwarding(
      () => element,
      () => ({ 'aria-label': label() }),
      { injector: fixture.componentRef.injector },
    );
    await fixture.whenStable();
    expect(element).toHaveAttribute('aria-label', 'First');

    ref.destroy();
    label.set('Second');
    TestBed.tick();
    expect(element).toHaveAttribute('aria-label', 'First');
  });
});
