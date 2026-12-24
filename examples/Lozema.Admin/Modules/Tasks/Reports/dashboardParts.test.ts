import { expect, test } from 'vitest';
import { TASK_PARTS, taskQuestion, type TaskPartKey } from './dashboardParts.ts';

test('the trend covers the chosen days up to today, where the reader is', () => {
  /* In Riyadh the next day has begun. */
  const { request } = taskQuestion('tasksTrend', 7, 'Asia/Riyadh', '2026-03-10T22:00:00Z');
  expect(request).toMatchObject({ Filter: { Report: { From: '2026-03-05', To: '2026-03-11' } } });
});

test('every part of tasks asks for something, and only its own tasks need the person', () => {
  const asked = (Object.keys(TASK_PARTS) as TaskPartKey[]).map(of => [of, taskQuestion(of, 30, 'Africa/Cairo')] as const);
  expect(asked.every(([, question]) => /^(Tasks|Approvals)\//.test(question.service))).toBe(true);
  expect(asked.filter(([, question]) => JSON.stringify(question.request).includes('assigned')).map(([of]) => of)).toEqual(['tasksToday']);
});
