import { expect, test } from 'vitest';
import { accountChanges, isChanged, NEW_PERSON, NO_FILTERS, readFilters, sameRights, toRequest, writeFilters } from './people.ts';

const sara = { ...NEW_PERSON, Username: 'sara', DisplayName: 'سارة', Roles: [1, 2], Rights: { 'Orders:View': true } };

test('only what differs is sent, and an empty password is no new one', () => {
  expect(accountChanges(sara, { ...sara, DisplayName: ' سارة ' }, false)).toBeNull();
  expect(accountChanges(sara, { ...sara, Email: 'sara@example.com', IsActive: false }, false)).toEqual({ Email: 'sara@example.com', IsActive: 0 });
  expect(accountChanges(NEW_PERSON, { ...sara, Password: 'x' }, true)).toEqual({ Username: 'sara', DisplayName: 'سارة', Email: '', Password: 'x' });
});

test('the order of roles is no change, a refused right is one', () => {
  expect(isChanged(sara, { ...sara, Roles: [2, 1] })).toBe(false);
  expect(isChanged(sara, { ...sara, Roles: [2] })).toBe(true);
  expect(sameRights({ a: true }, { a: false })).toBe(false);
  expect(isChanged(sara, { ...sara, Rights: { 'Orders:View': false } })).toBe(true);
});

test('filters come back from the address, and unknown values are none', () => {
  const all = { q: 'sara', role: '3', status: 'off' };
  expect(readFilters(writeFilters(all))).toEqual(all);
  expect(readFilters('?role=x&status=y')).toEqual(NO_FILTERS);
  expect(toRequest(all)).toEqual({ ContainsText: 'sara', EqualityFilter: { IsActive: 0 }, RoleId: 3 });
});
