import { expect, test } from 'vitest';
import { figure, pictureOf, readAsked, requestOf, writeAsked, type About, type Found } from './reports.ts';

const about: About = { Key: 'ontime', Name: 'On time', Formula: '', By: [{ Key: 'time', Name: 'Time' }, { Key: 'team', Name: 'Team' }], OverPeriod: true, NeedsProject: false };

test('an address says the whole report, and what is wrong in it is left out', () => {
  const address = '?report=ontime&by=team&from=2026-12-01&to=2026-12-24&project=7&measure=late&row=3';
  expect(writeAsked(readAsked(address))).toBe(address);
  expect(writeAsked(readAsked('?task=5&report=ontime'), '?task=5')).toBe('?task=5&report=ontime');
  expect(readAsked('?from=yesterday&project=x')).toMatchObject({ report: 'completion', from: null, project: null });
});

test('the request has the filters, and a way to divide that the report does not know gives way to the usual one', () => {
  expect(requestOf(readAsked('?report=ontime&by=status&from=2026-12-01&to=2026-12-24&project=7&person=4&priority=high'), about)).toEqual({
    EqualityFilter: { ProjectId: 7, Priority: 'high' }, Filter: { Report: { Key: 'ontime', By: 'time', From: '2026-12-01', To: '2026-12-24' }, PersonId: 4 },
  });
  /* One day alone is no period. */
  expect(requestOf(readAsked('?from=2026-12-01'), about).Filter.Report).toEqual({ Key: 'ontime', By: 'time' });
});

test('a missing number is not zero, and minutes are read as hours', () => {
  const text = (key: string, ...values: string[]) => `${values.join()} ${key}`;
  expect([figure(null, 'percent', { language: 'en' }, text), figure(66.666, 'percent', { language: 'en' }, text), figure(0, 'count', { language: 'en' }, text), figure(90, 'minutes', { language: 'en' }, text)]).toEqual(['—', '66.7%', '0', '1.5 Hours']);
});

test('a picture holds only numbers of one unit, and none is drawn for one row or for nothing', () => {
  const row = (...Values: (number | null)[]) => ({ Key: String(Values[0]), Name: 'x', Values });
  const found = (...Rows: Found['Rows']): Found => ({ Columns: [{ Key: 'a', Name: 'A', Unit: 'count' }, { Key: 'b', Name: 'B', Unit: 'percent' }, { Key: 'c', Name: 'C', Unit: 'count' }], Rows, Total: [], LeftOut: 0 });
  expect(pictureOf(found(row(1, 2, 3), row(2, 3, 4)), 'team')).toEqual({ isTime: false, at: [0, 2] });
  expect([pictureOf(found(row(1, 2, 3)), 'team'), pictureOf(found(row(0, null, 0), row(0, null, 0)), 'time')]).toEqual([null, null]);
});
