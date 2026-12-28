/* Stands for the part of the server that adds up for a chart. A file of its own, because the pages without a chart do not need it. */
import type { SmartChartRow, SmartQuestion } from '@lozema/react/smart-chart';

export const addUp = async (t: (ar: string, en: string) => string, question: SmartQuestion): Promise<SmartChartRow[]> => { const { chartOf, productRows } = await import('../smart-data/answer'); return chartOf(productRows(t), question); };
