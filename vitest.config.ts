import { defineConfig } from 'vitest/config';

/* These measure how long something takes. */
const TIMED = ['grid', 'microcharts', 'scatter', 'scheduler-many', 'timeline', 'work-tree'].map(name => `tests/browser/${name}.test.ts`);
const EDITOR = 'tests/browser/theme-editor.test.ts';
const components = { testTimeout: process.env.LZ_BROWSER ? 180_000 : 60_000, hookTimeout: 60_000, expect: { poll: { timeout: process.env.LZ_BROWSER ? 15_000 : 5000 } } };
const SPEED = ['speed', 'tasks-speed'].map(name => `tests/app/${name}.test.ts`);
const application = { include: ['tests/app/**/*.test.ts'], globalSetup: ['tests/app/start.ts'], testTimeout: 60_000, hookTimeout: 60_000 };

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'examples/**/*.test.ts', 'docs/theme-editor/*.test.ts', 'docs/library/site/**/*.test.ts'] } },
      { test: { ...components, name: 'browser', include: ['tests/browser/**/*.test.ts'], exclude: [...TIMED, EDITOR] } },
      /* The time of a sort, of scrolling and of drawing: alone, one after the other, after the others. */
      { test: { ...components, name: 'browser-grid', include: TIMED, maxWorkers: 1, sequence: { groupOrder: 1 } } },
      /* Its preview draws every component. Firefox and WebKit draw on the processor on GitHub, and beside the pages of the library a press in the editor waited
         for more than half a minute there. So in these two it runs alone, after the others. */
      { test: { ...components, name: 'browser-editor', include: [EDITOR], ...(process.env.LZ_BROWSER ? { sequence: { groupOrder: 2 } } : {}) } },
      /* The real application on PostgreSQL, see docs/development/README.md. */
      { test: { ...application, name: 'app', exclude: SPEED } },
      /* Alone, one after the other, after the others: beside them they would measure their work too. */
      { test: { ...application, name: 'app-speed', include: SPEED, maxWorkers: 1, sequence: { groupOrder: 1 } } },
      /* Every page in every theme takes minutes, so it is a check of its own. */
      { test: { name: 'pictures', include: ['tests/app-pictures/**/*.test.ts'], globalSetup: ['tests/app/start.ts'], testTimeout: 300_000, hookTimeout: 60_000, maxConcurrency: 4 } },
    ],
  },
});
