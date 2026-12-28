/** @jsxImportSource react */
import { Button, Callout, Checkbox, ConfirmDialog, EmptyState, MenuButton, SegmentedControl, showToast, useAddress, type MenuEntry } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ask, zone } from '../../Shared/page.tsx';
import { may, newTask, onNewTask } from '../client.ts';
import { OpenTask } from '../openTask.tsx';
import { number, text as shared } from '../parts.tsx';
import { refused } from '../usePart.ts';
import { Gantt } from './Gantt.tsx';
import { datesOf, rowsOf, type Baseline, type Change, type Line, type Link, type PlanAnswer, type PreviewAnswer, type Span } from './plan.ts';
import { SCALES, type Scale } from './scale.ts';
import { Waiting } from './Waiting.tsx';
import { text } from './words.ts';

const ChangesDialog = lazy(async () => ({ default: (await import('./dialogs.tsx')).ChangesDialog }));
const DaysDialog = lazy(async () => ({ default: (await import('./dialogs.tsx')).DaysDialog }));
const BaselineDialog = lazy(async () => ({ default: (await import('./dialogs.tsx')).BaselineDialog }));

interface Critical extends ServiceResponse { Tasks: { TaskId: number; SlackDays: number }[]; IsPartial: boolean }
const AT_ONCE = 500;
const NAMES: Record<Scale, string> = { days: 'Days', weeks: 'Weeks', months: 'Months', quarters: 'Quarters' };
const isScale = (value: string | null): value is Scale => SCALES.includes(value as Scale);
const PHONE = matchMedia('(max-width: 767px)');
const useIsPhone = () => {
  const [is, set] = useState(PHONE.matches);
  useEffect(() => { const change = () => set(PHONE.matches); PHONE.addEventListener('change', change); return () => PHONE.removeEventListener('change', change); }, []);
  return is;
};

/** The whole of what is asked for, in pieces that the server gives. */
async function readPlan(request: object, count: number): Promise<PlanAnswer> {
  let plan: PlanAnswer | undefined;
  do {
    const more = await ask<PlanAnswer>('Tasks/Timeline/Read', { ...request, TimeZone: zone, Skip: plan?.Tasks.length ?? 0, Take: AT_ONCE });
    plan = plan && more.Tasks.length ? joined(plan, more) : plan ?? more;
    if (!more.Tasks.length) break;
  } while (plan.Tasks.length < Math.min(count, plan.TotalCount));
  return plan;
}
const joined = (plan: PlanAnswer, more: PlanAnswer): PlanAnswer => {
  const there = new Set(plan.Tasks.map(task => task.TaskId));
  const links = new Map<number, Link>([...plan.Links, ...more.Links].map(link => [link.DependencyId, link]));
  return { ...more, Tasks: [...plan.Tasks, ...more.Tasks.filter(task => !there.has(task.TaskId))], Links: [...links.values()] };
};

/** The timeline of one project with everything around it. */
export default function Plan({ project }: { project: number }) {
  const [scaleAddress, setScale] = useAddress('scale');
  const scale = isScale(scaleAddress) ? scaleAddress : 'weeks';
  const [listAddress, setList] = useAddress('list');
  const [openAddress, setOpen] = useAddress('open');
  const [criticalAddress, setCritical] = useAddress('critical');
  const [baselineAddress, setBaseline] = useAddress('baseline');
  const isPhone = useIsPhone();
  const isList = isPhone || listAddress === '1';
  const [onlyOpen, hasCritical, baseline] = [openAddress === '1', criticalAddress === '1', Number(baselineAddress) || undefined];
  const asked = JSON.stringify({ ProjectId: project, OnlyOpen: onlyOpen, BaselineId: baseline });
  const [found, setFound] = useState<{ asked: string; plan: PlanAnswer }>();
  const [problem, setProblem] = useState<string>();
  /* How many are wanted. A new object asks again, also for the same number. */
  const [wanted, setWanted] = useState({ count: AT_ONCE });
  const [critical, setCriticalPath] = useState<Critical | null>(null);
  const [baselines, setBaselines] = useState<Baseline[]>([]);
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const [held, setHeld] = useState<{ id: number; span: Span } | null>(null);
  const [preview, setPreview] = useState<PreviewAnswer | null>(null);
  const [dated, setDated] = useState<Line | null>(null);
  const [asking, setAsking] = useState<'keep' | 'remove' | null>(null);
  const [toToday, setToday] = useState(0);
  const load = useCallback(() => setWanted(now => ({ ...now })), []);

  useEffect(() => {
    /* An answer that comes after the next question is no longer wanted. */
    let isWanted = true;
    readPlan(JSON.parse(asked) as object, wanted.count).then(
      plan => { if (isWanted) { setFound({ asked, plan }); setProblem(undefined); setHeld(null); } },
      (error: Error) => { if (isWanted) { setProblem(error.message || text('NotLoaded')); setHeld(null); } },
    );
    return () => { isWanted = false; };
  }, [asked, wanted]);
  useEffect(() => {
    if (!hasCritical) return undefined;
    let isWanted = true;
    ask<Critical>('Tasks/Timeline/Critical', { ProjectId: project }).then(answer => { if (isWanted) setCriticalPath(answer); }, refused);
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- asked again whenever the plan is
  }, [hasCritical, project, wanted]);
  const loadBaselines = useCallback(() => ask<ServiceResponse & { Baselines: Baseline[] }>('Tasks/Timeline/Baselines', { ProjectId: project }).then(answer => setBaselines(answer.Baselines), refused), [project]);
  useEffect(() => { void loadBaselines(); }, [loadBaselines]);
  useEffect(() => onNewTask(load), [load]);

  const plan = found?.plan;
  const rows = useMemo(() => (plan ? rowsOf(plan.Tasks, plan.Sections, plan.Milestones, closed, { milestones: text('Milestones'), noSection: text('NoSection') }) : []), [plan, closed]);
  const slack = useMemo(() => (hasCritical && critical ? new Map(critical.Tasks.map(one => [one.TaskId, one.SlackDays])) : null), [hasCritical, critical]);
  const toggle = useCallback((id: string) => setClosed(now => { const next = new Set(now); if (!next.delete(id)) next.add(id); return next; }), []);
  const total = plan?.TotalCount ?? 0;
  const loaded = plan?.Tasks.length ?? 0;
  const more = useCallback(() => { if (loaded < total) setWanted(now => (now.count > loaded ? now : { count: loaded + AT_ONCE })); }, [loaded, total]);

  const apply = async (changes: readonly Change[]) => {
    await ask('Tasks/Timeline/Apply', { Moves: changes.map(({ TaskId, StartDate, DueDate, Version }) => ({ TaskId, StartDate, DueDate, Version })) });
    showToast(text('Moved', number(changes.length)));
    load();
  };
  /** Asks first what else would have to move. Only when nothing would, it is stored without a question. */
  const wish = async (task: Line, StartDate: string | null, DueDate: string | null) => {
    try {
      const answer = await ask<PreviewAnswer>('Tasks/Timeline/Preview', { Moves: [{ TaskId: task.TaskId, StartDate, DueDate }] });
      const [own, ...others] = answer.Changes;
      if (others.length || answer.Hidden || own!.IsTooEarly) return setPreview(answer);
      /* The version of what the person has seen, so that the change of somebody else in between is not lost. */
      await apply([{ ...own!, Version: task.Version }]);
    } catch (error) {
      refused(error);
      load();
    }
    return undefined;
  };
  const move = (task: Line, span: Span) => {
    setHeld({ id: task.TaskId, span });
    const { StartDate, DueDate } = datesOf(task, span);
    void wish(task, StartDate, DueDate);
  };
  const menuOf = useCallback((task: Line): MenuEntry[] => [
    { text: shared('Open'), onSelect: () => document.querySelector<HTMLElement>(`.gantt a[href="?task=${task.TaskId}"]`)?.click() },
    ...(task.MayEdit ? [{ text: text('Dates'), icon: 'calendar' as const, onSelect: () => setDated(task) }] : []),
  ], []);

  const chosen = baselines.find(one => one.BaselineId === baseline);
  const baselineMenu: MenuEntry[] = [
    { text: text('NoBaseline'), choice: 'one', checked: !chosen, onSelect: () => setBaseline(null) },
    ...baselines.map((one): MenuEntry => ({ text: one.Name, choice: 'one', checked: one === chosen, onSelect: () => setBaseline(String(one.BaselineId)) })),
    ...(plan?.MayManage ? ['separator' as const, { text: text('KeepBaseline'), icon: 'plus' as const, onSelect: () => setAsking('keep') }, ...(chosen ? [{ text: text('RemoveBaseline'), icon: 'trash' as const, danger: true, onSelect: () => setAsking('remove') }] : [])] : []),
  ];
  const criticalCount = critical?.Tasks.filter(one => one.SlackDays <= 0).length ?? 0;
  return (
    <>
      <div className="task-filters">
        {isList ? null : <SegmentedControl label={text('Scale')} value={scale} items={SCALES.map(value => ({ value, text: text(NAMES[value]) }))} onChange={value => setScale(value === 'weeks' ? null : value)} />}
        {isList ? null : <Button onClick={() => setToday(count => count + 1)}>{text('Today')}</Button>}
        <MenuButton label={chosen ? `${text('Baseline')}: ${chosen.Name}` : text('Baseline')} items={baselineMenu} />
        <Checkbox label={text('ShowCritical')} checked={hasCritical} onChange={isOn => setCritical(isOn ? '1' : null)} />
        <Checkbox label={text('OnlyOpen')} checked={onlyOpen} onChange={isOn => setOpen(isOn ? '1' : null)} />
        {isPhone ? null : <Checkbox label={text('List')} checked={isList} onChange={isOn => setList(isOn ? '1' : null)} />}
      </div>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={load}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {hasCritical && critical ? <p className="lz-soft">{critical.Tasks.length ? text('CriticalText', number(criticalCount)) : text('NoCritical')}{critical.IsPartial ? ` ${text('CriticalPartial')}` : ''}</p> : null}
      {plan ? rows.length ? (
        <>
          <div aria-busy={found?.asked !== asked || undefined}>
            <Gantt rows={rows} links={plan.Links} scale={scale} first={plan.First} last={plan.Last} today={plan.Today.slice(0, 10)} daysOff={plan.DaysOff} slack={slack} hasBaseline={Boolean(baseline)} isList={isList} onToggle={toggle} onMove={move} held={held} onEnd={more} menuOf={menuOf} goToday={toToday} />
          </div>
          {loaded < total ? <output className="lz-soft">{text('Loaded', number(loaded), number(total))}</output> : null}
        </>
      ) : <EmptyState kind="noData" title={text('Nothing')} text={text('NothingText')} action={may('Create') ? <Button variant="main" icon="plus" onClick={() => newTask({ ProjectId: project })}>{shared('New')}</Button> : null} /> : problem ? null : <Waiting />}
      <Suspense>
        {preview ? <ChangesDialog found={preview} onApply={apply} onClose={() => { setPreview(null); setHeld(null); }} /> : null}
        {dated ? <DaysDialog task={dated} onSave={(start, due) => { void wish(dated, start, due); }} onClose={() => setDated(null)} /> : null}
        {asking === 'keep' ? <BaselineDialog onClose={() => setAsking(null)} onSave={async Name => {
          const { Id } = await ask<ServiceResponse & { Id: number }>('Tasks/Timeline/SaveBaseline', { ProjectId: project, Name });
          showToast(text('BaselineKept', Name));
          await loadBaselines();
          setBaseline(String(Id));
        }} /> : null}
      </Suspense>
      {chosen ? <ConfirmDialog open={asking === 'remove'} danger title={text('RemoveAsk', chosen.Name)} confirmText={text('Remove')} onCancel={() => setAsking(null)} onConfirm={async () => {
        await ask('Tasks/Timeline/RemoveBaseline', { BaselineId: chosen.BaselineId });
        showToast(text('BaselineRemoved', chosen.Name));
        setAsking(null);
        setBaseline(null);
        await loadBaselines();
      }}>{text('RemoveText')}</ConfirmDialog> : null}
      <OpenTask onChanged={load} />
    </>
  );
}
