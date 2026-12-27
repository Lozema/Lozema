import { expect, test } from 'vitest';
import { movementFields, NO_FILTERS, readFilters, toRequest, writeFilters } from './movements.ts';
import { described } from '../Shared/described.ts';
import { readTyped } from '../Shared/words.ts';

const kinds = { reserve: 'حجز لطلب' };
const warehouses = { 1: 'الرئيسي' };
const fields = movementFields({ List: described({ Time: 'moment', WarehouseId: { kind: 'choice', relation: { to: 'Inventory.Warehouse' } }, OnHandChange: 'number' }), Warehouses: warehouses });

test('filters come back from the address, and what is not known is left out', () => {
  const all = { ...NO_FILTERS, q: 'FU-1007', kind: 'reserve', warehouse: '1', from: '2026-12-01', to: '2026-12-22' };
  expect(readFilters(writeFilters(all), kinds, warehouses)).toEqual(all);
  expect(readFilters('?kind=toString&warehouse=9&from=x', kinds, warehouses)).toEqual(NO_FILTERS);
});

test('words, conditions, the lists and the days are one request', () => {
  const { asked } = readTyped('كرسي OnHandChange<0 WarehouseId:الرئيسي', fields);
  expect(toRequest({ ...NO_FILTERS, asked, kind: 'reserve', warehouse: '1', from: '2026-12-01' }, 'Asia/Riyadh')).toEqual({
    ContainsText: 'كرسي',
    EqualityFilter: { Kind: 'reserve', WarehouseId: 1 },
    Criteria: [[['Time'], '>=', '2026-11-30T21:00:00.000Z'], 'and', [[['OnHandChange'], '<', 0], 'and', [['WarehouseId'], 'in', [[1]]]]],
  });
});
