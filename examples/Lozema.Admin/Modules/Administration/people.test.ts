import { expect, test } from 'vitest';
import { NO_FILTERS, personFields, readFilters, sameRights, toRequest, writeFilters } from './people.ts';
import { accountChanges, isChanged, NEW_PERSON } from './personForm.ts';
import { described } from '../Shared/described.ts';
import { readTyped, toStored } from '../Shared/words.ts';

const sara = { ...NEW_PERSON, Account: { Username: 'sara', DisplayName: 'سارة', Email: null }, Roles: [1, 2], Rights: { 'Orders:View': true } };

test('only what differs is sent, and an empty password is no new one', () => {
  expect(accountChanges(sara, { ...sara, Account: { ...sara.Account, DisplayName: ' سارة ' } }, false)).toBeNull();
  expect(accountChanges(sara, { ...sara, Account: { ...sara.Account, Email: ' sara@example.com' }, IsActive: false }, false)).toEqual({ Email: 'sara@example.com', IsActive: 0 });
  expect(accountChanges(NEW_PERSON, { ...sara, Password: 'x' }, true)).toEqual({ Username: 'sara', DisplayName: 'سارة', Email: null, Password: 'x' });
});

test('the order of roles is no change, a refused right is one', () => {
  expect(isChanged(sara, { ...sara, Roles: [2, 1] })).toBe(false);
  expect(isChanged(sara, { ...sara, Roles: [2] })).toBe(true);
  expect(sameRights({ a: true }, { a: false })).toBe(false);
  expect(isChanged(sara, { ...sara, Rights: { 'Orders:View': false } })).toBe(true);
});

test('filters come back from the address, and unknown values are none', () => {
  const all = { ...NO_FILTERS, q: 'sara', role: '3', status: 'off' };
  expect(readFilters(writeFilters(all))).toEqual(all);
  expect(readFilters('?role=x&status=y')).toEqual(NO_FILTERS);
  expect(toRequest({ ...all, asked: { text: 'sara', filters: [] } })).toEqual({ ContainsText: 'sara', EqualityFilter: { IsActive: 0 }, RoleId: 3 });
});

test('a typed condition reaches the server with its keys, and a view keeps it in no language', () => {
  const fields = personFields(described({ IsActive: 'number', HasSecondFactor: { kind: 'yesNo', label: 'الدخول بخطوتين' } }), key => ({ Status: 'الحالة', Active: 'نشط', Off: 'موقوف', On: 'مفعّل', NotOn: 'غير مفعّل' })[key]!);
  const { q, asked } = readTyped('سارة الحالة:نشط الدخول بخطوتين:غير مفعّل', fields);
  expect(toRequest({ ...NO_FILTERS, q, asked })).toEqual({ ContainsText: 'سارة', EqualityFilter: {}, RoleId: null, Criteria: [[['IsActive'], 'in', [[1]]], 'and', [['HasSecondFactor'], 'in', [[false]]]] });
  const stored = toStored(`?${new URLSearchParams({ q, status: 'active' })}`, fields);
  expect(new URLSearchParams(stored).get('q')).toBe('IsActive:1 HasSecondFactor:false سارة');
  expect(new URLSearchParams(stored).get('status')).toBe('active');
  expect(readTyped('IsActive:1 HasSecondFactor:false سارة', fields).asked).toEqual(asked);
});
