/** @jsxImportSource react */
import type { ReactNode } from 'react';
import { Badge } from '../index';
import type { SmartChoice } from './shown';

/** The text of a value, in a badge when C# gave the value a tone. */
export const toned = (text: string, value: unknown, choices: readonly SmartChoice[] | null | undefined): ReactNode => {
  const tone = text ? choices?.find(one => String(one.value) === String(value))?.tone : undefined;
  return tone ? <Badge tone={tone}>{text}</Badge> : text;
};
