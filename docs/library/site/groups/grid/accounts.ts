/* A tree of 100,000 invented accounts, and the service that gives one branch of it at a time. */
import type { TreeAnswer, TreeRequest } from '@lozema/bridge/list-tree';

export interface Account { id: number; parent: number | null; name: string; hasBelow: boolean; entries: number }
type Words = (ar: string, en: string) => string;
const ALL = 100_000;
const TAKES = 250;
/** Only here is no server that could refuse. */
const CLOSED = 3;

export const playAccounts = (t: Words) => {
  const moved = new Map<number, number>();
  const parentOf = (id: number) => moved.get(id) ?? Math.floor((id - 1) / 10);
  const codeOf = (id: number): string => (id > 10 ? `${codeOf(Math.floor((id - 1) / 10))}-` : '') + String(((id - 1) % 10) + 1);
  const row = (id: number): Account => ({ id, parent: parentOf(id) || null, name: `${t('حساب', 'Account')} ${codeOf(id)}`, hasBelow: id * 10 < ALL || [...moved.values()].includes(id), entries: 3 + ((id * 7919) % 240) });
  const above = (id: number): number[] => { const parent = parentOf(id); return parent ? [parent, ...above(parent)] : []; };
  const wait = () => new Promise(done => setTimeout(done, TAKES));
  return {
    ask: async ({ Branch: branch, Above: below, ContainsText: text }: TreeRequest): Promise<TreeAnswer<Account>> => {
      await wait();
      if (below) return { Entities: [...new Set((below as number[]).flatMap(above))].map(row) };
      if (text) {
        const found = Array.from({ length: ALL }, (_, at) => at + 1).filter(id => codeOf(id).startsWith(text.replace(/[^\d-]/g, '') || '?'));
        return { Entities: found.slice(0, 20).map(row), TotalCount: found.length };
      }
      const top = Number(branch?.Of ?? 0);
      const usual = Array.from({ length: 10 }, (_, at) => top * 10 + 1 + at).filter(id => id <= ALL && !moved.has(id));
      return { Entities: [...usual, ...[...moved].filter(([, parent]) => parent === top).map(([id]) => id)].map(row) };
    },
    move: async (id: number, parent: number | null): Promise<Account | string> => {
      await wait();
      if (parent === CLOSED) return t('هذا الحساب مقفل، فلا يُضاف إليه.', 'This account is closed, so nothing is added to it.');
      moved.set(id, parent ?? 0);
      return row(id);
    },
  };
};
