/** @jsxImportSource react */
import { addDays, formatDate } from '@lozema/core';
import { Button, Callout, EmptyState, Field, SegmentedControl, Select, Skeleton, Toasts, useAddress } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { Fragment, useCallback, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, reader, say, zone } from '../../Shared/page.tsx';
import { OpenTask } from '../openTask.tsx';
import { Facts, number } from '../parts.tsx';
import { hoursOf } from '../Time/hours.ts';

const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TaskWorkload.${key}`), ...values);
const MOST = 300;

interface Column { First: string; Last: string; Capacity: number }
interface Person { UserId: number; Name: string; Planned: number[]; Hidden: number; Undated: number; NoEstimate: number }
interface Answer extends ServiceResponse { Today: string; Columns: Column[]; People: Person[]; HasMore: boolean; Teams: { TeamId: number; Name: string }[] }
interface Work { TaskId: number; Title: string; ProjectName?: string; DueDate?: string; Planned?: number; Left?: number }
interface Asked { From?: string | undefined; ByDay: boolean; TeamId?: number | undefined }

const Hours = ({ minutes }: { minutes: number }) => <bdi className="lz-num" dir="ltr">{hoursOf(minutes)}</bdi>;
const weekday = new Intl.DateTimeFormat(reader.language, { weekday: 'long', timeZone: 'UTC' });
const short = (day: string) => <bdi className="lz-num" dir="ltr">{formatDate(day, reader).slice(0, 5)}</bdi>;

/** Asks again when the request changes, and keeps the last answer until the next one is there. */
function useAnswer<T extends ServiceResponse>(service: string, request: object, changed: number) {
  const asked = JSON.stringify(request);
  const [turn, setTurn] = useState(0);
  const [state, setState] = useState<{ asked?: string; answer?: T; problem?: string }>({});
  useEffect(() => {
    let isWanted = true;
    ask<T>(`Tasks/Workload/${service}`, { ...(JSON.parse(asked) as object), TimeZone: zone }).then(
      answer => { if (isWanted) setState({ asked, answer }); },
      (error: Error) => { if (isWanted) setState(now => ({ ...now, asked, problem: error.message || text('NotLoaded') })); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn or a change asks the same again
  }, [service, asked, turn, changed]);
  return { ...state, isOld: state.asked !== asked, again: useCallback(() => setTurn(now => now + 1), []) };
}

const NotLoaded = ({ problem, again }: { problem: string; again: () => void }) => <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={again}>{text('Again')}</Button>}>{problem}</Callout>;

function Tasks({ person, asked, turn }: { person: Person; asked: Asked; turn: number }) {
  const { answer, problem, again } = useAnswer<ServiceResponse & { Tasks: Work[] }>('Of', { ...asked, UserId: person.UserId }, turn);
  if (!answer) return problem ? <NotLoaded problem={problem} again={again} /> : <Skeleton />;
  if (!answer.Tasks.length) return <p>{text('NoTasks')}</p>;
  return (
    <ul className="task-brief">{answer.Tasks.map(task => (
      <li key={task.TaskId} data-task={task.TaskId}>
        <div className="task-what">
          <a href={`?task=${task.TaskId}`}><bdi>{task.Title}</bdi></a>
          <Facts>{task.ProjectName ? <bdi>{task.ProjectName}</bdi> : null}{task.DueDate ? <span><bdi className="lz-num" dir="ltr">{formatDate(task.DueDate, reader)}</bdi></span> : null}</Facts>
        </div>
        <div className="task-state">{task.Left === undefined ? text('Unestimated') : <Facts><span>{text('Planned')} <Hours minutes={task.Planned ?? 0} /></span><span>{text('Left')} <Hours minutes={task.Left} /></span></Facts>}</div>
      </li>
    ))}</ul>
  );
}

/** The hours in words and as a bar. More than there is time for is said in words too, not only by a color. */
function Cell({ planned, column, label }: { planned: number; column: Column; label: ReactNode }) {
  const over = planned - column.Capacity;
  return (
    <td data-over={over > 0 || undefined}>
      <span className="load-label">{label}</span>
      {planned || column.Capacity ? <>
        <span className="load-hours">{planned ? <Hours minutes={planned} /> : '—'}{over > 0 ? <small>{text('Over', hoursOf(over))}</small> : <small className="load-of">{text('Of', hoursOf(column.Capacity))}</small>}</span>
        <span className="load-bar" aria-hidden="true"><span style={{ inlineSize: `${column.Capacity ? Math.min(100, planned / column.Capacity * 100) : planned ? 100 : 0}%` }} /></span>
      </> : null}
    </td>
  );
}

function Workload() {
  const [from, setFrom] = useAddress('from');
  const [view, setView] = useAddress('view');
  const [team, setTeam] = useAddress('team');
  const [opened, setOpened] = useAddress('person');
  const [turn, setTurn] = useState(0);
  const asked: Asked = { From: from && !Number.isNaN(Date.parse(from)) ? from : undefined, ByDay: view === 'days', TeamId: Number(team) || undefined };
  const { answer, problem, isOld, again } = useAnswer<Answer>('List', asked, turn);
  if (!answer) return problem ? <NotLoaded problem={problem} again={again} /> : <Skeleton shape="record" />;
  const { Columns: columns, People: people, Teams: teams } = answer;
  const [first, last] = [columns[0]!.First, columns.at(-1)!.Last];
  const isNow = first <= answer.Today && last >= answer.Today;
  const byDay = columns[0]!.First === columns[0]!.Last;
  const step = byDay ? 7 : 28;
  const nameOf = (column: Column) => (byDay ? weekday.format(new Date(`${column.First.slice(0, 10)}T00:00Z`)) : null);
  const labelOf = (column: Column) => <>{nameOf(column)} <bdi className="lz-num" dir="ltr">{formatDate(column.First, reader).slice(0, 5)}{byDay ? null : ` – ${formatDate(column.Last, reader).slice(0, 5)}`}</bdi></>;
  return (
    <div className="task-body" aria-busy={isOld}>
      <p className="task-about">{text('About')}</p>
      <div className="task-tools">
        <div className="host-tabs"><SegmentedControl label={text('Views')} value={byDay ? 'days' : 'weeks'} items={[{ value: 'weeks', text: text('Weeks') }, { value: 'days', text: text('Days') }]} onChange={value => setView(value === 'days' ? value : null)} /></div>
        <div className="time-week">
          <Button icon="back" aria-label={text('Before')} disabled={isNow || first < answer.Today} onClick={() => setFrom(addDays(first.slice(0, 10), -step))} />
          <h2><bdi className="lz-num" dir="ltr">{formatDate(first, reader)} – {formatDate(last, reader)}</bdi></h2>
          <Button icon="next" aria-label={text('After')} onClick={() => setFrom(addDays(first.slice(0, 10), step))} />
          {isNow ? null : <Button variant="quiet" onClick={() => setFrom(null)}>{text('Now')}</Button>}
        </div>
        {teams.length > 1 || team ? <Field label={text('Team')}><Select required value={team ?? ''} onChange={value => setTeam(value || null)} items={[{ value: '', text: text('AllTeams') }, ...teams.map(one => ({ value: String(one.TeamId), text: one.Name }))]} /></Field> : null}
      </div>
      {problem ? <NotLoaded problem={problem} again={again} /> : null}
      {answer.HasMore ? <Callout tone="info" title={text('More', number(MOST))} /> : null}
      {people.length ? (
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a table wider than its place must scroll with the keyboard
        <section className="host-card host-scroll load" aria-label={say('Site.TaskWorkload.Title')} tabIndex={0}>
          <table className="host-changes">
            <thead>
              <tr><th scope="col">{text('Person')}</th>{columns.map(column => <th key={column.First} scope="col" aria-current={column.First <= answer.Today && column.Last >= answer.Today ? 'date' : undefined}>{byDay ? <>{nameOf(column)}<br />{short(column.First)}</> : <bdi className="lz-num" dir="ltr">{formatDate(column.First, reader).slice(0, 5)}<br />{formatDate(column.Last, reader).slice(0, 5)}</bdi>}</th>)}</tr>
              <tr className="load-capacity"><th scope="row">{text('Capacity')}</th>{columns.map(column => <td key={column.First}>{column.Capacity ? <Hours minutes={column.Capacity} /> : '—'}</td>)}</tr>
            </thead>
            <tbody>{people.map(person => {
              const isOpen = opened === String(person.UserId);
              return (
                <Fragment key={person.UserId}>
                  <tr data-person={person.UserId}>
                    <th scope="row">
                      <button type="button" className="load-person" aria-expanded={isOpen} aria-label={text('ShowTasks', person.Name)} onClick={() => setOpened(isOpen ? null : String(person.UserId))}><bdi>{person.Name}</bdi></button>
                      {person.Hidden || person.Undated || person.NoEstimate ? <Facts>
                        {person.Hidden ? <span>{text('Hidden', hoursOf(person.Hidden))}</span> : null}
                        {person.Undated ? <span>{text('Undated', hoursOf(person.Undated))}</span> : null}
                        {person.NoEstimate ? <span>{text('NoEstimate', number(person.NoEstimate))}</span> : null}
                      </Facts> : null}
                    </th>
                    {columns.map((column, place) => <Cell key={column.First} planned={person.Planned[place]!} column={column} label={labelOf(column)} />)}
                  </tr>
                  {isOpen ? <tr className="load-tasks"><td colSpan={columns.length + 1}><Tasks person={person} asked={asked} turn={turn} /></td></tr> : null}
                </Fragment>
              );
            })}</tbody>
          </table>
        </section>
      ) : <EmptyState kind="noData" title={text('Nobody')} text={text('NobodyText')} />}
      <OpenTask onChanged={() => setTurn(now => now + 1)} />
    </div>
  );
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<><Workload /><Toasts /></>));
