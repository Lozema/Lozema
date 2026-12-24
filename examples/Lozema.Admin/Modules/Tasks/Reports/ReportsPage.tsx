/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { Button, Callout, Combobox, DateRangePicker, EmptyState, Field, Select, Skeleton, Spinner, Toasts, type ComboItem } from '@lozema/react';
import { stringFormat, type ListResponse, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ExportMenu } from '../../Shared/ExportMenu.tsx';
import { ask, inPage, reader, say, zone } from '../../Shared/page.tsx';
import { everybody, nameOf, page, type Priority } from '../client.ts';
import { number, text as shared } from '../parts.tsx';
import { figure, nameOfRow, pictureOf, readAsked, requestOf, writeAsked, type About, type Asked, type Found } from './reports.ts';

const ReportPicture = lazy(() => import('./ReportPicture.tsx'));
const Behind = lazy(() => import('./Behind.tsx'));
const text = (key: string, ...values: string[]) => stringFormat(say(`Site.TaskReportPage.${key}`), ...values);

interface Made extends ServiceResponse { Report: About; By: string; From?: string; To?: string; Found: Found }
interface Choices { projects: ComboItem[]; teams: ComboItem[]; people: ComboItem[] }
const NOTHING: Choices = { projects: [], teams: [], people: [] };

/** Each list alone: without one of them the other filters still work. */
function useChoices(): Choices {
  const [choices, setChoices] = useState(NOTHING);
  useEffect(() => {
    const put = (part: keyof Choices) => (items: ComboItem[]) => setChoices(now => ({ ...now, [part]: items }));
    ask<ListResponse<{ ProjectId: number; Name: string; Code: string }>>('Tasks/Project/List', { Sort: ['Name'], Take: 500 }).then(({ Entities: all = [] }) => all.map(one => ({ value: String(one.ProjectId), text: one.Name, detail: one.Code }))).then(put('projects'), () => {});
    ask<ListResponse<{ TeamId: number; ArabicName: string; EnglishName?: string }>>('Tasks/Team/List', {}).then(({ Entities: all = [] }) => all.map(one => ({ value: String(one.TeamId), text: nameOf(one) }))).then(put('teams'), () => {});
    everybody().then(all => all.map(one => ({ value: String(one.UserId), text: one.Name }))).then(put('people'), () => {});
  }, []);
  return choices;
}

function Table({ made: { Found: found, Report: about, By: by }, onOpen }: { made: Made; onOpen: (measure: string, row: string | null) => void }) {
  const { Columns: columns, Rows: rows, Total: total } = found;
  const cell = (value: number | null, at: number, row: string | null, name: string) => {
    const column = columns[at]!;
    const shown = figure(value, column.Unit, reader, text);
    return <td key={column.Key}>{value ? <button type="button" className="report-number" aria-label={text('ShowBehind', name, column.Name, shown)} onClick={() => onOpen(column.Key, row)}><bdi>{shown}</bdi></button> : <bdi>{shown}</bdi>}</td>;
  };
  const byName = about.By.find(one => one.Key === by)?.Name;
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a table wider than a phone must scroll with the keyboard
    <section className="report-table" aria-label={`${about.Name}: ${byName}`} tabIndex={0}>
      <table>
        <thead><tr><th scope="col">{byName}</th>{columns.map(column => <th key={column.Key} scope="col">{column.Name}</th>)}</tr></thead>
        <tbody>{rows.map(row => { const name = nameOfRow(row, reader, text); return <tr key={row.Key} data-row={row.Key}><th scope="row"><bdi>{name}</bdi></th>{row.Values.map((value, at) => cell(value, at, row.Key, name))}</tr>; })}</tbody>
        {/* How things stood at the end of the last day is the last row itself, so there is no sum. */}
        {about.NeedsProject ? null : <tfoot><tr><th scope="row">{text('Total')}</th>{total.map((value, at) => cell(value, at, null, text('Total')))}</tr></tfoot>}
      </table>
    </section>
  );
}

function Reports() {
  const [asked, setAsked] = useState(() => readAsked(location.search));
  const [all, setAll] = useState<{ reports: About[]; mayExport: boolean }>();
  const [made, setMade] = useState<{ of: string; answer: Made }>();
  const [problem, setProblem] = useState<{ of: string; message: string }>();
  const [turn, setTurn] = useState(0);
  const choices = useChoices();
  useEffect(() => {
    ask<ServiceResponse & { Reports: About[]; MayExport: boolean }>('Tasks/Report/List', {}).then(({ Reports: reports, MayExport: mayExport }) => setAll({ reports, mayExport }), (error: Error) => setProblem({ of: '', message: error.message }));
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [turn]);

  const change = (part: Partial<Asked>) => {
    /* Another report or filter closes the tasks behind a number of the old one. */
    const next = { ...asked, measure: null, row: null, ...part };
    setAsked(next);
    history.replaceState(null, '', location.pathname + writeAsked(next, location.search));
  };
  const about = all?.reports.find(one => one.Key === asked.report) ?? all?.reports[0];
  const isWaiting = Boolean(about?.NeedsProject && !asked.project);
  const request = about && !isWaiting ? requestOf(asked, about) : null;
  const wanted = request ? JSON.stringify([request, turn]) : null;
  useEffect(() => {
    if (!wanted) return undefined;
    let isWanted = true;
    const [sent] = JSON.parse(wanted) as [object];
    ask<Made>('Tasks/Report/Read', { ...sent, TimeZone: zone }).then(answer => { if (isWanted) { setMade({ of: wanted, answer }); setProblem(undefined); } }, (error: Error) => { if (isWanted) setProblem({ of: wanted, message: error.message }); });
    return () => { isWanted = false; };
  }, [wanted]);
  if (!about) return problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{shared('Reload')}</Button>}>{problem.message}</Callout> : <Skeleton shape="record" />;

  const failure = problem && (problem.of === wanted || !problem.of) ? problem.message : undefined;
  /* The last answer stays until the new one is there, but never under the name of another report. */
  const shown = !failure && !isWaiting && made?.answer.Report.Key === about.Key ? made.answer : undefined;
  const picture = shown ? pictureOf(shown.Found, shown.By) : null;
  const hasFilters = Boolean(asked.team || asked.person || asked.priority || asked.from || asked.to || asked.project);
  const measure = shown?.Found.Columns.find(one => one.Key === asked.measure);
  const row = shown?.Found.Rows.find(one => one.Key === asked.row);
  const byName = about.By.find(one => one.Key === (shown?.By ?? asked.by))?.Name ?? about.By[0]!.Name;
  return (
    <>
      <section className="host-card host-fields lz-no-print" aria-label={text('Filters')}>
        <div className="report-filters">
          <Field label={text('Report')}><Select required value={about.Key} items={all!.reports.map(one => ({ value: one.Key, text: one.Name }))} onChange={report => report && change({ report, by: null })} /></Field>
          {about.By.length > 1 ? <Field label={text('By')}><Select required value={about.By.some(one => one.Key === asked.by) ? asked.by : about.By[0]!.Key} items={about.By.map(one => ({ value: one.Key, text: one.Name }))} onChange={by => change({ by })} /></Field> : null}
          <Field label={text('Project')} required={about.NeedsProject}><Combobox clearable placeholder={text(about.NeedsProject ? 'ChooseProject' : 'AllProjects')} items={choices.projects} value={asked.project} onChange={project => change({ project })} /></Field>
          <Field label={text('Team')}><Select value={asked.team} placeholder={text('AllTeams')} items={choices.teams} onChange={team => change({ team })} /></Field>
          <Field label={text('Person')}><Combobox clearable placeholder={text('AllPeople')} items={choices.people} value={asked.person} onChange={person => change({ person })} /></Field>
          <Field label={text('Priority')}><Select value={asked.priority} placeholder={text('AllPriorities')} items={(Object.keys(page.Priorities) as Priority[]).map(value => ({ value, text: page.Priorities[value] }))} onChange={priority => change({ priority })} /></Field>
          {about.OverPeriod ? <div className="report-dates"><Field label={text('Dates')} hint={text('UsualDates')} group><DateRangePicker value={{ from: asked.from, to: asked.to }} onChange={({ from, to }, wrong) => { if (!wrong || wrong === 'incomplete') change({ from, to }); }} /></Field></div> : null}
        </div>
        {hasFilters ? <div><Button size="sm" variant="quiet" onClick={() => change({ team: null, person: null, priority: null, from: null, to: null, project: null })}>{text('Clear')}</Button></div> : null}
      </section>
      <section className="host-card report-card" aria-label={about.Name} aria-busy={wanted !== null && made?.of !== wanted && !failure}>
        <div className="host-card-head">
          <h2>{about.Name} <small>{!about.OverPeriod ? text('Now') : shown?.From && shown.To ? <bdi>{text('FromTo', formatDate(shown.From, reader), formatDate(shown.To, reader))}</bdi> : null}</small></h2>
          {all!.mayExport && request ? <ExportMenu service="Tasks/Report/Export" request={() => request as object} /> : null}
        </div>
        {failure ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{shared('Reload')}</Button>}>{failure}</Callout> : null}
        {isWaiting ? <EmptyState kind="noData" level={3} title={text('NeedsProject')} text={text('NeedsProjectText')} /> : null}
        {!shown && !failure && !isWaiting ? <Spinner label={text('Running')} /> : null}
        {shown ? shown.Found.Rows.length ? <>
          {picture ? <Suspense fallback={<div className="host-chart-place"><Skeleton /></div>}><ReportPicture title={text('Chart', about.Name, picture.at.map(at => shown.Found.Columns[at]!.Name).join(reader.language === 'ar' ? '، ' : ', '), byName)} axis={byName} found={shown.Found} at={picture.at} isTime={picture.isTime} text={text} /></Suspense> : null}
          <Table made={shown} onOpen={(next, key) => change({ measure: next, row: key })} />
          {shown.Found.LeftOut ? <p className="lz-muted">{text('LeftOut', number(shown.Found.LeftOut))}</p> : null}
        </> : <EmptyState kind="noResults" level={3} title={text('NoRows')} text={text('NoRowsText')} /> : null}
        <details className="report-formula"><summary>{text('Formula')}</summary><p>{about.Formula}</p><p className="lz-muted">{text('OnlySeen')}</p></details>
      </section>
      <Suspense>{request && measure ? <Behind title={text('BehindOf', measure.Name, row ? nameOfRow(row, reader, text) : text('Total'))} request={{ ...request, Filter: { ...request.Filter, Report: { ...request.Filter.Report, Measure: measure.Key, ...(asked.row === null ? {} : { Row: asked.row }) } } }} text={text} onClose={() => change({})} /> : null}</Suspense>
    </>
  );
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<><Reports /><Toasts /></>));
