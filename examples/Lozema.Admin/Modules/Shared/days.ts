import { toCriteria, type ListCriteria } from '@lozema/bridge/lists';

/** The days of the reader as a filter on a moment. Both days are included, and either can be open. */
export const daysAsCriteria = (field: string, from: string | null, to: string | null, zone: string): ListCriteria | undefined =>
  toCriteria([...(from ? [{ field, is: 'from' as const, values: [from] }] : []), ...(to ? [{ field, is: 'to' as const, values: [to] }] : [])], { [field]: 'moment' }, zone);
