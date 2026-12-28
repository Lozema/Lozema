import type { DescribedData } from '@lozema/react/metadata';

type Field = DescribedData['fields'][number];

/** For tests: a list as the server describes it, from the kind of each field or from more of it. */
export const described = (fields: Record<string, Field['kind'] | Partial<Field>>): DescribedData => ({
  version: 1, key: 'Test', fields: Object.entries(fields).map(([name, given]) => ({ name, label: name, kind: 'text' as const, ...(typeof given === 'string' ? { kind: given } : given) })),
});
