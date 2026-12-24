import { expect, test } from 'vitest';
import { entityOf, faultsOf, flowOf, inPlaceOf, withoutStatus, withStatus, type StoredWorkflow } from './flow.ts';

const status = (StatusId: number, ArabicName: string, Category: 'todo' | 'active' | 'done', IsDefault = false) => ({ StatusId, ArabicName, Category, Tone: 'neutral' as const, IsDefault, NeedsApproval: false });
const stored: StoredWorkflow = {
  WorkflowId: 1, ArabicName: 'أساسي', IsDefault: true, OnlyListed: true, Version: 4, Reopen: 'managers',
  Statuses: [status(1, 'جديدة', 'todo', true), status(2, 'جارية', 'active'), status(3, 'منتهية', 'done')],
  Steps: [{ FromStatusId: 1, ToStatusId: 2, Needs: ['AssigneeId'] }, { FromStatusId: 2, ToStatusId: 3, Needs: [] }],
};

test('a workflow comes back as it was, and a copy has no numbers of the first', () => {
  const same = entityOf(flowOf(stored));
  expect(same.Statuses.map(one => one.StatusId)).toEqual([1, 2, 3]);
  expect(same.Steps).toEqual([{ From: '1', To: '2', Needs: ['AssigneeId'] }, { From: '2', To: '3', Needs: [] }]);
  const copy = flowOf(stored, true);
  expect([copy.ArabicName, copy.Statuses.some(one => 'StatusId' in one)]).toEqual(['', false]);
  /* When every step is allowed, only those that ask for something are sent. */
  expect(entityOf({ ...flowOf(stored), OnlyListed: false }).Steps).toEqual([{ From: '1', To: '2', Needs: ['AssigneeId'] }]);
});

test('a status that goes takes its steps along, and a new one stands before the finished', () => {
  const flow = withoutStatus(flowOf(stored), '2');
  expect(entityOf(flow).Steps).toEqual([]);
  expect(withStatus(flowOf(stored), 'new').Statuses.map(one => one.Key)).toEqual(['1', '2', 'new', '3']);
  expect([inPlaceOf({ Category: 'active' }, flow.Statuses).Key, inPlaceOf({ Category: 'done' }, flow.Statuses).Key]).toEqual(['1', '3']);
});

test('everything that is missing is named at once', () => {
  const flow = flowOf(stored);
  expect(faultsOf(flow)).toEqual([]);
  expect(faultsOf({ ...withStatus(flow, 'new'), ArabicName: ' ' })).toEqual([{ what: 'name' }, { what: 'statusName', key: 'new' }]);
  expect(faultsOf(withoutStatus(withoutStatus(flow, '3'), '1'))).toEqual([{ what: 'done' }, { what: 'open' }]);
  expect(faultsOf({ ...flow, Statuses: flow.Statuses.map(one => ({ ...one, ArabicName: 'س' })), Rules: [...flow.Rules, { From: '1', To: '2', Needs: ['Tags'] }, { From: '1', To: '', Needs: [] }] }))
    .toEqual([{ what: 'sameName', key: '2', name: 'س' }, { what: 'sameName', key: '3', name: 'س' }, { what: 'ruleTwice', at: 1 }, { what: 'rule', at: 2 }]);
});
