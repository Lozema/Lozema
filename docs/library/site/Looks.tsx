/** @jsxImportSource react */
/* The variants and states of a component beside each other. Which ones there are is read from its properties. */
import type { Language } from '@lozema/core';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { wordsFor } from './content';
import { force, type Forced } from './forced';
import type { Given, PartData } from './page-data';
import { changesOf, controlsOf, statesOf } from './shown';
import type { Sample } from './samples';
import { errorText } from './Stage';
import type { Trial } from './trial';
import { Try } from './tried';

/* Properties that change the look. The others change what a component does, which a still picture cannot show. */
const looks = new Set(['variant', 'tone', 'size', 'state', 'kind', 'shape', 'layout', 'code', 'digits']);
const switches = new Set(['joined', 'cards', 'row', 'vertical', 'stacked', 'steps', 'clearable', 'mixed', 'large', 'live', 'multiline', 'collapsible', 'iconOnly', 'hijri', 'gone', 'byDay', 'selectAll', 'loadingMore', 'saving', 'group', 'required', 'wrap']);

interface Look {
  id: string;
  caption: ReactNode;
  given?: Given;
  state?: Trial['state'];
  forced?: Forced;
}

function Shown({ look, data, example: Example, language }: { look: Look; data: PartData; example: Sample; language: Language }) {
  const place = useRef<HTMLDivElement>(null);
  const [isPossible, setPossible] = useState(true);
  useLayoutEffect(() => {
    if (look.forced && place.current) setPossible(force(place.current, look.forced));
  }, [look]);
  if (!isPossible) return null;
  return (
    <figure>
      <figcaption>{look.caption}</figcaption>
      <div ref={place} className="site-look" inert>
        <Try changes={changesOf(data, { given: look.given ?? {}, state: look.state ?? 'normal', content: 'usual' }, errorText(language))}>
          <Example t={wordsFor(language, 'usual')} />
        </Try>
      </div>
    </figure>
  );
}

/** Nothing for a component that opens over the page: its closed example shows only the button that opens it. */
export const looksOf = (data: PartData, t: (ar: string, en: string) => string): Look[] => {
  if (!data.play.tag || data.play.tag.attributes.some(one => one.name === 'open')) return [];
  const known = statesOf(data);
  const written = (text: string) => <code className="lz-ltr">{text}</code>;
  const own = controlsOf(data).flatMap((one): Look[] => {
    if (one.kind === 'choice' && looks.has(one.name)) return one.values!.map(value => ({ id: `${one.name} ${value}`, caption: written(typeof value === 'string' ? `${one.name}="${value}"` : `${one.name}={${value}}`), given: { [one.name]: value } }));
    if (one.kind === 'boolean' && switches.has(one.name)) return [{ id: one.name, caption: written(one.name), given: { [one.name]: true } }];
    return [];
  });
  return [
    ...own,
    { id: 'hover', caption: t('المؤشر فوقه', 'Pointer over it'), forced: 'hover' },
    { id: 'focus', caption: t('لوحة المفاتيح عنده', 'Keyboard focus'), forced: 'focus' },
    { id: 'pressed', caption: t('أثناء الضغط', 'While pressed'), forced: 'pressed' },
    ...(known.disabled ? [{ id: 'disabled', caption: t('معطّل', 'Disabled'), state: 'disabled' as const }] : []),
    ...(known.busy ? [{ id: 'busy', caption: t('مشغول', 'Busy'), state: 'busy' as const }] : []),
    ...(known.readOnly ? [{ id: 'readOnly', caption: t('للقراءة فقط', 'Read only'), state: 'readOnly' as const }] : []),
    ...(known.error ? [{ id: 'error', caption: t('فيه خطأ', 'With an error'), state: 'error' as const }] : []),
  ];
};

export function Looks({ all, ...shown }: { all: Look[]; data: PartData; example: Sample; language: Language }) {
  return <div className="site-looks">{all.map(look => <Shown key={look.id} look={look} {...shown} />)}</div>;
}
