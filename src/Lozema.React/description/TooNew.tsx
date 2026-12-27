/** @jsxImportSource react */
import type { Reader } from '@lozema/core';
import { Callout, useReader } from '../index';
import type { DescribedData } from './types';

/** The newest description that these components can draw. */
const KNOWN = 1;
const words = {
  ar: ['هذه الصفحة أقدم من الخادم', 'أعد تحميل الصفحة لتفتحها كاملة.'],
  en: ['This page is older than the server', 'Load the page again to open all of it.'],
} satisfies Record<Reader['language'], [string, string]>;

export const isTooNew = ({ version }: DescribedData) => version > KNOWN;
export function TooNew() {
  const [title, text] = words[useReader().language];
  return <Callout tone="warning" title={title}>{text}</Callout>;
}
