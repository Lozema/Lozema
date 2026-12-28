/** @jsxImportSource react */
import { Badge, Button, Callout, ConfirmDialog, EmptyState, FilterBar, Field, Icon, RowActions, Select, showToast, Skeleton, Toasts, useFilters, type MenuEntry } from '@lozema/react';
import { resolveUrl, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PageActions } from '../../Shared/PageActions.tsx';
import { ask, inPage } from '../../Shared/page.tsx';
import { may, page } from '../client.ts';
import { Facts, number, text as shared } from '../parts.tsx';
import { text, type Template } from './templates.ts';

const UseTemplate = lazy(() => import('./UseTemplate.tsx'));
const TemplateEditor = lazy(() => import('./TemplateEditor.tsx'));

type Opened = { what: 'use' | 'edit' | 'delete'; one: Template } | { what: 'new' } | null;

function Templates() {
  const { values: { q, kind, own }, count, set, clear } = useFilters({ q: '', kind: '', own: '' }, { resets: [] });
  const [found, setFound] = useState<{ templates: Template[]; mayShare: boolean }>();
  const [problem, setProblem] = useState<string>();
  const [turn, setTurn] = useState(0);
  const [opened, setOpened] = useState<Opened>(null);
  const load = useCallback(() => setTurn(now => now + 1), []);
  useEffect(() => {
    let isWanted = true;
    ask<ServiceResponse & { Templates: Template[]; MayShare: boolean }>('Tasks/Template/List', {}).then(({ Templates: templates, MayShare: mayShare }) => { if (isWanted) { setFound({ templates, mayShare }); setProblem(undefined); } }, (error: Error) => { if (isWanted) setProblem(error.message || text('NotLoaded')); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [turn]);
  const wanted = q.trim().toLocaleLowerCase();
  const templates = found?.templates.filter(one => (!kind || one.Kind === kind) && (!own || (own === 'own') === (one.OwnerId === page.Me)) && `${one.Name} ${one.Note ?? ''}`.toLocaleLowerCase().includes(wanted));
  const mayAdd = may('Create');
  const start = (one: Template) => {
    /* A project is made with the form of the projects, which has the template chosen already. */
    if (one.Kind === 'project') window.location.assign(resolveUrl(`~/tasks/projects?template=${one.TemplateId}`));
    else setOpened({ what: 'use', one });
  };
  const add = mayAdd ? <Button variant="main" icon="plus" onClick={() => setOpened({ what: 'new' })}>{text('New')}</Button> : null;
  const menu = (one: Template): MenuEntry[] => (one.MayEdit ? [{ text: text('Edit'), icon: 'edit', onSelect: () => setOpened({ what: 'edit', one }) }, 'separator', { text: text('Delete'), icon: 'trash', danger: true, onSelect: () => setOpened({ what: 'delete', one }) }] : []);
  return (
    <>
      {add ? <PageActions><div className="task-tools">{add}</div></PageActions> : null}
      <FilterBar search={q} onSearch={value => set({ q: value })} placeholder={text('Find')} count={count} onClear={clear} result={templates ? text('Found', number(templates.length)) : undefined}>
        <Field label={text('Kind')}><Select value={kind || null} placeholder={text('All')} items={[{ value: 'task', text: text('OfTask') }, { value: 'project', text: text('OfProject') }]} onChange={value => set({ kind: value ?? '' })} /></Field>
        <Field label={text('Whose')}><Select value={own || null} placeholder={text('All')} items={[{ value: 'own', text: text('Mine') }, { value: 'others', text: text('Others') }]} onChange={value => set({ own: value ?? '' })} /></Field>
      </FilterBar>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={load}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {templates ? templates.length ? <ul className="task-list template-list">{templates.map(one => (
        <li key={one.TemplateId} data-template={one.TemplateId}>
          <Icon name={one.Kind === 'project' ? 'box' : 'done'} />
          <div className="task-what">
            <strong><bdi>{one.Name}</bdi></strong>
            {one.Note ? <p className="lz-muted project-line"><bdi>{one.Note}</bdi></p> : null}
            <Facts><span>{text(one.Kind === 'project' ? 'OfProject' : 'OfTask')}</span><span>{text('TasksIn', number(one.Tasks))}</span><span><bdi>{one.OwnerName}</bdi></span></Facts>
          </div>
          <div className="task-state">{one.IsShared ? <Badge tone="info" icon="users">{text('Shared')}</Badge> : <Badge icon="lock">{text('OnlyMine')}</Badge>}{mayAdd ? <Button size="sm" aria-label={text('UseOne', one.Name)} onClick={() => start(one)}>{text('Use')}</Button> : null}</div>
          <RowActions record={one.Name} items={menu(one)} />
        </li>
      ))}</ul> : wanted || count ? <EmptyState kind="noResults" action={<Button onClick={clear}>{text('ClearFilters')}</Button>} /> : <EmptyState kind="noData" title={text('None')} text={text(mayAdd ? 'NoneText' : 'NoneForReader')} action={add} />
        : problem ? null : <div aria-busy="true" className="task-loading">{[1, 2, 3].map(one => <Skeleton key={one} />)}</div>}
      <Suspense>
        {opened?.what === 'use' ? <UseTemplate template={opened.one} onClose={() => setOpened(null)} /> : null}
        {opened?.what === 'edit' || opened?.what === 'new' ? <TemplateEditor template={opened.what === 'edit' ? opened.one : null} mayShare={found!.mayShare} onSaved={() => { setOpened(null); showToast(text('Kept')); load(); }} onClose={() => setOpened(null)} /> : null}
      </Suspense>
      <ConfirmDialog open={opened?.what === 'delete'} danger title={text('DeleteOne', opened?.what === 'delete' ? opened.one.Name : '')} confirmText={text('Delete')} onCancel={() => setOpened(null)} onConfirm={async () => { await ask('Tasks/Template/Delete', { TemplateId: (opened as { one: Template }).one.TemplateId }); setOpened(null); showToast(text('Deleted')); load(); }}>{text('DeleteText')}</ConfirmDialog>
      <Toasts />
    </>
  );
}

const place = document.getElementById('tasks')!;
place.className = 'task-body';
createRoot(place).render(inPage(<Templates />));
