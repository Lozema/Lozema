/** @jsxImportSource react */
import * as Load from '@lozema/react/resource-load';
import * as Plans from '@lozema/react/planning';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/planning/planning.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/resource-load/resource-load.css';

export const ResourceLoad: Sample = ({ t }) => {
  const [scale, setScale] = useState<Plans.GanttScale>('days');
  const [tasks, setTasks] = useState<readonly Plans.GanttTask[]>([
    { id: 'count', text: t('جرد المخزن', 'Count the stock'), start: '2026-12-20', end: '2026-12-24', progress: 60 },
    { id: 'move', text: t('نقل الرفوف', 'Move the shelves'), start: '2026-12-23', end: '2026-12-29', after: [{ id: 'count', kind: 'startToStart', days: 3 }] },
    { id: 'print', text: t('طباعة الملصقات', 'Print the labels'), start: '2026-12-27', end: '2026-12-30' },
  ]);
  const people = [
    { id: 'sara', text: t('سارة', 'Sara'), note: t('أمينة المخزن', 'Storekeeper') },
    { id: 'omar', text: t('عمر', 'Omar'), note: t('نصف دوام', 'Half days'), hours: 4 },
    { id: 'huda', text: t('هدى', 'Huda'), note: t('إجازة حتى آخر العام', 'On holiday until the end of the year'), daysOff: [5, 6, '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'] },
  ];
  const work = [{ task: 'count', person: 'sara', hours: 6 }, { task: 'move', person: 'sara', hours: 4 }, { task: 'count', person: 'omar', hours: 3 }, { task: 'move', person: 'omar', hours: 1 }, { task: 'print', person: 'huda' }];
  return (
    <Load.ResourceLoad label={t('عمل الفريق', 'Work of the team')} people={people} tasks={tasks} work={work} scale={scale} daysOff={[5, 6]}>
      <Plans.GanttChart
        label={t('ترتيب المخزن', 'Setting the store in order')} tasks={tasks} scale={scale} onScaleChange={setScale} daysOff={[5, 6]}
        onChange={({ id, start, end }) => setTasks(tasks.map(task => (task.id === id ? { ...task, start, end } : task)))}
      />
    </Load.ResourceLoad>
  );
};
