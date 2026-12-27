import { expect, test } from 'vitest';
import { fieldsOf } from './conditions.ts';
import { described } from './described.ts';

test('the columns of a condition come from the server: names, kinds and values, in the order of the page', () => {
  const list = described({
    Code: 'text', Total: { kind: 'number', label: 'Sum' }, Time: 'moment', IsPaid: 'yesNo', Status: { kind: 'choice', choices: [{ value: 'new', text: 'New' }] }, State: { kind: 'choice', choices: [{ value: 1, text: 'On' }] },
    WarehouseId: { kind: 'choice', relation: { to: 'Inventory.Warehouse' } }, Action: 'text', OrderId: { kind: 'choice', relation: { to: 'Sales.Order' } },
  });
  const fields = fieldsOf(list, ['Total', 'Code', 'Time', 'Cost', 'IsPaid', 'Status', 'State', 'WarehouseId', 'Action', 'OrderId'], { IsPaid: { true: 'Yes', false: 'No' }, WarehouseId: { 1: 'Main' }, Action: { Insert: 'Added' } }, { Code: 'No.' });
  /* Nobody sees the cost without the right to it, so the server does not name it. */
  expect(fields.map(({ id, title, kind, stored }) => [id, title, kind, stored])).toEqual([
    ['Total', 'Sum', 'number', 'number'], ['Code', 'No.', 'text', 'text'], ['Time', 'Time', 'date', 'moment'], ['IsPaid', 'IsPaid', 'choice', 'key'], ['Status', 'Status', 'choice', 'choice'],
    ['State', 'State', 'choice', 'key'], ['WarehouseId', 'WarehouseId', 'choice', 'key'], ['Action', 'Action', 'choice', 'choice'], ['OrderId', 'OrderId', 'number', 'number'],
  ]);
  expect(fields.map(({ options }) => options?.map(({ value, text }) => `${value} ${text}`).join())).toEqual([undefined, undefined, undefined, 'true Yes,false No', 'new New', '1 On', '1 Main', 'Insert Added', undefined]);
});
