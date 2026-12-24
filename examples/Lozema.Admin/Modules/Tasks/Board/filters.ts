import { toAddress } from '../../Shared/days.ts';
import { readFilters, type Filters } from '../List/filters.ts';
import type { ColumnsBy, LanesBy } from './boardState.ts';

const LANES = ['assignee', 'priority', 'project'] as const;

/** What the board shows, as it stands in the address. The search and the project have the names that they have in the list, so a link between both keeps them. */
export interface BoardFilters extends Pick<Filters, 'q' | 'project'> { by: ColumnsBy; lanes: LanesBy | null }
export const NO_BOARD_FILTERS: BoardFilters = { q: '', project: null, by: 'status', lanes: null };

export function readBoardFilters(address: string): BoardFilters {
  const given = new URLSearchParams(address);
  const { q, project } = readFilters(address);
  const by = given.get('by') === 'assignee' ? 'assignee' : 'status';
  const lanes = LANES.find(one => one === given.get('lanes')) ?? null;
  return { q, project, by, lanes: lanes === by ? null : lanes };
}
export const writeBoardFilters = ({ q, project, by, lanes }: BoardFilters): string => toAddress({ q, project, by: by === 'status' ? '' : by, lanes });
