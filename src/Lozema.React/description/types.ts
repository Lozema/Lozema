/* Made from the records in src/Lozema.AspNetCore/descriptions by DataDescriptionTests. Do not change it by hand. */
export interface DescribedData {
  version: number;
  key: string;
  fields: DescribedField[];
}
export interface DescribedField {
  name: string;
  label: string;
  kind: 'text' | 'longText' | 'number' | 'yesNo' | 'date' | 'moment' | 'choice' | 'other';
  hint?: string | null;
  section?: string | null;
  required?: boolean;
  readOnly?: boolean;
  longest?: number | null;
  least?: number | null;
  most?: number | null;
  decimals?: number | null;
  currency?: string | null;
  measures?: ('count' | 'sum' | 'average')[] | null;
  choices?: DescribedChoice[] | null;
  sortable?: boolean;
  sortOrder?: number | null;
  filterable?: boolean;
  filterFirst?: boolean;
  width?: number | null;
  format?: string | null;
  editor?: string | null;
  editorOptions?: Record<string, unknown> | null;
}
export interface DescribedChoice {
  value: number;
  text: string;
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
