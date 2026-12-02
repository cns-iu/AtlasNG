import '@testing-library/jest-dom/vitest';

// The first test of each file compiles its components, which can exceed the 5s default when all files run in parallel.
vi.setConfig({ testTimeout: 15_000 });

globalThis.ResizeObserver ??= class TestResizeObserver implements ResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}

  observe(target: Element): void {
    this.callback(
      [
        {
          target,
          borderBoxSize: [{ blockSize: 768, inlineSize: 1024 }],
          contentBoxSize: [{ blockSize: 768, inlineSize: 1024 }],
          contentRect: target.getBoundingClientRect(),
          devicePixelContentBoxSize: [],
        },
      ],
      this,
    );
  }

  unobserve(): void {
    return;
  }

  disconnect(): void {
    return;
  }
};
