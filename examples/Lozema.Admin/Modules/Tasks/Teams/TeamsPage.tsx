/** @jsxImportSource react */
import { Badge, Button, Callout, EmptyState, Field, FilterBar, Icon, Select, Skeleton, Toasts, useAddress, useFilters } from '@lozema/react';
import type { ListResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PageActions } from '../../Shared/PageActions.tsx';
import { ask, inPage } from '../../Shared/page.tsx';
import { may, nameOf } from '../client.ts';
import { Facts, number, text as shared } from '../parts.tsx';
import { field, text, type Team } from './teams.ts';

const TeamPanel = lazy(() => import('./TeamPanel.tsx'));
/** An application has few teams. Whoever has more finds one by its name. */
const MOST = 500;

function Teams() {
  const { values: { q, state }, count, set, clear } = useFilters({ q: '', state: 'active' }, { resets: [] });
  const [found, setFound] = useState<{ teams: Team[]; total: number }>();
  const [problem, setProblem] = useState<string>();
  const [turn, setTurn] = useState(0);
  const [opened, setOpened] = useAddress('team');
  const load = useCallback(() => setTurn(now => now + 1), []);
  useEffect(() => {
    let isWanted = true;
    ask<ListResponse<Team>>('Tasks/Team/List', { ContainsText: q, EqualityFilter: state === 'active' ? { IsActive: 1 } : state === 'closed' ? { IsActive: 0 } : {}, IncludeDeleted: true, Take: MOST }).then(({ Entities: teams = [], TotalCount: total = 0 }) => {
      if (!isWanted) return;
      setFound({ teams, total });
      setProblem(undefined);
    }, (error: Error) => { if (isWanted) setProblem(error.message || text('NotLoaded')); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [q, state, turn]);
  const add = may('Teams') ? <Button variant="main" icon="plus" onClick={() => setOpened('new')}>{text('New')}</Button> : null;
  const id = Number(opened);
  return (
    <>
      {add ? <PageActions><div className="task-tools">{add}</div></PageActions> : null}
      <FilterBar search={q} onSearch={value => set({ q: value })} placeholder={text('Find')} count={count} onClear={clear} result={found ? text('Found', number(found.total)) : undefined}>
        <Field label={text('State')}><Select required value={state} items={[{ value: 'active', text: text('Active') }, { value: 'closed', text: text('Closed') }, { value: 'all', text: text('All') }]} onChange={value => set({ state: value ?? 'active' })} /></Field>
      </FilterBar>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={load}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {found ? found.teams.length ? <ul className="task-list team-list">{found.teams.map(team => (
        <li key={team.TeamId} data-team={team.TeamId}>
          <Icon name="users" />
          <div className="task-what">
            <span className="task-title"><a href={`?team=${team.TeamId}`} onClick={event => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey) { event.preventDefault(); setOpened(String(team.TeamId)); } }}><bdi>{nameOf(team)}</bdi></a></span>
            {team.Note ? <p className="lz-muted project-line"><bdi>{team.Note}</bdi></p> : null}
            <Facts><span>{field('MemberCount')}: <bdi className="lz-num">{number(team.MemberCount)}</bdi></span><span>{field('ProjectCount')}: <bdi className="lz-num">{number(team.ProjectCount)}</bdi></span><span>{field('OpenTasks')}: <bdi className="lz-num">{number(team.OpenTasks)}</bdi></span></Facts>
          </div>
          {team.IsActive === 1 ? null : <Badge>{text('Closed')}</Badge>}
        </li>
      ))}</ul> : q || count ? <EmptyState kind="noResults" action={<Button onClick={clear}>{text('ClearFilters')}</Button>} /> : <EmptyState kind="noData" title={text('None')} text={text(may('Teams') ? 'NoneText' : 'NoneForReader')} action={add} />
        : problem ? null : <div aria-busy="true" className="task-loading">{[1, 2, 3].map(one => <Skeleton key={one} />)}</div>}
      <Suspense>{opened === 'new' && may('Teams') ? <TeamPanel key="new" id={null} onSaved={load} onClose={() => setOpened(null)} /> : id > 0 ? <TeamPanel key={id} id={id} onSaved={load} onClose={() => setOpened(null)} /> : null}</Suspense>
      <Toasts />
    </>
  );
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<Teams />));
