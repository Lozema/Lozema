import { expect, test } from 'vitest';
import { cases, list } from '../../../tests/description/questions.json';
import { chartQuestion, isOffered, measureId, partId } from './chart';
import type { ChartQuestion, DescribedData } from './types';

test.each(cases)('$question', ({ question, offered }) => {
  const asked = question as ChartQuestion;
  expect(isOffered(list as DescribedData, asked)).toBe(offered);
  /* What the page keeps gives the same question again. A sum of nothing cannot be written there. */
  if (offered) expect(chartQuestion(measureId(asked), partId(asked.by), asked.split && partId(asked.split))).toEqual(asked);
});
