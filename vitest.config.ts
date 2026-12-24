import { defineConfig } from 'vitest/config';

const GRID = 'tests/browser/grid.test.ts';
const components = { testTimeout: process.env.LZ_BROWSER ? 180_000 : 60_000, hookTimeout: 60_000, ...(process.env.LZ_BROWSER && { expect: { poll: { timeout: 15_000 } } }) };
const SPEED = 'tests/app/speed.test.ts';
const application = { include: ['tests/app/**/*.test.ts'], globalSetup: ['tests/app/start.ts'], testTimeout: 60_000, hookTimeout: 60_000 };

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'examples/**/*.test.ts', 'docs/theme-editor/*.test.ts', 'docs/library/site/**/*.test.ts'] } },
      { test: { ...components, name: 'browser', include: ['tests/browser/**/*.test.ts'], exclude: [GRID] } },
      /* It also measures the time of a sort, so it runs alone, after the others. */
      { test: { ...components, name: 'browser-grid', include: [GRID], sequence: { groupOrder: 1 } } },
      /* The real application on PostgreSQL, see docs/development/README.md. */
      { test: { ...application, name: 'app', exclude: [SPEED] } },
      /* Alone, after the others: beside them it would measure their work too. */
      { test: { ...application, name: 'app-speed', include: [SPEED], sequence: { groupOrder: 1 } } },
      /* Every page in every theme takes minutes, so it is a check of its own. */
      { test: { name: 'pictures', include: ['tests/app-pictures/**/*.test.ts'], globalSetup: ['tests/app/start.ts'], testTimeout: 300_000, hookTimeout: 60_000, maxConcurrency: 4 } },
    ],
  },
});
