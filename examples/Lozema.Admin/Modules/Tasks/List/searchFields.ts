import type { GridField } from '@lozema/react/grid-tools';
import type { TaskView } from '../client.ts';

/** The conditions that the search knows, for the suggestions while somebody types. The server reads them again and decides. */
export const searchFields = ({ Search }: Pick<TaskView, 'Search'>): GridField[] => Search.map(({ Name, Takes, IsFree }) => ({
  id: Name.Id, title: Name.Text, other: Name.Other, kind: 'choice', free: IsFree, options: Takes.map(({ Id, Text, Other }) => ({ value: Id, text: Text, other: Other })),
}));
