/** @jsxImportSource react */
/* Finds the example of a page: in samples.tsx, or in the samples.tsx of a folder in groups/. */
import { samples as inFolders } from 'groups:samples';
import { useLayoutEffect, useRef } from 'react';
import * as plays from './play';
import * as own from './samples';
import * as scenes from './scenes';
import { useTell } from './tried';
import type { Example, HtmlSample } from './samples';

const samples = { ...scenes, ...own, ...inFolders } as unknown as Record<string, Example | HtmlSample>;

/* Plain markup, and what a script makes of it. New words or values start it anew. */
const drawn = ({ html, start }: HtmlSample): Example =>
  function Drawn({ t, values }) {
    const tell = useTell();
    const place = useRef<HTMLDivElement>(null);
    const markup = html(t, values);
    const settings = JSON.stringify(values);
    useLayoutEffect(() => {
      const element = place.current!;
      element.innerHTML = markup;
      const stop = start?.(element, { t, tell, values: JSON.parse(settings) as typeof values });
      return () => {
        stop?.();
        element.replaceChildren();
      };
      // oxlint-disable-next-line react-hooks/exhaustive-deps -- the words are in the markup, and `t` and `tell` are new functions each time
    }, [markup, settings]);
    return <div ref={place} className="site-html" />;
  };

const made = new Map<string, Example>();
/** The example with everything that the page shows. */
export const sampleOf = (name: string): Example => {
  const found = samples[name];
  if (!found) throw new Error(`There is no example of ${name}`);
  if (!made.has(name)) made.set(name, typeof found === 'function' ? found : drawn(found));
  return made.get(name)!;
};

/** The one that the playground changes: one component, not several beside each other. */
export const exampleOf = (name: string): Example => (plays as unknown as Record<string, Example>)[name] ?? sampleOf(name);
