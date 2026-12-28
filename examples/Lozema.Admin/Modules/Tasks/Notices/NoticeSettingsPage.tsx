/** @jsxImportSource react */
import { Button, Callout, Skeleton, Toasts } from '@lozema/react';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, say } from '../../Shared/page.tsx';
import type { Answer } from './NoticeForm.tsx';

const NoticeForm = lazy(() => import('./NoticeForm.tsx'));
const text = (key: string) => say(`Site.TaskNotices.${key}`);

function NoticeSettings() {
  const [found, setFound] = useState<Answer>();
  const [problem, setProblem] = useState<string>();
  const read = useCallback(() => ask<Answer>('Tasks/Notice/Settings', {}).then(setFound, (error: Error) => setProblem(error.message)), []);
  useEffect(() => { void read(); }, [read]);
  if (found) return <Suspense fallback={<Skeleton shape="record" />}><NoticeForm start={found.Settings} /></Suspense>;
  return problem ? <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={read}>{text('Again')}</Button>} announce>{problem}</Callout> : <Skeleton shape="record" />;
}

const place = document.getElementById('notice-settings')!;
place.className = '';
createRoot(place).render(inPage(<><NoticeSettings /><Toasts /></>));
