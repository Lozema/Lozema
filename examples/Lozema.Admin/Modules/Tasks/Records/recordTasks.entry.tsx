/** @jsxImportSource react */
import { Toasts } from '@lozema/react';
import { createRoot } from 'react-dom/client';
import { inPage } from '../../Shared/page.tsx';
import RecordTasks from './RecordTasks.tsx';

/* Stands under the page of another module, see _RecordTasks.cshtml. */
const place = document.getElementById('record-tasks')!;
createRoot(place).render(inPage(<><RecordTasks type={place.dataset['recordType']!} id={place.dataset['recordId']!} />{place.dataset['toasts'] ? <Toasts /> : null}</>));
