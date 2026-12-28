import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';

/* The library works with any server. What belongs to the admin framework stands in Lozema.Bridge and in the application. */
const here = import.meta.dirname;
const sources = fs.readdirSync(here, { recursive: true, encoding: 'utf8' }).filter(file => /\.tsx?$/.test(file) && !/\.test\./.test(file) && !/^(dist|node_modules)\b/.test(file));
const read = (file: string) => fs.readFileSync(path.join(here, file), 'utf8');
const FRAMEWORK = /serenity|sleekgrid|corelib|bridge/i;

test('no part of the library imports or asks for the admin framework', () => {
  expect(sources.length).toBeGreaterThan(200);
  const named = JSON.parse(read('package.json')) as Record<string, Record<string, string> | undefined>;
  expect(['dependencies', 'peerDependencies', 'devDependencies', 'optionalDependencies'].flatMap(kind => Object.keys(named[kind] ?? {})).filter(name => FRAMEWORK.test(name))).toEqual([]);
  const imports = (file: string) => [...read(file).matchAll(/(?:\bfrom|\bimport\(?)\s*'([^']+)'/g)].map(([, name]) => name!);
  expect(sources.filter(file => imports(file).some(name => FRAMEWORK.test(name)))).toEqual([]);
});

test('the smart components and the metadata know no address, no criteria and no name of the admin framework', () => {
  const smart = sources.filter(file => /^(description|metadata|smart-)/.test(file));
  expect(smart.length).toBeGreaterThan(10);
  expect(smart.filter(file => /criteria|serenity|Services\/|EntityId|ContainsText|lookupKey/i.test(read(file)))).toEqual([]);
});
