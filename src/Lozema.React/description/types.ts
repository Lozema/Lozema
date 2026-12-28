/* Made from the records in src/Lozema.AspNetCore/metadata by MetadataTests. Do not change it by hand. */
export interface DescribedData {
  version: number;
  key: string;
  fields: DescribedField[];
  label?: string | null;
  idField?: string | null;
  nameField?: string | null;
  rights?: DescribedRights | null;
  extensions?: Record<string, unknown> | null;
}
export interface DescribedField {
  name: string;
  label: string;
  kind: 'text' | 'longText' | 'number' | 'yesNo' | 'date' | 'moment' | 'choice' | 'other';
  hint?: string | null;
  section?: string | null;
  required?: boolean;
  readOnly?: boolean;
  setOnce?: boolean;
  setLater?: boolean;
  initial?: unknown;
  shortest?: number | null;
  longest?: number | null;
  shape?: 'email' | 'url' | null;
  pattern?: string | null;
  patternHint?: string | null;
  placeholder?: string | null;
  least?: number | null;
  most?: number | null;
  decimals?: number | null;
  identifies?: boolean;
  currency?: string | null;
  measures?: ('count' | 'sum' | 'average')[] | null;
  choices?: DescribedChoice[] | null;
  sortable?: boolean;
  sortOrder?: number | null;
  filterable?: boolean;
  filterFirst?: boolean;
  width?: number | null;
  relation?: DescribedRelation | null;
  control?: string | null;
  extensions?: Record<string, unknown> | null;
}
export interface DescribedChoice {
  value: string | number;
  text: string;
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger' | null;
}
export interface DescribedRelation {
  to: string;
  many?: boolean;
  by?: string | null;
}
export interface DescribedRights {
  create: boolean;
  change: boolean;
  remove: boolean;
}
export interface DescribedNames {
  version: number;
  forms: DescribedName[];
  lists: DescribedName[];
}
export interface DescribedName {
  key: string;
  label?: string | null;
}
export interface ListQuestion {
  search: string;
  filters: ListFilter[];
  sort: ListOrder[];
  skip: number;
  take: number;
}
export interface ListFilter {
  field: string;
  operator: 'contains' | 'without' | 'starts' | 'ends' | 'is' | 'isNot' | 'more' | 'atLeast' | 'less' | 'atMost' | 'on' | 'before' | 'after' | 'between' | 'oneOf' | 'noneOf' | 'empty' | 'filled';
  value: unknown;
}
export interface ListOrder {
  field: string;
  isDown: boolean;
}
export interface ChartQuestion {
  measure: 'count' | 'sum' | 'average';
  of: string | null;
  by: ChartPart;
  split: ChartPart | null;
}
export interface ChartPart {
  field: string;
  step: 'day' | 'month' | null;
}
