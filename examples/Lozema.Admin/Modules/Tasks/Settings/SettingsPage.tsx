/** @jsxImportSource react */
import { Skeleton, Tabs, Toasts, useAddress } from '@lozema/react';
import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { inPage, say } from '../../Shared/page.tsx';
import { sections } from './sections.ts';
import { text } from './settings.ts';

const loaded = sections.map(one => ({ ...one, Part: lazy(one.load) }));

function Settings() {
  const [part, setPart] = useAddress('part');
  const shown = loaded.some(one => one.id === part) ? part! : loaded[0]!.id;
  return <Tabs vertical label={text('Sections')} selected={shown} onSelect={id => setPart(id === loaded[0]!.id ? null : id)} items={loaded.map(({ id, title, Part }) => ({ id, label: say(title), content: id === shown ? <Suspense fallback={<Skeleton shape="record" />}><Part /></Suspense> : null }))} />;
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<><Settings /><Toasts /></>));
