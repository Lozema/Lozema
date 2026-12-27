/** @jsxImportSource react */
import * as L from '@lozema/react';
import * as Cal from '@lozema/react/work-calendar';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/work-calendar/work-calendar.css';

export const WorkCalendar: Sample = ({ t }) => {
  const [day, setDay] = useState('2026-12-22');
  return (
    <Cal.WorkCalendar
      value={day} onChange={setDay}
      kinds={[{ id: 'off', text: t('إجازة رسمية', 'Public holiday'), tone: 'danger' }, { id: 'count', text: t('جرد', 'Stock count'), tone: 'warning' }]}
      marks={[{ from: '2026-12-16', to: '2026-12-17', kind: 'off', text: t('اليوم الوطني', 'National day') }, { from: '2026-12-31', kind: 'count', text: t('جرد آخر السنة', 'Count at the end of the year') }]}
    />
  );
};

export const ClockInput: Sample = ({ t }) => {
  const [time, setTime] = useState<string | null>('10:30:05');
  return <L.Field label={t('بداية التشغيل', 'Start of the run')}><Cal.ClockInput seconds canNow value={time} onChange={setTime} /></L.Field>;
};
