import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'examples/**/*.test.ts'] } },
      { test: { name: 'browser', include: ['tests/browser/**/*.test.ts'], testTimeout: process.env.LZ_BROWSER ? 180_000 : 60_000, hookTimeout: 60_000, ...(process.env.LZ_BROWSER && { expect: { poll: { timeout: 15_000 } } }) } },
      /* The real application on PostgreSQL, see docs/development/README.md. */
      { test: { name: 'app', include: ['tests/app/**/*.test.ts'], globalSetup: ['tests/app/start.ts'], testTimeout: 60_000, hookTimeout: 60_000 } },
    ],
  },
});
