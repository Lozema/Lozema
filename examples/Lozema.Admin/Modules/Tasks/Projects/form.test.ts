import { expect, test } from 'vitest';
import { changesOf, formOf, mergeOver, stepped } from './form.ts';
import type { Project } from './projects.ts';

const project = {
  ProjectId: 1, Code: 'SHOP', Name: 'متجر', WorkflowId: 1, OwnerId: 1, OwnerName: 'هدى', Visibility: 'private', Status: 'active', Priority: 'none', ProgressBy: 'tasks', Progress: 0, Color: 1, Icon: 'list', Version: 3,
  TargetDate: '2027-02-01T00:00:00.000', Members: [{ UserId: 2, Role: 'member', Name: 'سالم' }], Milestones: [{ Id: 5, Name: 'الإطلاق', DueDate: '2027-01-20T00:00:00.000' }],
} as Project;

test('a form that nobody touched changes nothing', () => {
  expect(changesOf(formOf(project), formOf(project))).toEqual({});
  expect(formOf(project)).toMatchObject({ TargetDate: '2027-02-01', FolderId: null, Members: [{ UserId: 2, Role: 'member' }], Milestones: [{ Id: 5, Name: 'الإطلاق', DueDate: '2027-01-20', CompletedDate: null }] });
});

test('only what differs is sent', () => {
  const before = formOf(project);
  expect(changesOf(before, { ...before, Name: 'متجر جديد', TargetDate: null })).toEqual({ Name: 'متجر جديد', TargetDate: null });
});

test('the changes of two people come together, and a field that both changed is named', () => {
  const before = formOf(project);
  const { form, both } = mergeOver(before, { ...before, Name: 'اسمي', Color: 2 }, { ...before, Name: 'اسمهم', Status: 'paused' });
  expect(form).toMatchObject({ Name: 'اسمي', Color: 2, Status: 'paused' });
  expect(both).toEqual(['Name']);
  expect(mergeOver(before, { ...before, Color: 2 }, { ...before, Color: 2 }).both).toEqual([]);
});

test('an entry goes one place up or down', () => {
  expect(stepped(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
  expect(stepped(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
});
