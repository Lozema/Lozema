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

const nextDay = (day: string) => new Date(Date.parse(`${day}T00:00Z`) + 86_400_000).toISOString().slice(0, 10);
/** What `ToRequest` in C# asks the database for. */
const holds = (row: object, { field, operator, value }: SmartRequest['filters'][number]): boolean => {
  const own = (row as Record<string, unknown>)[field] as string | number | null | undefined;
  const isMissing = own === null || own === undefined || own === '';
  if (operator === 'empty' || operator === 'filled') return isMissing === (operator === 'empty');
  if (Array.isArray(value)) {
    const [from, to] = value as [string | number, string | number];
    if (operator === 'between') return !isMissing && own >= from && (typeof to === 'string' ? String(own) < nextDay(to) : Number(own) <= to);
    return value.includes(own ?? null) === (operator === 'oneOf');
  }
  if (operator === 'is' || operator === 'isNot') return (own === value) === (operator === 'is');
  const [text, wanted, one, other] = [String(own ?? '').toLowerCase(), String(value).trim().toLowerCase(), own!, value as string];
  switch (operator) {
    case 'contains': return text.includes(wanted);
    case 'without': return !text.includes(wanted);
    case 'starts': return text.startsWith(wanted);
    case 'ends': return text.endsWith(wanted);
    case 'more': return one > other;
    case 'atLeast': return one >= other;
    case 'less': case 'before': return one < other;
    case 'atMost': return one <= other;
    case 'on': return one >= other && one < nextDay(other);
    default: return one >= nextDay(other);
  }
};

const isFound = (row: Product, { search, filters }: Pick<SmartRequest, 'search' | 'filters'>) => matches(search, row.Name) && filters.every(one => holds(row, one));

export const answer = (rows: readonly Product[], request: SmartRequest, language: Language): SmartAnswer<Product> => {
  const { sort, skip, take } = request;
  const texts = compareTexts(language);
  const found = rows.filter(row => isFound(row, request)).toSorted((a, b) => {
    for (const { field, isDown } of sort) {
      const name = field as keyof Product;
      const order = typeof a[name] === 'string' ? texts(a[name], String(b[name])) : Number(a[name]) - Number(b[name]);
      if (order) return isDown ? -order : order;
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
