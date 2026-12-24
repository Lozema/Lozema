import type { Task, WorkflowStatus } from '../client.ts';
import { besideOf, cellOf, moved, placeOf, readBoard, wishOf, withMore, type Board, type BoardAnswer, type Division, type MoreAnswer, type Place, type Wish } from './boardState.ts';

/** What the board asks the server for. */
export interface BoardServer {
  read(question: object): Promise<BoardAnswer>;
  more(question: object): Promise<MoreAnswer>;
  update(id: number, version: number, entity: object): Promise<unknown>;
  move(move: { TaskId: number; StatusId?: number; Version?: number; AfterId?: number; BeforeId?: number }): Promise<unknown>;
  task(id: number): Promise<Task>;
  next(task: Task): readonly WorkflowStatus[];
  isConflict(error: unknown): boolean;
}
export interface BoardState { board?: Board; problem?: string | undefined; isLoading: boolean }
/** Why a card went back. */
export type Tell = (task: Task, reason: 'NoStep' | 'OtherProject' | Error) => void;

const MOST_CARDS = 100;

/**
 * The cards and everything that happens to them. A move shows at once and goes to the server behind the ones before it. One that is refused
 * goes back to where it was, and after the last answer the board is read anew, so it always ends with what the server has.
 */
export class BoardStore {
  readonly #server: BoardServer;
  readonly #tell: Tell;
  readonly #listeners = new Set<() => void>();
  #state: BoardState = { isLoading: true };
  #division: Division = { by: 'status', lanes: null, project: null };
  #question: object = {};
  #queue: Promise<void> = Promise.resolve();
  #waiting = 0;
  #serial = 0;
  #isHeld = false;
  #held: (() => void) | null = null;
  /** Tasks that this page wrote since the board was read. Their version is older than the stored one. */
  readonly #written = new Set<number>();

  constructor(server: BoardServer, tell: Tell) {
    this.#server = server;
    this.#tell = tell;
  }
  readonly state = (): BoardState => this.#state;
  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };
  #set(part: Partial<BoardState>) {
    this.#state = { ...this.#state, ...part };
    for (const listener of this.#listeners) listener();
  }

  /** Asks for another board. The one before stays in sight until the answer is there. */
  show(division: Division, question: object): Promise<void> {
    this.#division = division;
    this.#question = question;
    this.#set({ isLoading: true });
    return this.reload();
  }
  async reload(): Promise<void> {
    /* The last answer of the queue reads the board anyway. */
    if (this.#waiting) return;
    this.#serial += 1;
    const serial = this.#serial;
    const isNew = this.#state.isLoading;
    const longest = isNew ? 0 : Math.max(0, ...[...this.#state.board?.cells.values() ?? []].map(cell => cell.ids.length));
    try {
      const answer = await this.#server.read({ ...this.#question, ...(longest > 0 ? { Cards: Math.min(Math.max(longest, this.#division.lanes ? 10 : 30), MOST_CARDS) } : {}) });
      const take = () => { this.#written.clear(); this.#set({ board: readBoard(answer), problem: undefined, isLoading: false }); };
      if (serial !== this.#serial) return;
      if (this.#isHeld) this.#held = take;
      else take();
    } catch (error) {
      if (serial === this.#serial) this.#set({ problem: (error as Error).message, isLoading: false });
    }
  }
  /** While somebody holds a card, the board under it stays as it is. */
  hold(isHeld: boolean): void {
    this.#isHeld = isHeld;
    const take = this.#held;
    this.#held = null;
    if (!isHeld && take && !this.#waiting) take();
  }

  async more(column: string, lane: string): Promise<number[]> {
    const serial = this.#serial;
    const AfterId = cellOf(this.#state.board!, column, lane).ids.at(-1);
    const answer = await this.#server.more({ ...this.#question, Column: column, ...(this.#division.lanes ? { Lane: lane } : {}), ...(AfterId ? { AfterId } : {}) });
    if (serial !== this.#serial) return [];
    this.#set({ board: withMore(this.#state.board!, column, lane, answer) });
    return answer.TaskIds;
  }

  /** What dropping the card there would change, or why it cannot go there. */
  answer(id: number, to: Place): ReturnType<typeof wishOf> {
    const board = this.#state.board!;
    return wishOf(this.#division, placeOf(board, id)!, to, this.#server.next(board.tasks.get(id)!));
  }

  /** Returns whether the card is on its way. */
  move(id: number, to: Place): boolean {
    const board = this.#state.board!;
    const [from, task] = [placeOf(board, id), board.tasks.get(id)];
    if (!from || !task || (from.column === to.column && from.lane === to.lane && from.index === to.index)) return false;
    const answer = this.answer(id, to);
    if ('refused' in answer) {
      this.#tell(task, answer.refused);
      return false;
    }
    const { wish } = answer;
    const beside = besideOf(board, id, to);
    this.#set({ board: moved(board, id, to, this.#shown(task, wish)) });
    const { StatusId, ...rest } = wish;
    this.#send(task, wish, async version => {
      if (Object.keys(rest).length) {
        await this.#server.update(id, version, wish);
        this.#written.add(id);
        if (Object.keys(beside).length) await this.#server.move({ TaskId: id, ...beside });
      } else {
        await this.#server.move({ TaskId: id, ...(StatusId ? { StatusId, Version: version } : {}), ...beside });
        if (StatusId) this.#written.add(id);
      }
    }, () => { const now = this.#state.board!; this.#set({ board: moved(now, id, { ...from, index: Math.min(from.index, cellOf(now, from.column, from.lane).ids.length) }, task) }); });
    return true;
  }

  /** Writes fields of a card that do not move it. */
  edit(id: number, entity: Partial<Task>): void {
    const board = this.#state.board!;
    const task = board.tasks.get(id)!;
    const show = (one: Task) => { const now = this.#state.board!; this.#set({ board: { ...now, tasks: new Map(now.tasks).set(id, one) } }); };
    show({ ...task, ...entity });
    this.#send(task, entity, async version => { await this.#server.update(id, version, entity); this.#written.add(id); }, () => show(task));
  }

  #shown(task: Task, { StatusId, AssigneeId, Priority }: Wish): Partial<Task> {
    const status = StatusId ? this.#server.next(task).find(one => one.StatusId === StatusId) : undefined;
    const { columns, lanes } = this.#state.board!;
    const person = AssigneeId ? (this.#division.by === 'assignee' ? columns.map(one => one.group) : lanes ?? []).find(one => one.Key === String(AssigneeId)) : undefined;
    return {
      ...(status ? { StatusId: status.StatusId, StatusArabicName: status.ArabicName, StatusEnglishName: status.EnglishName ?? '', StatusTone: status.Tone, State: status.Category } : {}),
      ...(Priority ? { Priority } : {}),
      ...(AssigneeId === undefined ? {} : { AssigneeId: AssigneeId ?? 0, AssigneeName: person?.Name ?? '' }),
    };
  }

  /** One after the other. Two moves at once could reach the server in the wrong order. */
  #send(task: Task, wish: object, work: (version: number) => Promise<void>, back: () => void) {
    this.#waiting += 1;
    /* An answer that is on its way does not know of this change. */
    this.#serial += 1;
    this.#queue = this.#queue.then(async () => {
      try {
        const version = this.#written.has(task.TaskId) ? (await this.#server.task(task.TaskId)).Version : task.Version;
        try {
          await work(version);
        } catch (error) {
          if (!this.#server.isConflict(error)) throw error;
          /* Somebody changed the task. As long as it was something else, both changes stand. */
          const now = await this.#server.task(task.TaskId);
          if ((Object.keys(wish) as (keyof Task)[]).some(field => (now[field] ?? null) !== (task[field] || null))) throw error;
          await work(now.Version);
        }
      } catch (error) {
        back();
        this.#tell(task, error as Error);
      }
      this.#waiting -= 1;
      if (!this.#waiting) void this.reload();
    });
  }
}
