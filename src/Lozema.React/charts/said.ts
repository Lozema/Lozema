import { formatDate, formatNumber } from '@lozema/core';
import { useReader } from '../index';
import type { ChartProps } from './Chart';
import { figureWords } from './figureWords';

export const isDay = (text: string) => /^\d{4}-\d\d-\d\d$/.test(text);

/** A value and a category as they are written for the reader. */
export const useSaid = (format: ChartProps['format']) => {
  const reader = useReader();
  const words = figureWords[reader.language];
  return {
    words,
    said: (value: number | null | undefined, own = format) => (typeof value !== 'number' ? words.missing : own ? own(value) : formatNumber(value, reader)),
    nameOf: (category: string) => (isDay(category) ? formatDate(category, reader) : category),
  };
};
