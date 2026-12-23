import fs from 'node:fs';
import { expect, test } from 'vitest';
import { iconClass, iconMarkup, iconNames } from './icon';
import { iconPaths } from './paths';

const preview = fs.readFileSync(new URL('../../../study/v1/pilot-product-page/base-app/assets/ui.js', import.meta.url), 'utf8');

test('the drawings are those of the approved preview', () => {
  const block = /const P = \{\n([\s\S]*?)\n\};/.exec(preview)![1]!;
  expect(Object.fromEntries([...block.matchAll(/(\w+): '([^']*)'/g)].map(([, name, path]) => [name, path]))).toEqual(iconPaths);
  expect(iconNames).toHaveLength(57);
});

test('only icons that point along the line of reading turn around', () => {
  expect(iconNames.filter(n => iconClass(n).includes('lz-flip')).toSorted()).toEqual(['arrow', 'back', 'first', 'last', 'list', 'next', 'out', 'panel', 'send']);
  for (const still of ['clock', 'check', 'search', 'refresh', 'history'] as const) expect(iconClass(still)).toBe('lz-icon');
});

test('an icon is decoration for a screen reader', () => expect(iconMarkup('more')).toMatch(/^<svg class="lz-icon lz-icon-dots" viewBox="0 0 24 24" aria-hidden="true"><path d="[^"]+"\/><\/svg>$/));
