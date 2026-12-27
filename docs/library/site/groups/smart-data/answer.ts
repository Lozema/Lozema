/* What a server would do with the questions of a smart list, for the examples: it searches, filters, sorts and cuts out one page. */
import { compareTexts, matches, type Language } from '@lozema/core';
import type { ChartPart, SmartChartRow, SmartQuestion } from '@lozema/react/smart-chart';
import type { SmartAnswer, SmartRequest } from '@lozema/react/smart-data';
import type { Product } from './server';

type T = (ar: string, en: string) => string;
const KINDS = [['كرسي', 'Chair'], ['مكتب', 'Desk'], ['مصباح', 'Lamp'], ['رف', 'Shelf'], ['خزانة', 'Cabinet'], ['سجادة', 'Rug']] as const;
const LOOKS = [['خشبي', 'Oak'], ['أبيض', 'White'], ['أسود', 'Black'], ['صغير', 'Small'], ['كبير', 'Large'], ['قابل للطي', 'Folding'], ['معدني', 'Steel']] as const;
export const productRows = (t: T): Product[] => KINDS.flatMap((kind, k) => LOOKS.map((look, l) => {
  const id = k * LOOKS.length + l + 1;
  return { Id: id, Name: t(`${kind[0]} ${look[0]}`, `${look[1]} ${kind[1].toLowerCase()}`), Group: k === 2 || k === 5 ? 'home' : 'office', State: id % 9 === 0 ? 3 : id % 4 === 0 ? 2 : 1, Price: 80 + (id * 137) % 900 + 0.5, Stock: (id * 53) % 140, Since: `2026-${String(1 + (id * 5) % 12).padStart(2, '0')}-${String(1 + (id * 7) % 28).padStart(2, '0')}`, Online: id % 3 !== 0 };
}));

type Criteria = readonly unknown[];
/** Only the criteria that `toCriteria` makes. The database does this in an application. */
const holds = (row: object, criteria: Criteria): boolean => {
  const [one, sign, other] = criteria;
  const valueOf = (part: unknown) => (row as Record<string, unknown>)[(part as [string])[0]];
  if (one === 'is null' || one === 'is not null') {
    const isMissing = (valueOf(sign) ?? null) === null;
    return one === 'is null' ? isMissing : !isMissing;
  }
  if (sign === 'and') return holds(row, one as Criteria) && holds(row, other as Criteria);
  if (sign === 'or') return holds(row, one as Criteria) || holds(row, other as Criteria);
  const value = valueOf(one);
  if (sign === 'in' || sign === 'not in') return (other as unknown[][])[0]!.includes(value) === (sign === 'in');
  if (sign === 'like' || sign === 'not like') {
    const [text, wanted] = [String(value).toLowerCase(), String(other).toLowerCase()];
    const part = wanted.replaceAll('%', '');
    return (wanted.startsWith('%') ? (wanted.endsWith('%') ? text.includes(part) : text.endsWith(part)) : text.startsWith(part)) === (sign === 'like');
  }
  const [a, b] = [value as number, other as number];
  return sign === '=' ? a === b : sign === '!=' ? a !== b : sign === '>' ? a > b : sign === '>=' ? a >= b : sign === '<' ? a < b : a <= b;
};

const isFound = (row: Product, { search, criteria }: Pick<SmartRequest, 'search' | 'criteria'>) => matches(search, row.Name) && (!criteria || holds(row, criteria));

export const answer = (rows: readonly Product[], request: SmartRequest, language: Language): SmartAnswer<Product> => {
  const { sort, skip, take } = request;
  const texts = compareTexts(language);
  const found = rows.filter(row => isFound(row, request)).toSorted((a, b) => {
    for (const one of sort) {
      const name = one.replace(/ desc$/, '') as keyof Product;
      const order = typeof a[name] === 'string' ? texts(a[name], String(b[name])) : Number(a[name]) - Number(b[name]);
      if (order) return one.endsWith(' desc') ? -order : order;
    }
    return a.Id - b.Id;
  });
  return { rows: found.slice(skip, skip + take), total: found.length };
};

/** One value for each part. A server checks the question with `ChartQuestion.IsOfferedBy` first. */
export const chartOf = (rows: readonly Product[], question: SmartQuestion): SmartChartRow[] => {
  const { measure, of, by, split } = question;
  const partOf = (row: Product, part: ChartPart) => { const value = row[part.field as keyof Product]; return part.step === 'month' ? String(value).slice(0, 7) : value; };
  const groups = new Map<string, Product[]>();
  for (const row of rows.filter(one => isFound(one, question))) {
    const key = JSON.stringify([partOf(row, by), split && partOf(row, split)]);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups].map(([key, own]) => {
    const [one, other] = JSON.parse(key) as [string, string | null];
    const total = own.reduce((sum, row) => sum + Number(row[of as keyof Product]), 0);
    return { by: one, split: other, value: measure === 'count' ? own.length : measure === 'sum' ? total : total / own.length };
  });
};
