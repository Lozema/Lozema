import type { ExploreDimension, ExploreMeasure } from '../chart-explorer/exploration';
import type { ChartPart, ChartQuestion, DescribedData, DescribedField } from './types';

/* What a chart may ask about a list. `ChartQuestion.IsOfferedBy` on the server allows the same. */
export interface ChartWords {
  /** "Number of records" */
  count: string;
  /** "Average of #" */
  average: string;
  /** "#, by day" */
  day: string;
  month: string;
}
const put = (text: string, name: string) => text.replace('#', () => name);
const isDate = ({ kind }: DescribedField) => kind === 'date' || kind === 'moment';

export const chartMeasures = ({ fields }: DescribedData, words: ChartWords): ExploreMeasure[] => [
  { id: 'count', title: words.count, adds: true },
  ...fields.flatMap(({ name, label, measures }) => (measures ?? []).filter(one => one !== 'count').map(one => ({ id: `${one}:${name}`, title: one === 'sum' ? label : put(words.average, label), adds: one === 'sum' }))),
];
export const chartDimensions = ({ fields }: DescribedData, words: ChartWords): ExploreDimension[] => fields.flatMap((field): ExploreDimension[] => {
  const { name, label, kind, filterable } = field;
  if (!filterable) return [];
  if (isDate(field)) return (['month', 'day'] as const).map(step => ({ id: `${name}:${step}`, title: put(words[step], label), type: 'time', field: name }));
  return kind === 'choice' || kind === 'yesNo' ? [{ id: name, title: label, type: 'names' }] : [];
});

/** The name of a column may hold a colon, a step may not. */
const partOf = (id: string): ChartPart => { const [, field, step] = /^(.*):(day|month)$/.exec(id) ?? [null, id, null]; return { field: field!, step: step as ChartPart['step'] }; };
export const chartQuestion = (measure: string, by: string, split: string | null): ChartQuestion => {
  const [, kind, of] = /^(sum|average):(.*)$/.exec(measure) ?? [null, 'count', null];
  return { measure: kind as ChartQuestion['measure'], of: of!, by: partOf(by), split: split === null ? null : partOf(split) };
};
export const measureId = ({ measure, of }: ChartQuestion) => (of === null ? measure : `${measure}:${of}`);
export const partId = ({ field, step }: ChartPart) => (step === null ? field : `${field}:${step}`);

/** Whether this person may ask it. */
export const isOffered = (list: DescribedData, question: ChartQuestion): boolean => {
  const words = { count: '', average: '', day: '', month: '' };
  const parts = chartDimensions(list, words).map(one => one.id);
  const { by, split } = question;
  return chartMeasures(list, words).some(one => one.id === measureId(question)) && parts.includes(partId(by)) && (split === null || (split.field !== by.field && parts.includes(partId(split))));
};
