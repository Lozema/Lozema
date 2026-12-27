/* What a person asks of a list, without a component: FilterBuilder, FilterSet and RecordPicker share it.
   Each part is a file of its own, so that a page that only sends a filter does not load the words for it. */
export { operatorNames, type Operator } from './words';
export { firstValue, isConditionComplete, isGroup, needsValue, operatorsOf, readConditions, type FilterCondition, type FilterField, type FilterGroup, type FilterValue } from './read';
export { isFilterComplete, toCriteria, type Criteria } from './criteria';
export { describeCondition } from './describe';
