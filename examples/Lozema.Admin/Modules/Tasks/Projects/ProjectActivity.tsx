/** @jsxImportSource react */
import { Button, Callout, SegmentedControl, Skeleton } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, momentText } from '../../Shared/page.tsx';
import { page, type Priority } from '../client.ts';
import { sentenceOf, type TaskEvent } from '../Page/events.ts';
import { TaskNumber, text as shared } from '../parts.tsx';
import { field, text } from './marks.tsx';
import { words, type Project } from './projects.ts';

/** As many as the server sends at once. */
const AT_ONCE = 50;
type What = 'tasks' | 'project';
interface Changed { Field: string; Old?: unknown; New?: unknown; OldText?: string; NewText?: string }
interface Change { EntryId: number; Time: string; Name?: string; Action: string; Changes: Changed[] }
interface Happened { Title: string; Event: TaskEvent & { TaskId: number } }
interface Line { key: number; time: string; who: string; task?: { id: number; title: string }; what: string }

const WORDS: Record<string, (value: string) => string | undefined> = {
  Status: value => words.Statuses[value as Project['Status']], Visibility: value => words.Visibilities[value as Project['Visibility']],
  Priority: value => page.Priorities[value as Priority], ProgressBy: value => words.Measures[value as Project['ProgressBy']],
};
/** A short value in words. A list or a long text only says that it changed. */
function shown(name: string, value: unknown, title: string | undefined): string | null {
  if (title) return title;
  if (value === null || value === undefined || value === '') return text('Nothing');
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const written = WORDS[name]?.(String(value)) ?? String(value);
  return written.length > 60 || written.includes('<') ? null : written;
}
const NAMED = new Set(['Name', 'Code', 'Status', 'Visibility', 'Priority', 'ProgressBy', 'Progress', 'OwnerId', 'ManagerId', 'FolderId', 'StartDate', 'TargetDate']);
function sentence({ Action, Changes }: Change): string {
  if (Action === 'Insert') return text('WasCreated');
  const archived = Changes.find(change => change.Field === 'ArchivedDate');
  if (archived) return text(archived.New ? 'WasArchived' : 'WasRestored');
  return Changes.map(change => {
    const title = field(change.Field);
    /* Fields that only the audit log knows, such as numbers inside of a list. */
    const name = title.startsWith('Db.') ? text('Something') : title;
    const [old, now] = [shown(change.Field, change.Old, change.OldText), shown(change.Field, change.New, change.NewText)];
    const isNumber = change.Field.endsWith('Id') && !change.NewText && !change.OldText;
    return NAMED.has(change.Field) && !isNumber && old !== null && now !== null ? text('FromTo', name, old, now) : name;
  }).filter((line, at, all) => all.indexOf(line) === at).join(' · ');
}

async function read(project: number, what: What, before?: number): Promise<Line[]> {
  const request = { ProjectId: project, ...(before ? { Before: before } : {}) };
  if (what === 'project') return (await ask<ServiceResponse & { Changes: Change[] }>('Tasks/Project/Changes', request)).Changes.map(one => ({ key: one.EntryId, time: one.Time, who: one.Name ?? text('TheSystem'), what: sentence(one) }));
  const { Events, People } = await ask<ServiceResponse & { Events: Happened[]; People: Record<string, string> }>('Tasks/Project/TaskEvents', request);
  const person = (id: number | string) => People[id] ?? text('Unknown');
  return Events.map(({ Title, Event }) => ({ key: Event.EventId, time: Event.Time, who: Event.UserId ? person(Event.UserId) : text('TheSystem'), task: { id: Event.TaskId, title: Title }, what: sentenceOf(Event, person) }));
}

/** What happened in the project, the newest first: to its tasks, and to the project itself for whoever belongs to it. */
export default function ProjectActivity({ project, turn, mayReadChanges }: { project: Project; turn: number; mayReadChanges: boolean }) {
  const [what, setWhat] = useState<What>('tasks');
  const [found, setFound] = useState<{ what: What; lines: Line[]; hasMore: boolean }>();
  const [problem, setProblem] = useState<string>();
  const [again, setAgain] = useState(0);
  useEffect(() => {
    let isWanted = true;
    read(project.ProjectId, what).then(lines => { if (isWanted) { setFound({ what, lines, hasMore: lines.length === AT_ONCE }); setProblem(undefined); } }, (error: Error) => { if (isWanted) setProblem(error.message); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [project.ProjectId, what, turn, again]);
  const older = async () => {
    try {
      const lines = await read(project.ProjectId, what, found!.lines.at(-1)!.key);
      setFound({ what, lines: [...found!.lines, ...lines], hasMore: lines.length === AT_ONCE });
    } catch (error) {
      setProblem((error as Error).message);
    }
  };
  const lines = found?.what === what ? found.lines : undefined;
  return (
    <div className="task-body">
      {mayReadChanges ? <div className="task-tools"><SegmentedControl<What> label={text('WhichActivity')} value={what} onChange={setWhat} items={[{ value: 'tasks', text: text('OfTasks') }, { value: 'project', text: text('OfProject') }]} /></div> : null}
      {problem ? <Callout tone="danger" title={text('NoActivity')} announce actions={<Button size="sm" onClick={() => setAgain(again + 1)}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {lines ? lines.length ? <ol className="host-history">{lines.map(line => (
        <li key={line.key}>
          <p><strong><bdi>{line.who}</bdi></strong> · <span className="lz-num lz-ltr">{momentText(line.time)}</span></p>
          <p>{line.task ? <><a href={`?task=${line.task.id}`}><TaskNumber id={line.task.id} /> <bdi>{line.task.title}</bdi></a>: </> : null}<bdi>{line.what}</bdi></p>
        </li>
      ))}</ol> : <p>{text('NothingYet')}</p> : problem ? null : <Skeleton />}
      {lines && found!.hasMore ? <Button onClick={older}>{text('Older')}</Button> : null}
    </div>
  );
}
