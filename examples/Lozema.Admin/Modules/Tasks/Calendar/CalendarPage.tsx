/** @jsxImportSource react */
import { Button, Callout, Checkbox, Combobox, Field, LozemaProvider, SegmentedControl, showToast, Skeleton, Toasts, useAddress } from '@lozema/react';
import type { CalendarEvent, CalendarView, Period } from '@lozema/react/event-calendar';
import type { ListResponse, ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, reader, zone } from '../../Shared/page.tsx';
import { may, newTask, onNewTask, page, todayHere, type Person, type TaskFilter } from '../client.ts';
import { OpenTask } from '../openTask.tsx';
import { text as shared } from '../parts.tsx';
import { refused } from '../usePart.ts';
import { datesAt, dayOffOf, eventOf, idOf, type CalendarAnswer, type CalendarItem, type Dates } from './events.ts';
import { text } from './words.ts';

/* Asked for at once, together with the tasks: the page is there before both. */
const board = import('./Board.tsx');
const Board = lazy(() => board);
const Unplanned = lazy(() => import('./Unplanned.tsx'));
const DatesDialog = lazy(() => import('./DatesDialog.tsx'));

interface Choice { Id: number; Name: string }
interface Project { ProjectId: number; Code: string; Name: string }
interface Choices { Teams: Choice[]; People: Person[] }
const VIEWS: readonly string[] = ['month', 'week', 'day', 'agenda'] satisfies CalendarView[];
/* A phone has no room for a month with its tasks: it begins with the list of the days. */
const firstView = (): CalendarView => (matchMedia('(max-width: 767px)').matches ? 'agenda' : 'month');
const numberOf = (value: string | null) => (value !== null && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : undefined);
const WORDS = { Overdue: shared('Overdue'), Planned: text('Planned'), Repeats: text('Repeats') };

function Filters({ who, project, team, withDone, onWho, onProject, onTeam, onDone }: { who: string; project: number | undefined; team: number | undefined; withDone: boolean; onWho: (who: string) => void; onProject: (id: string | null) => void; onTeam: (id: string | null) => void; onDone: (isOn: boolean) => void }) {
  const [choices, setChoices] = useState<Choices>({ Teams: [], People: [] });
  const [projects, setProjects] = useState<Project[]>([]);
  useEffect(() => {
    ask<ServiceResponse & Choices>('Tasks/Choices/List', {}).then(setChoices, refused);
    /* All that the person may see. The choices of a form hold only those in which they may add. */
    ask<ListResponse<Project>>('Tasks/Project/List', { Sort: ['Name'], Take: 1000 }).then(answer => setProjects(answer.Entities ?? []), refused);
  }, []);
  return (
    <div className="task-filters">
      {choices.People.length
        ? <Field label={text('Whose')}><Combobox items={[{ value: 'mine', text: text('Mine') }, { value: 'all', text: text('Everybody') }, ...choices.People.filter(one => one.UserId !== page.Me).map(one => ({ value: String(one.UserId), text: one.Name }))]} value={who} onChange={value => onWho(value ?? 'mine')} /></Field>
        : <SegmentedControl label={text('Whose')} value={who === 'mine' ? 'mine' : 'all'} items={[{ value: 'mine', text: text('Mine') }, { value: 'all', text: text('Everybody') }]} onChange={onWho} />}
      {projects.length ? <Field label={text('Project')}><Combobox clearable placeholder={text('AnyProject')} items={projects.map(one => ({ value: String(one.ProjectId), text: one.Name, detail: one.Code }))} value={project ? String(project) : null} onChange={onProject} /></Field> : null}
      {choices.Teams.length ? <Field label={text('Team')}><Combobox clearable placeholder={text('AnyTeam')} items={choices.Teams.map(one => ({ value: String(one.Id), text: one.Name }))} value={team ? String(team) : null} onChange={onTeam} /></Field> : null}
      <Checkbox label={text('WithDone')} checked={withDone} onChange={onDone} />
    </div>
  );
}

function TaskCalendar() {
  const [viewAddress, setViewAddress] = useAddress('view');
  const [first] = useState(firstView);
  const view = viewAddress && VIEWS.includes(viewAddress) ? viewAddress as CalendarView : first;
  const [date, setDate] = useState(todayHere);
  const [whoAddress, setWho] = useAddress('who');
  const who = whoAddress === 'all' || numberOf(whoAddress) ? whoAddress! : 'mine';
  const [projectAddress, setProject] = useAddress('project');
  const [teamAddress, setTeam] = useAddress('team');
  const [doneAddress, setDone] = useAddress('done');
  const [project, team, withDone] = [numberOf(projectAddress), numberOf(teamAddress), doneAddress === '1'];
  const [period, setPeriod] = useState<Period>();
  const [version, setVersion] = useState(0);
  const [found, setFound] = useState<{ asked: string; answer: CalendarAnswer }>();
  const [problem, setProblem] = useState<string>();
  const [dated, setDated] = useState<CalendarItem | null>(null);
  const load = useCallback(() => setVersion(count => count + 1), []);
  const filter: TaskFilter = who === 'mine' ? { Scope: 'assigned' } : who === 'all' ? {} : { PersonId: Number(who) };
  const asked = period && JSON.stringify({ From: period.from, To: period.to, TimeZone: zone, Filter: { ...filter, ...(withDone ? {} : { Open: true }) }, ProjectId: project, TeamId: team });
  useEffect(() => {
    if (!asked) return undefined;
    /* An answer that comes after the next question is no longer wanted. */
    let isWanted = true;
    ask<CalendarAnswer>('Tasks/Calendar/Read', JSON.parse(asked) as object).then(
      answer => { if (isWanted) { setFound({ asked, answer }); setProblem(undefined); } },
      (error: Error) => { if (isWanted) setProblem(error.message || text('NotLoaded')); },
    );
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new version means that something changed
  }, [asked, version]);
  useEffect(() => onNewTask(load), [load]);

  const items = found?.answer.Items;
  const byId = useMemo(() => new Map(items?.map(item => [idOf(item), item])), [items]);
  const events = useMemo(() => [...byId.values()].map(item => eventOf(item, zone, WORDS)), [byId]);
  const daysOff = found?.answer.DaysOff;
  const dayOff = useMemo(() => daysOff && dayOffOf(daysOff), [daysOff]);
  const dates = useMemo(() => ({ timeZone: zone, weekStart: daysOff?.FirstDay ?? 6 as const }), [daysOff]);

  const store = async (item: CalendarItem, wish: Dates) => {
    await ask('Tasks/Calendar/Move', { TaskId: item.TaskId, Version: item.Version, TimeZone: zone, ...wish });
    showToast(text('Moved', item.Title));
    load();
  };
  const move = async (event: CalendarEvent, place: Parameters<typeof datesAt>[1]) => {
    const item = byId.get(event.id);
    if (!item) return;
    const wish = datesAt(item, place);
    /* At once on the page. What the server refuses goes back. */
    setFound(now => now && { ...now, answer: { ...now.answer, Items: now.answer.Items.map(one => {
      if (one !== item) return one;
      const { Start: _start, End: _end, ...rest } = one;
      return { ...rest, ...(wish.Start ? { Start: wish.Start } : {}), ...(wish.End ? { End: wish.End } : {}) };
    }) } });
    try {
      await store(item, wish);
    } catch (error) {
      refused(error);
      load();
    }
  };
  const act = async (service: string, item: CalendarItem, done?: string) => {
    try {
      await ask(service, { TaskId: item.TaskId, Day: item.Planned!.slice(0, 10) });
      if (done) showToast(done);
    } catch (error) {
      refused(error);
    }
    load();
  };
  const itemOf = (event: CalendarEvent) => byId.get(event.id);
  const mayMove = (event: CalendarEvent) => { const item = itemOf(event); return Boolean(item?.MayEdit && !item.Planned); };
  const add = (at?: string) => newTask({
    ...(who === 'mine' ? { AssigneeId: page.Me } : numberOf(who) ? { AssigneeId: Number(who) } : {}), ...(project ? { ProjectId: project } : {}),
    ...(at ? { DueDate: at.slice(0, 10) } : {}), ...(at && at.length > 10 ? { DueTime: at.slice(11), TimeZone: zone } : {}),
  });
  const canAdd = may('Create');

  return (
    <LozemaProvider {...reader} dates={dates}>
      <div className="task-tools">
        <Filters who={who} project={project} team={team} withDone={withDone} onWho={value => setWho(value === 'mine' ? null : value)} onProject={setProject} onTeam={setTeam} onDone={isOn => setDone(isOn ? '1' : null)} />
        {canAdd ? <Button variant="main" icon="plus" onClick={() => add()}>{shared('New')}</Button> : null}
      </div>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={load}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {found?.answer.IsCut ? <Callout tone="warning" title={text('Cut')} /> : null}
      <div className="task-calendar">
        <Suspense fallback={<div aria-busy="true" className="task-loading">{[1, 2, 3, 4, 5].map(one => <Skeleton key={one} />)}</div>}>
          <Board label={text('Label')} events={events} view={view} onViewChange={next => setViewAddress(next === first ? null : next)} date={date} onDateChange={setDate} onPeriod={setPeriod} busy={!problem && (!asked || found?.asked !== asked)} mayMove={mayMove} onMove={move} onCreate={canAdd ? add : undefined} dayOff={dayOff} itemOf={itemOf} onDates={setDated} onAct={act} repeats={WORDS.Repeats} />
        </Suspense>
        <Suspense><Unplanned filter={filter} equal={{ ...(project ? { ProjectId: project } : {}), ...(team ? { TeamId: team } : {}) }} version={version} onChanged={load} /></Suspense>
      </div>
      {dated ? <Suspense><DatesDialog title={dated.Title} dates={{ Start: dated.Start ?? null, End: dated.End ?? null }} onSave={wish => store(dated, wish)} onClose={() => setDated(null)} /></Suspense> : null}
      <OpenTask onChanged={load} />
      <Toasts />
    </LozemaProvider>
  );
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<TaskCalendar />));
