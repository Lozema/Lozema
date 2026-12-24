/** @jsxImportSource react */
import { FrozenLayout, type Column, type GridOptions, type ItemMetadata } from '@serenity-is/sleekgrid';
import { formatNumber, isRtl } from '@lozema/core';
import { Badge, Icon } from '@lozema/react';
import { ListGrid } from '@lozema/bridge/list-grid';
import { GridRowSelectionMixin, omitAllGridPersistenceFlags, resolveServiceUrl, type ListResponse, type RemoteViewAjaxCallback, type SettingStorage } from '@serenity-is/corelib';
import { drawn, momentText, reader, say, zone } from '../../Shared/page.tsx';
import { isOverdue, listTasks, nameOf, page, workflowOf, type Task, type TaskFilter, type TaskListResponse } from '../client.ts';
import { DueText, PriorityMark, TaskNumber } from '../parts.tsx';
import type { Filters } from './filters.ts';
import { keepLayout } from './keepLayout.ts';
import { groupLines, isTask, lineOf, treeLines, type GroupsAnswer, type Line } from './lines.ts';
import { text } from './listText.ts';

interface Options {
  filters: Filters;
  isArchive: boolean;
  /** Names of people by their number, for a cell that was changed and not saved. */
  names: ReadonlyMap<number, string>;
  onSelect: (tasks: Task[]) => void;
  onLoad: (total: number, hasMore: boolean) => void;
  onProblem: (message: string | null) => void;
  /** The columns could not be kept for the next time. */
  onLost: () => void;
}

/** The columns that a person can hide. The name of a task always stays. */
const HIDDEN_AT_FIRST = ['StartDate', 'EstimatedMinutes', 'Progress', 'Tags', 'OwnerName', 'TeamArabicName', 'MilestoneName', 'LastChanged'];
const MOST_SUBTASKS = 200;
const statusOf = (line: Pick<Task, 'StatusId'>) => workflowOf(line)?.Statuses.find(status => status.StatusId === line.StatusId);

function chooseAll(): DocumentFragment {
  const box = document.createElement('span');
  box.className = 'select-all-items check-box no-float';
  const name = document.createElement('span');
  name.className = 'lz-sr';
  name.textContent = text('ChooseAll');
  const cell = document.createDocumentFragment();
  cell.append(box, name);
  return cell;
}

/** The mark that opens and closes a group or the subtasks. The bridge knows it by its classes and gives it to the keyboard. */
const Toggle = ({ isOpen, name }: { isOpen: boolean; name: string }) => <span className={`s-TreeToggle ${isOpen ? 's-TreeCollapse' : 's-TreeExpand'} task-toggle`} title={name}><Icon name="down" /></span>;

/** All tasks in the table of the application: groups that the server counts, subtasks that unfold, and columns as each person wants them. */
export class TasksGrid extends ListGrid<Line, Filters, Options> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Tasks.TasksGrid');
  /* Set while the constructor of the framework runs, so fields of its own would empty them again. */
  private declare selection?: GridRowSelectionMixin;
  private declare chosenTasks?: Map<string, Task>;
  private declare folded?: Set<string>;
  private declare subtasks?: Map<number, Task[]>;
  private declare answer?: ListResponse<Task>;

  protected override getIdProperty() { return 'Line'; }
  protected override getService() { return 'Tasks/Task'; }
  protected override getInitialTitle(): string { return text(this.options.isArchive ? 'Archive' : 'Title'); }
  protected override getDefaultSortBy() { return [this.options.isArchive ? 'ArchivedDate DESC' : 'TaskId DESC']; }

  /** On a phone a task is a card, and the line of a group would be as high as one. */
  private get group() { return this.isPhone ? null : this.options.filters.group; }
  /** Subtasks stand below their task as long as nothing is searched for. Otherwise each one that was found is a row of its own. */
  private get isTree() { return !this.options.isArchive && !this.group && !this.options.filters.q; }

  protected override toRequest({ q, project }: Filters) {
    const Filter: TaskFilter = { ...(q ? { Query: q } : {}), ...(this.options.isArchive ? { Archived: true } : {}), ...(this.isTree ? { TopOnly: true } : {}) };
    return { Filter, TimeZone: zone, EqualityFilter: project ? { ProjectId: Number(project) } : {} };
  }
  protected override onViewSubmit(): boolean {
    if (!super.onViewSubmit()) return false;
    const request = this.view.params as Record<string, unknown>;
    delete request['By'];
    delete request['Folded'];
    delete request['ContainsText'];
    if (this.group) Object.assign(request, { By: this.group, Folded: [...this.folded ?? []] });
    this.view.url = resolveServiceUrl(this.group ? 'Tasks/View/Groups' : 'Tasks/Task/List');
    return true;
  }
  /** The framework tells a refusal in a window of its own. Here it stands above the list, where the search can be put right. */
  protected override getViewOptions() {
    return { ...super.getViewOptions(), onAjaxCall: ((_, options) => {
      const { onError } = options;
      options.errorMode = 'none';
      options.onError = response => { this.options.onProblem(response?.Error?.Message ?? say('Site.Tasks.NotLoaded')); onError?.(response); return true; };
      return undefined;
    }) as RemoteViewAjaxCallback<Line> };
  }
  protected override onViewProcessData(response: ListResponse<Line>): ListResponse<Line> {
    const answer = super.onViewProcessData(response) as unknown as TaskListResponse & GroupsAnswer;
    this.options.onProblem(null);
    this.options.onLoad(answer.Groups ? (answer as unknown as { Tasks: number }).Tasks : answer.TotalCount ?? 0, Boolean(answer.HasMore));
    this.answer = answer;
    return { ...answer, Entities: this.lines() };
  }
  private lines(): Line[] {
    const answer = this.answer!;
    if ('Groups' in answer) return groupLines(answer as unknown as GroupsAnswer, this.folded ?? new Set());
    const tasks = answer.Entities ?? [];
    return this.isTree ? treeLines(tasks, this.subtasks ?? new Map()) : tasks.map(task => lineOf(task));
  }

  protected override phoneLines(): [string, string?][] {
    return this.options.isArchive ? [['Title', 'TaskId'], ['AssigneeId', 'StatusId'], ['ProjectName', 'ArchivedDate']] : [['Title', 'TaskId'], ['AssigneeId', 'StatusId'], ['DueDate', 'Priority']];
  }
  protected override getSlickOptions(): GridOptions {
    return { ...super.getSlickOptions(), enableCellNavigation: !this.isPhone, ...(this.isPhone ? {} : { layoutEngine: () => new FrozenLayout() }) };
  }

  protected override createColumns(): Column<Line>[] {
    const { isArchive, names } = this.options;
    const of = (draw: (task: Line & Task) => ReturnType<typeof drawn> | string) => ({ item }: { item?: Line }) => (isTask(item) ? draw(item) : '');
    const plain = (value: string | undefined) => (value ? drawn(<bdi>{value}</bdi>) : '');
    const days = (value: string | undefined) => (value ? drawn(<DueText task={{ State: 'done', DueDate: value } as Task} />) : '');
    const columns: Column<Line>[] = [
      { field: 'TaskId', name: text('Number'), width: 100, minWidth: 76, format: of(task => drawn(<TaskNumber id={task.TaskId} />)) },
      { field: 'Title', name: text('Name'), width: 340, minWidth: 160, togglable: false, format: ({ item }) => (item?.Group ? this.heading(item) : isTask(item) ? this.title(item) : '') } as Column<Line>,
      { field: 'StatusId', name: text('Status'), width: 146, minWidth: 104, format: of(task => { const status = statusOf(task); return drawn(<span className="host-line"><Badge tone={status?.Tone ?? task.StatusTone}>{status ? nameOf(status) : task.StatusArabicName}</Badge></span>); }) },
      { field: 'Priority', name: text('Priority'), width: 110, minWidth: 92, format: of(task => drawn(<PriorityMark priority={task.Priority} />)) },
      { field: 'AssigneeId', name: text('Assignee'), width: 150, minWidth: 104, format: of(task => plain(task.AssigneeId ? names.get(task.AssigneeId) ?? task.AssigneeName : undefined)) },
      /* A day that was typed over the stored one has no hour yet. */
      { field: 'DueDate', name: text('Due'), width: 150, minWidth: 124, format: of(task => { const { DueAt, ...rest } = task; return task.DueDate ? drawn(<DueText task={DueAt && task.DueDate === task.storedDue ? task : rest} />) : ''; }) },
      { field: 'ProjectName', name: text('Project'), width: 160, minWidth: 104, format: of(task => plain(task.ProjectName)) },
      { field: 'StartDate', name: text('Start'), width: 130, minWidth: 116, format: of(task => days(task.StartDate)) },
      { field: 'EstimatedMinutes', name: text('Estimate'), width: 100, minWidth: 84, format: of(task => (task.EstimatedMinutes ? drawn(<span className="lz-num">{text('Hours', formatNumber(task.EstimatedMinutes / 60, reader, { maximumFractionDigits: 1 }))}</span>) : '')) },
      { field: 'Progress', name: text('Progress'), width: 90, minWidth: 80, format: of(task => drawn(<span className="lz-num">{formatNumber(task.Progress / 100, reader, { style: 'percent' })}</span>)) },
      { field: 'Tags', name: text('Tags'), width: 160, minWidth: 100, sortable: false, format: of(task => plain(task.Tags?.join(reader.language === 'ar' ? '، ' : ', '))) },
      { field: 'OwnerName', name: text('Owner'), width: 140, minWidth: 104, format: of(task => plain(task.OwnerName)) },
      { field: 'TeamArabicName', name: text('Team'), width: 130, minWidth: 100, format: of(task => plain((reader.language === 'en' && task.TeamEnglishName) || task.TeamArabicName)) },
      { field: 'MilestoneName', name: text('Milestone'), width: 140, minWidth: 100, sortable: false, format: of(task => plain(task.MilestoneName)) },
      { field: 'LastChanged', name: text('Changed'), width: 150, minWidth: 140, format: of(task => drawn(<span className="lz-num lz-ltr">{momentText(task.LastChanged)}</span>)) },
      ...(isArchive ? [{ field: 'ArchivedDate', name: text('ArchivedOn'), width: 150, minWidth: 140, format: of(task => (task.ArchivedDate ? drawn(<span className="lz-num lz-ltr">{momentText(task.ArchivedDate)}</span>) : '')) } as Column<Line>] : []),
    ].map(column => ({ sortable: true, ...column, id: column.field! }));
    const select = GridRowSelectionMixin.createSelectColumn({ nameFormat: chooseAll, toolTip: text('ChooseAll'), width: 44, minWidth: 44, maxWidth: 44, togglable: false } as Partial<Column>) as Column<Line>;
    const isHidden = (column: Column<Line>) => !this.isPhone && HIDDEN_AT_FIRST.includes(column.field!);
    return [...this.fit([select, ...columns.filter(column => !isHidden(column))]), ...columns.filter(isHidden).map(column => ({ ...column, visible: false }))];
  }
  private heading({ Group: group, isFolded }: Line) {
    return drawn(<span className="task-heading"><Toggle isOpen={!isFolded} name={text(isFolded ? 'Unfold' : 'Fold', group!.Name)} /><strong><bdi>{group!.Name}</bdi></strong> <span className="lz-num task-count">{formatNumber(group!.Count, reader)}</span></span>);
  }
  private title(task: Line & Task) {
    const isOpen = this.subtasks?.has(task.TaskId) ?? false;
    const cell = drawn(
      <span className="task-name">
        {this.isTree && !this.isPhone ? task.Subtasks ? <Toggle isOpen={isOpen} name={text(isOpen ? 'HideSubtasks' : 'ShowSubtasks', formatNumber(task.Subtasks, reader))} /> : <span className="task-toggle" /> : null}
        <a href={`?task=${task.TaskId}`}><bdi>{task.Title}</bdi></a>
        {task.Visibility === 'private' ? <Icon name="lock" /> : null}
        {task.Subtasks ? <span className="lz-num task-count" dir="ltr">{formatNumber(task.SubtasksDone, reader)}/{formatNumber(task.Subtasks, reader)}</span> : null}
        {!this.isTree && task.ParentTitle ? <bdi className="task-count task-parent">{task.ParentTitle}</bdi> : null}
      </span>);
    if (task['_indent']) (cell.firstElementChild as HTMLElement).dataset['indent'] = String(Math.min(task['_indent'], 6));
    return cell;
  }
  protected override getItemMetadata(line: Line, index: number): ItemMetadata {
    const names = line?.Group ? 'task-line-group' : isTask(line) && isOverdue(line) ? 'task-line-late' : '';
    /* The name of a group may run over the empty cells beside it, but not out of a part that stays while the rest scrolls. */
    const isPinned = this.slickGrid?.getColumns().some(column => column.frozen);
    return { ...super.getItemMetadata(line, index), ...(names ? { cssClasses: names } : {}), ...(line?.Group && !this.isPhone && !isPinned ? { columns: { Title: { colspan: '*' } } } : {}) };
  }

  protected override afterInit() {
    super.afterInit();
    /* The columns that were kept come after this. */
    this.view.onDataLoaded.subscribe(() => this.letKeysScroll());
    this.folded = new Set();
    this.subtasks = new Map();
    this.chosenTasks = new Map();
    this.selection = new GridRowSelectionMixin(this, { selectable: line => isTask(line as Line) });
    this.selection.onSelectionChanged.subscribe(() => this.tellChosen());
    /* The whole cell chooses, not only the box in it: it is easier to hit, and a press is not lost when the row is drawn anew under it. */
    this.slickGrid.onClick.subscribe((event: Event & { row?: number }) => {
      const target = event.target as Element;
      if (!target.matches('.slick-cell') || !target.querySelector('.select-item')) return;
      const key = (this.view.getItem(event.row!) as Line).Line;
      const keys = this.selection!.getSelectedKeys();
      this.selectKeys(keys.includes(key) ? keys.filter(one => one !== key) : [...keys, key]);
    });
    this.slickContainer.getNode().addEventListener('click', event => {
      const toggle = (event.target as Element).closest('.s-TreeToggle');
      const row = toggle?.closest<HTMLElement>('.slick-row');
      if (row) void this.toggle(this.view.getItem(Number(row.dataset['row'])) as Line);
    });
  }
  private async toggle(line: Line) {
    if (line.Group) {
      const { Key } = line.Group;
      if (!this.folded!.delete(Key)) this.folded!.add(Key);
      this.refresh();
      return;
    }
    const id = line.TaskId!;
    if (!this.subtasks!.delete(id)) {
      try {
        this.subtasks!.set(id, await this.readSubtasks([id]));
      } catch (error) {
        this.options.onProblem((error as Error).message);
        return;
      }
    }
    this.view.setItems(this.lines(), true);
  }
  private readSubtasks = async (ids: readonly number[]): Promise<Task[]> =>
    (await listTasks({ EqualityFilter: { ParentId: ids }, Sort: ['Position'], Take: MOST_SUBTASKS * ids.length })).Entities ?? [];

  /** Reads the page again, with the subtasks that are open. */
  async reload() {
    const open = [...this.subtasks?.keys() ?? []];
    if (open.length && this.isTree) {
      const all = await this.readSubtasks(open).catch(() => null);
      if (all) for (const id of open) this.subtasks!.set(id, all.filter(task => task.ParentId === id));
    }
    this.refresh();
  }

  /** The same task in two groups counts once. A task that was chosen on another page stays known. */
  private tellChosen() {
    const keys = this.selection!.getSelectedKeys();
    const known = this.chosenTasks!;
    this.chosenTasks = new Map(keys.flatMap(key => { const line = this.view.getItemById(key) as Line | undefined; const task = isTask(line) ? line : known.get(key); return task ? [[key, task]] : []; }));
    this.options.onSelect([...new Map([...this.chosenTasks.values()].map(task => [task.TaskId, task])).values()]);
  }
  /** Leaves only these chosen, such as those that the server refused. */
  choose(ids: readonly number[]) {
    this.selectKeys([...this.chosenTasks!].filter(([, task]) => ids.includes(task.TaskId)).map(([key]) => key));
  }
  private selectKeys(keys: string[]) {
    this.selection!.setSelectedKeys(keys);
    this.slickGrid.invalidate();
    this.tellChosen();
  }
  override filterBy(filters: Filters) {
    this.selection?.clear();
    this.chosenTasks?.clear();
    this.options.onSelect([]);
    if (filters.group !== this.options.filters.group) this.folded?.clear();
    super.filterBy(filters);
  }

  /* The framework keeps the columns: which ones, in what order, how wide, and which stay in sight. They go with the person to another device. */
  protected override gridPersistenceFlags() { return { ...omitAllGridPersistenceFlags, columnVisibility: true, columnWidths: true, columnPinning: true, restoreOptions: { newVisibleColumns: true } }; }
  protected override getPersistenceKey() { return 'columns'; }
  protected override getPersistenceStorage(): SettingStorage {
    if (this.isPhone || this.options.isArchive) return null!;
    return { getItem: () => page.View?.Layout ?? null!, setItem: (_, content) => keepLayout('list', content, this.options.onLost) };
  }
  /** Shows these columns in this order. */
  arrange(columns: readonly { id: string; isShown: boolean; isPinned: boolean }[]) {
    const grid = this.slickGrid;
    for (const column of grid.getAllColumns()) (column as Column).frozen = columns.find(one => one.id === column.id)?.isPinned || (GridRowSelectionMixin.isSelectColumn(column) && columns.some(one => one.isPinned)) ? 'start' : undefined!;
    const select = grid.getAllColumns().filter(GridRowSelectionMixin.isSelectColumn).map(column => column.id!);
    grid.reorderColumns([...select, ...columns.map(one => one.id)], { notify: false, setVisible: [...select, ...columns.filter(one => one.isShown).map(one => one.id)] });
    grid.invalidate();
    this.letKeysScroll();
    this.persistSettings();
  }
  /** With the names pinned, nothing in the part that scrolls takes the focus, so that part takes it itself and the arrows scroll it. */
  private letKeysScroll() {
    if (this.isPhone) return;
    const isPinned = this.slickGrid.getColumns().some(column => column.frozen);
    /* Everywhere else the bridge keeps the Tab key away from a viewport, but lets it hand the focus to a cell. */
    for (const part of this.slickContainer.getNode().querySelectorAll<HTMLElement>('.slick-viewport.sg-body')) part.tabIndex = isPinned && !part.classList.contains('sg-start') ? 0 : -1;
  }
  get arranged(): { id: string; title: string; isShown: boolean; isPinned: boolean; isFixed: boolean }[] {
    return this.slickGrid.getAllColumns().filter(column => !GridRowSelectionMixin.isSelectColumn(column))
      .map(column => ({ id: column.id!, title: column.name!, isShown: column.visible !== false, isPinned: Boolean(column.frozen), isFixed: column.togglable === false }));
  }
  get isRtl() { return isRtl(this.domNode); }
}
