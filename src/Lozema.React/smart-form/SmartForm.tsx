/** @jsxImportSource react */
import { formatDate, formatDateTime, formatNumber, type Reader } from '@lozema/core';
import { useId, type ReactNode } from 'react';
import type { FormValues } from '../description/checks';
import type { DescribedData, DescribedField } from '../description/types';
import { Callout, Checkbox, Combobox, DatePicker, DateTimePicker, Field, FormSection, NumberInput, Select, TextArea, TextInput, useReader } from '../index';
import { wordsOf } from './words';

/** One of the values that a field may have. */
export interface SmartChoice {
  value: string | number;
  text: string;
}
/** What a control of the page gets in place of the usual one. The name, the hint and the error stand around it already. */
export interface SmartControl {
  field: DescribedField;
  value: unknown;
  /** `isWrong`: what was typed is no value. It is then not saved. */
  onChange: (value: unknown, isWrong?: boolean) => void;
  readOnly: boolean;
  choices: readonly SmartChoice[] | undefined;
}
export interface SmartFormProps {
  /** What the server says about the form, for this person and in this language. */
  description: DescribedData;
  /** The record, by the names of the fields. */
  values: FormValues;
  /** The new value of a field. `isWrong`: what was typed is no value, so do not save it. */
  onChange: (name: string, value: unknown, isWrong: boolean) => void;
  /** By the names of the fields. */
  errors?: Readonly<Record<string, string>> | undefined;
  /** What can be chosen, by the names of the fields. A long list can be searched. Without it the value is only shown. */
  choices?: Readonly<Record<string, readonly SmartChoice[]>> | undefined;
  /** Own controls by the names of the fields, in place of the usual ones. */
  controls?: Readonly<Record<string, (control: SmartControl) => ReactNode>> | undefined;
  /** Nothing can be changed, as while it is saved. */
  readOnly?: boolean | undefined;
  /** A field has the id `id-name`. An error leads to it. */
  id?: string | undefined;
}

/** The newest description that this component can draw. */
const KNOWN = 1;
/** With more choices than this people search. */
const SEARCH_FROM = 12;

const shownAs = ({ kind, decimals }: DescribedField, value: unknown, choices: readonly SmartChoice[] | undefined, reader: Reader): string => {
  if (value === null || value === undefined) return '';
  const chosen = choices?.find(one => String(one.value) === String(value));
  if (chosen) return chosen.text;
  if (typeof value === 'number' && kind === 'number') return formatNumber(value, reader, { minimumFractionDigits: decimals ?? 0, maximumFractionDigits: 20 });
  if (typeof value === 'string' && value && kind === 'date') return formatDate(value, reader);
  if (typeof value === 'string' && value && kind === 'moment') return formatDateTime(value, reader);
  return typeof value === 'object' ? '' : String(value);
};

function Control({ field, value, onChange, readOnly, choices }: SmartControl) {
  const reader = useReader();
  const { kind, required } = field;
  const text = typeof value === 'string' ? value : null;
  if (kind === 'longText') return <TextArea value={text ?? ''} rows={3} readOnly={readOnly} maxLength={readOnly ? undefined : field.longest ?? undefined} onChange={onChange} />;
  if (readOnly || kind === 'other' || (kind === 'choice' && !choices)) return <TextInput readOnly value={shownAs(field, value, choices, reader)} dir={kind === 'number' ? 'ltr' : 'auto'} className={kind === 'number' ? 'lz-num' : undefined} />;
  if (kind === 'number') return <NumberInput value={typeof value === 'number' ? value : null} min={field.least ?? undefined} max={field.most ?? undefined} decimals={field.decimals ?? undefined} onChange={(next, problem) => onChange(next, problem === 'notNumber' || problem === 'tooManyDigits')} />;
  if (kind === 'date') return <DatePicker value={text} clearable={!required} onChange={(next, problem) => onChange(next, problem !== null)} />;
  if (kind === 'moment') return <DateTimePicker value={text} onChange={(next, problem) => onChange(next, problem !== null)} />;
  if (kind === 'choice') {
    const items = choices!.map(one => ({ value: String(one.value), text: one.text }));
    const now = value === null || value === undefined ? null : String(value);
    const choose = (next: string | null) => onChange(choices!.find(one => String(one.value) === next)?.value ?? null);
    return items.length > SEARCH_FROM ? <Combobox items={items} value={now} clearable={!required} onChange={choose} /> : <Select items={items} value={now} placeholder={wordsOf(reader).choose} onChange={choose} />;
  }
  return <TextInput value={text ?? ''} onChange={next => onChange(next)} />;
}

/** A form that the server describes: which fields there are, their names, their limits and who may change them. It draws them with the fields of Lozema, and any of them can be replaced. */
export function SmartForm({ description, values, onChange, errors = {}, choices = {}, controls = {}, readOnly = false, id: given }: SmartFormProps) {
  const words = wordsOf(useReader());
  const own = useId();
  const id = given ?? own;
  if (description.version > KNOWN) return <Callout tone="warning" title={words.tooNew}>{words.reload}</Callout>;

  const draw = (field: DescribedField) => {
    const { name, label, hint, kind, required } = field;
    const control: SmartControl = { field, value: values[name], readOnly: readOnly || field.readOnly === true, choices: choices[name], onChange: (value, isWrong = false) => onChange(name, value, isWrong) };
    const replaced = controls[name];
    const isYesNo = kind === 'yesNo' && !replaced;
    return (
      <Field key={name} id={`${id}-${name}`} label={label} hint={hint} error={errors[name]} required={required && !control.readOnly && !isYesNo} className={kind === 'longText' ? 'lz-wide' : undefined}>
        {replaced ? replaced(control) : isYesNo ? <Checkbox label={undefined} checked={control.value === true} disabled={control.readOnly} onChange={control.onChange} /> : <Control {...control} />}
      </Field>
    );
  };
  /* Fields that follow each other in one section stand together. */
  const sections: { title: string | null | undefined; fields: DescribedField[] }[] = [];
  for (const field of description.fields) {
    const last = sections.at(-1);
    if (last && (last.title ?? null) === (field.section ?? null)) last.fields.push(field);
    else sections.push({ title: field.section, fields: [field] });
  }
  return sections.map(({ title, fields }) => (!title
    ? <div key={fields[0]!.name} className="lz-section-body">{fields.map(draw)}</div>
    : <FormSection key={fields[0]!.name} title={title}>{fields.map(draw)}</FormSection>));
}
