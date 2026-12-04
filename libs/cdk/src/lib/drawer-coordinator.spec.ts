import { Component, inject, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render } from '@testing-library/angular';
import { DrawerCoordinator } from './drawer-coordinator';

@Component({ selector: 'ang-test-drawer', template: '' })
class TestDrawer {
  readonly open = signal(false);

  constructor() {
    inject(DrawerCoordinator).register(
      () => this.open(),
      () => this.open.set(false),
    );
  }
}

@Component({
  selector: 'ang-test-host',
  imports: [TestDrawer],
  template: `
    @if (showFirst()) {
      <ang-test-drawer #first />
    }
    <ang-test-drawer #second />
  `,
})
class TestHost {
  readonly showFirst = signal(true);
  readonly first = viewChild<TestDrawer>('first');
  readonly second = viewChild.required<TestDrawer>('second');
}

async function setup() {
  const { fixture } = await render(TestHost);
  const host = fixture.componentInstance;
  const first = host.first();
  if (!first) {
    throw new Error('First drawer not rendered');
  }

  return { host, first, second: host.second(), settle: () => TestBed.tick() };
}

describe('DrawerCoordinator', () => {
  it('closes an open drawer when another drawer opens', async () => {
    const { first, second, settle } = await setup();

    first.open.set(true);
    settle();
    second.open.set(true);
    settle();

    expect(first.open()).toBe(false);
    expect(second.open()).toBe(true);
  });

  it('closes the newer drawer when the older one reopens', async () => {
    const { first, second, settle } = await setup();

    second.open.set(true);
    settle();
    first.open.set(true);
    settle();

    expect(first.open()).toBe(true);
    expect(second.open()).toBe(false);
  });

  it('leaves other drawers closed when the open drawer closes', async () => {
    const { first, second, settle } = await setup();

    first.open.set(true);
    settle();
    first.open.set(false);
    settle();

    expect(first.open()).toBe(false);
    expect(second.open()).toBe(false);
  });

  it('releases the active drawer when its owner is destroyed', async () => {
    const { host, first, second, settle } = await setup();

    first.open.set(true);
    settle();
    host.showFirst.set(false);
    settle();
    second.open.set(true);
    settle();

    expect(second.open()).toBe(true);
  });
});
