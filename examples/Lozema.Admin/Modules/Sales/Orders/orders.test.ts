import { expect, test } from 'vitest';
import { readQuery } from '@lozema/react/grid-tools';
import { cancellable, draftOf, draftSums, isShort, orderFields, NO_FILTERS, readFilters, reservedIn, returnable, shipsFrom, stepBefore, sums, toRequest, withChosen, writeFilters, type Choice, type Filters, type OrderState } from './orders.ts';
import { askedFor, inWordsOf, withoutLanguage } from '../../Shared/words.ts';

/** Ten chairs, three of them shipped and one cancelled, and two tables. Four chairs wait in the first warehouse, and two chairs and the tables in the second. */
const state = (status: string): OrderState => ({
  Order: { OrderId: 1, CustomerName: '', OrderDate: '', Status: status, Payment: 'card', Version: 1, Total: 0, Lines: [{ OrderLineId: 1, Quantity: 10, Price: 1, Shipped: 3, Cancelled: 1, Returned: 1 }, { OrderLineId: 2, Quantity: 2, Price: 1, Shipped: 0, Cancelled: 0 }] },
  Reservations: [{ OrderLineId: 1, WarehouseId: 1, Quantity: 4 }, { OrderLineId: 1, WarehouseId: 2, Quantity: 2 }, { OrderLineId: 2, WarehouseId: 2, Quantity: 2 }],
  Shipments: [],
  Returns: [],
  Warehouses: [1, 2, 3].map(WarehouseId => ({ WarehouseId, ArabicName: '', IsDefault: WarehouseId === 1, IsActive: true })),
});
const plain = (found: Choice[]) => found.map(({ line, most }) => [line.OrderLineId, most]);

test('what can be shipped, cancelled and returned', () => {
  expect(shipsFrom(state('packing')).map(one => one.WarehouseId)).toEqual([1, 2]);
  expect([1, 2, 3].map(one => plain(reservedIn(state('packing'), one)))).toEqual([[[1, 4]], [[1, 2], [2, 2]], []]);
  expect(plain(cancellable(state('packing')))).toEqual([[1, 6], [2, 2]]);
  expect(['new', 'confirmed', 'shipped', 'done', 'cancelled'].map(status => cancellable(state(status)).length)).toEqual([2, 2, 0, 0, 0]);
  expect(plain(returnable(state('packing')))).toEqual([[1, 2]]);
});

test('an order that lacks a reservation says so, and one whose goods have left cannot go back', () => {
  expect([isShort(state('packing')), isShort({ ...state('packing'), Reservations: [] }), isShort({ ...state('new'), Reservations: [] })]).toEqual([false, true, false]);
  expect(stepBefore(state('packing'))).toBeNull();
  const whole = (status: string) => { const it = state(status); return { ...it, Order: { ...it.Order, Lines: [{ OrderLineId: 1, Quantity: 1, Price: 1 }] } }; };
  expect(['new', 'confirmed', 'packing', 'shipped'].map(status => stepBefore(whole(status)))).toEqual([null, 'new', 'confirmed', null]);
});

test('the lines, the tax and the total agree to the cent', () => {
  const order = { OrderId: 1, CustomerName: '', OrderDate: '', Status: 'new', Payment: 'card', Version: 1, Total: 39.67, Lines: [{ OrderLineId: 1, Quantity: 3, Price: 0.1 }, { OrderLineId: 2, Quantity: 3, Price: 11.4 }] };
  expect(sums(order)).toEqual({ net: 34.5, tax: 5.17, total: 39.67 });
});

test('a draft: the tax is rounded line by line, and what was agreed stays when other products are chosen', () => {
  const [chair, table] = [{ ProductId: 1, ArabicName: 'كرسي', Price: 0.1, TaxRate: 15, Available: 5 }, { ProductId: 2, ArabicName: 'طاولة', Price: 11.4, TaxRate: 0, Available: 1 }];
  const lines = withChosen([{ ...chair, Quantity: 3 }], [{ ...chair, Price: 9 }, table]);
  expect(lines).toEqual([{ ...chair, Quantity: 3 }, { ...table, Quantity: 1 }]);
  /* 0.30 with 15% is 0.045 of tax, which is 0.05. */
  expect(draftSums(lines)).toEqual({ net: 11.7, tax: 0.05, total: 11.75 });
  expect(draftSums([{ ...chair, Quantity: null }])).toEqual({ net: 0, tax: 0, total: 0 });
  expect(withChosen(lines, [table])).toEqual([{ ...table, Quantity: 1 }]);

  const stored = { OrderId: 1, CustomerName: 'سامي', OrderDate: '', Status: 'new', Payment: 'card', Version: 1, Total: 0, Lines: [{ OrderLineId: 1, ProductId: 1, Quantity: 2, Price: 4 }, { OrderLineId: 2, Quantity: 1, Price: 4 }, { OrderLineId: 3, ProductId: 1, Quantity: 4, Cancelled: 1, Price: 4 }, { OrderLineId: 4, ProductId: 2, Quantity: 1, Cancelled: 1, Price: 4 }] };
  expect(draftOf(stored, [chair, table])).toEqual({ CustomerName: 'سامي', CustomerEmail: '', CustomerLanguage: 'ar', Payment: 'card', Lines: [{ ...chair, Price: 4, Quantity: 5 }] });
  /* The form sends both back, so losing them here would empty them in the order. */
  expect(draftOf({ ...stored, CustomerEmail: 'sami@example.com', CustomerLanguage: 'en' }, [])).toMatchObject({ CustomerEmail: 'sami@example.com', CustomerLanguage: 'en' });
});

const page = { Statuses: { new: 'جديد', done: 'مكتمل' }, Payments: { cash: 'نقدًا' } };
const fields = orderFields(field => ({ Total: 'الإجمالي', Status: 'الحالة' })[field] ?? field, page);
const request = ({ q = '', ...part }: Partial<Filters>) => toRequest({ ...NO_FILTERS, ...part, q, asked: askedFor(q, fields) }, 'Asia/Riyadh');

test('filters come back from the address, and what is not known is left out', () => {
  const all = { ...NO_FILTERS, q: 'سامي الإجمالي>100', status: 'new', from: '2026-12-01', to: '2026-12-22', groups: ['Status', 'Payment'] };
  expect(readFilters(writeFilters(all), ['new'])).toEqual(all);
  expect(readFilters('?status=gone&from=x&groups=Status,Version,Status', ['new'])).toEqual({ ...NO_FILTERS, groups: ['Status'] });
  expect(writeFilters(NO_FILTERS)).toBe('');
});

test('words, conditions, the tab and the days are one request', () => {
  const days = [[['OrderDate'], '>=', '2026-11-30T21:00:00.000Z'], 'and', [['OrderDate'], '<', '2026-12-22T21:00:00.000Z']];
  expect(request({ q: 'سامي', status: 'new', from: '2026-12-01', to: '2026-12-22' })).toEqual({ ContainsText: 'سامي', EqualityFilter: { Status: 'new' }, Criteria: days });
  expect(request({ q: 'سامي الإجمالي>100 الحالة:مكتمل', from: '2026-12-01', to: '2026-12-22' })).toEqual({ ContainsText: 'سامي', EqualityFilter: {}, Criteria: [days, 'and', [[['Total'], '>', 100], 'and', [['Status'], 'in', [['done']]]]] });
  expect(request({})).toEqual({ ContainsText: '', EqualityFilter: {} });
});

test('a condition that nobody can read is searched for, and never left out', () => {
  expect(request({ q: 'الإجمالي>كثير سامي' })).toEqual({ ContainsText: 'الإجمالي>كثير سامي', EqualityFilter: {} });
});

test('a view that is saved in one language opens in the other', () => {
  const english = orderFields(field => ({ Total: 'Total amount', Status: 'State' })[field] ?? field, { Statuses: { new: 'New', done: 'Done' }, Payments: { cash: 'Cash' } });
  const typed = 'سامي الإجمالي>100 الحالة:جديد، مكتمل OrderDate>=01/12/2026';
  const stored = inWordsOf(withoutLanguage(fields), typed, fields);
  expect(stored).not.toMatch(/الإجمالي|جديد/);
  const read = inWordsOf(english, stored, english);
  expect(read).toContain('Total amount>100 State:New, Done');
  expect(readQuery(read, english)).toEqual(readQuery(typed, fields));
  /* What nobody can read is kept as it is. */
  expect(inWordsOf(withoutLanguage(fields), 'الاجمالى>كثير', fields)).toBe('الاجمالى>كثير');
});
