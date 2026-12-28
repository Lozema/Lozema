/** @jsxImportSource react */
import { gridPageInit } from '@serenity-is/corelib';
import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { layoutOf } from '../../Shared/useViews.ts';
import { inPage } from '../../Shared/page.tsx';
import { openingOf } from '../../Shared/views.ts';
import { everybody, may, page } from '../client.ts';
import { readFilters } from './filters.ts';
import { TasksGrid } from './TasksGrid.tsx';
import type { Heard } from './TasksTop.tsx';

/* On its way with the page. The list asks for its tasks meanwhile, and both show together. */
const tasksTop = import('./TasksTop.tsx');
const TasksTop = lazy(() => tasksTop);
const isArchive = document.querySelector<HTMLElement>('.host-screen')!.dataset['list'] === 'archive';
const opened = await openingOf(location.search, page.View!.Views, 'task');
const initial = { ...readFilters(opened.address), ...(opened.sort.length ? { sort: opened.sort } : {}) };
const names = new Map<number, string>();
const mayWrite = !isArchive && (may('EditOwn') || may('EditTeam') || may('EditProject') || may('All'));

/* The first answer may come before the tools do, which then hear it at once. */
let tools: Heard | undefined;
let news: (to: Heard) => void = () => {};
const tell = (next: typeof news) => { news = next; if (tools) next(tools); };
const onReady = (ready: Heard) => { tools = ready; news(ready); };
const grid = new TasksGrid({ element: '#list', filters: initial, layout: layoutOf(isArchive ? 'archive' : 'tasks', page.View!.Views.Layout), isArchive, names, onSelect: tasks => tools?.select(tasks), onLoad: (total, hasMore) => tell(to => to.load(total, hasMore)), onProblem: message => tell(to => to.problem(message)) });
grid.prepare(initial, initial.sort);
gridPageInit(grid);
/* Keys and levels of the tree. They also reach the rows that are there already. */
if (!grid.isPhone) void import('./treeKeys.ts').then(({ adaptTree }) => adaptTree(grid));
/* Loaded beside the list, which does not wait for it. */
if (mayWrite && !grid.isPhone) void Promise.all([import('./writeTasks.ts'), may('Assign') ? everybody() : []]).then(([{ writeTasks }, people]) => {
  for (const person of people) names.set(person.UserId, person.Name);
  writeTasks(grid, people, () => grid.reload());
});

createRoot(document.getElementById('filters')!).render(inPage(<Suspense fallback={<div className="host-waiting" />}><TasksTop grid={grid} onReady={onReady} isArchive={isArchive} view={opened.view} initial={initial} /></Suspense>));
