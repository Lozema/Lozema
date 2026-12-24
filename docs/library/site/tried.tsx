/** @jsxImportSource react */
/* Lets the playground change the properties of one component inside an example, without a second version of the example.
   The build gives the examples the functions below in place of those of React (see make.mjs), so that every `<Button>` can be asked for. */
import * as L from '@lozema/react';
import * as Choices from '@lozema/react/advanced-choices';
import * as Figures from '@lozema/react/advanced-charts';
import * as Advanced from '@lozema/react/advanced-forms';
import * as Records from '@lozema/react/advanced-records';
import * as Charts from '@lozema/react/charts';
import * as Content from '@lozema/react/content';
import * as Events from '@lozema/react/event-calendar';
import * as Imports from '@lozema/react/grid-import';
import * as Grids from '@lozema/react/grid-tools';
import * as Images from '@lozema/react/image-manager';
import * as Pivots from '@lozema/react/pivot-table';
import * as Pickers from '@lozema/react/record-picker';
import * as Rich from '@lozema/react/rich-text';
import { createContext, use, type ElementType, type ReactNode } from 'react';
import { Fragment, jsx as make, jsxs as makeAll } from 'react/jsx-runtime';
import type { Given } from './page-data';

const all: Record<string, unknown> = { ...L, ...Choices, ...Figures, ...Advanced, ...Records, ...Charts, ...Content, ...Events, ...Imports, ...Grids, ...Images, ...Pivots, ...Pickers, ...Rich };

const Changes = createContext<Record<string, Readonly<Record<string, unknown>>>>({});
const watched = new Map<unknown, string>([[L.Field, 'Field']]);

/** From now on `<Try>` can change the properties of this component. */
export const watch = (name: string) => {
  if (all[name]) watched.set(all[name], name);
};

function Changed({ as: Part, given, name }: { as: ElementType; given: object; name: string }) {
  return <Part {...given} {...use(Changes)[name]} />;
}

/** Everything inside is drawn with these properties: `{ Button: { variant: 'danger' } }`. */
export function Try({ changes, children }: { changes: Record<string, Given | Readonly<Record<string, unknown>>>; children: ReactNode }) {
  return <Changes value={changes}>{children}</Changes>;
}

type Make = typeof make;
const through = (create: Make): Make => (type, props, key) => {
  const name = watched.get(type);
  return name ? make(Changed, { as: type, given: props, name }, key) : create(type, props, key);
};
export const jsx = through(make);
export const jsxs = through(makeAll);
export { Fragment };
