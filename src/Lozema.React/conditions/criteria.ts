import { isConditionComplete, isGroup, type FilterCondition, type FilterField, type FilterGroup } from './read';

export type Criteria = readonly unknown[];

/** Whether the filter can be sent. An empty filter can; an empty group inside it cannot. */
export const isFilterComplete = ({ rules }: FilterGroup): boolean => rules.every(rule => (isGroup(rule) ? rule.rules.length > 0 && isFilterComplete(rule) : isConditionComplete(rule)));

const nextDay = (day: string) => new Date(Date.parse(`${day}T00:00Z`) + 86_400_000).toISOString().slice(0, 10);
/* The signs that mean something in a search pattern are searched as themselves. */
const pattern = (text: string) => text.replace(/[!%_[]/g, '!$&');
const like = (field: Criteria, operator: 'like' | 'not like', before: '' | '%', text: string, after: '' | '%' = '%'): Criteria => {
  const safe = pattern(text);
  return [field, operator, `${before}${safe}${after}`, ...(safe === text ? [] : ['!'])];
};

const conditionOf = ({ field: name, operator, value }: FilterCondition, type: FilterField['type']): Criteria => {
  const field = [name];
  const missing: Criteria = ['is null', field];
  const text = typeof value === 'string' ? value.trim() : '';
  const [from, to] = Array.isArray(value) ? (value as (string | number)[]) : [];
  /* A record without a value does not have the unwanted one either. The database would leave it out. */
  const orMissing = (criteria: Criteria): Criteria => [criteria, 'or', missing];
  switch (operator) {
    case 'contains': return like(field, 'like', '%', text);
    case 'without': return orMissing(like(field, 'not like', '%', text));
    case 'starts': return like(field, 'like', '', text);
    case 'ends': return like(field, 'like', '%', text, '');
    case 'is': return [field, '=', type === 'text' ? text : value];
    case 'isNot': return orMissing([field, '!=', type === 'text' ? text : value]);
    case 'more': return [field, '>', value];
    case 'atLeast': return [field, '>=', value];
    case 'less': return [field, '<', value];
    case 'atMost': return [field, '<=', value];
    /* A column may hold a time as well, so a day is everything from its start to the start of the next one. */
    case 'on': return [[field, '>=', text], 'and', [field, '<', nextDay(text)]];
    case 'before': return [field, '<', text];
    case 'after': return [field, '>=', nextDay(text)];
    case 'between': return [[field, '>=', from], 'and', type === 'date' ? [field, '<', nextDay(String(to))] : [field, '<=', to]];
    case 'oneOf': return [field, 'in', [value]];
    case 'noneOf': return orMissing([field, 'not in', [value]]);
    case 'empty': return type === 'text' ? [missing, 'or', [field, '=', '']] : missing;
    case 'filled': return type === 'text' ? [['is not null', field], 'and', [field, '!=', '']] : ['is not null', field];
  }
};

/**
 * The filter as criteria of the admin framework, for `request.Criteria`; `null` when there are no conditions.
 * The server checks the names of the fields and the rights, as for every request. It fails for an incomplete filter, because leaving a condition out would show other records than the person asked for.
 */
export const toCriteria = (filter: FilterGroup, fields: readonly FilterField[]): Criteria | null => {
  if (!isFilterComplete(filter)) throw new Error('The filter has a condition without a value.');
  const join = ({ match, rules }: FilterGroup): Criteria | null =>
    rules.map(rule => {
      if (isGroup(rule)) return join(rule);
      const field = fields.find(({ name }) => name === rule.field);
      if (!field) throw new Error(`The filter names the field "${rule.field}", which is not in the list.`);
      return conditionOf(rule, field.type);
    }).reduce((all, next) => (all && next ? [all, match === 'all' ? 'and' : 'or', next] : (all ?? next)), null);
  return join(filter);
};
