import { formatDate, formatNumber, type Reader } from '@lozema/core';
import { needsValue, type FilterCondition, type FilterField } from './read';
import { operatorNames, sentences } from './words';

/* A value keeps its own direction inside the sentence. */
const apart = (text: string) => `\u2068${text}\u2069`;

/** A condition in words, such as `Customer contains “Noor”`, for the active filters above a list. It has hidden direction marks: it is for showing, not for storing. */
export const describeCondition = ({ field: name, operator, value }: FilterCondition, fields: readonly FilterField[], reader: Reader): string => {
  const words = sentences[reader.language];
  const field = fields.find(other => other.name === name);
  if (!field) throw new Error(`The condition names the field "${name}", which is not in the list.`);
  const fill = (sentence: string, ...parts: string[]) => {
    const left = parts.values();
    return sentence.replace(/#/g, () => left.next().value ?? '');
  };
  const show = (one: unknown) => apart(
    field.type === 'number' ? formatNumber(Number(one), reader, { maximumFractionDigits: 6 })
      : field.type === 'date' ? formatDate(String(one), reader)
        : field.type === 'choice' ? field.items?.find(item => item.value === one)?.text ?? String(one)
          : fill(words.text, String(one).trim()));
  if (field.type === 'yesNo' && operator === 'is') return fill(value === false ? words.no : words.yes, field.text);
  const compared = operatorNames[reader.language][operator];
  if (!needsValue(operator)) return fill(words.without, field.text, compared);
  if (operator === 'between' && Array.isArray(value)) return fill(words.without, field.text, fill(words.between, show(value[0]), show(value[1])));
  return fill(words.whole, field.text, compared, Array.isArray(value) ? value.map(show).join(words.comma) : show(value));
};
