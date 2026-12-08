import '@testing-library/jest-dom/vitest';

// The first test of each file compiles its components, which can exceed the 5s default when all files run in parallel.
vi.setConfig({ testTimeout: 15_000 });
