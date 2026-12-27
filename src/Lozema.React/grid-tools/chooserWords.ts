import type { Language } from '@lozema/core';
import { useReader } from '../index';

/* The choice of columns stands on many pages, and an export on few. `#` stands for a part that changes. */
const words = {
  ar: {
    columns: 'الأعمدة', columnsHint: 'مفتاحا السهم لأعلى ولأسفل ينقلان العمود، ومفتاح المسافة يظهره أو يخفيه.', earlier: 'تقديم #', later: 'تأخير #', pin: 'تثبيت # في البداية', pinEnd: 'تثبيت # في النهاية', wider: 'توسيع #', narrower: 'تضييق #', usual: 'الأعمدة الأصلية', moved: '#: المكان # من #', isUsual: 'عادت الأعمدة الأصلية', pixels: 'عرض #: # بكسل',
  },
  en: {
    columns: 'Columns', columnsHint: 'Arrow up and down move a column, and Space shows or hides it.', earlier: 'Move # earlier', later: 'Move # later', pin: 'Pin # to the start', pinEnd: 'Pin # to the end', wider: 'Make # wider', narrower: 'Make # narrower', usual: 'Usual columns', moved: '#: place # of #', isUsual: 'The usual columns are back', pixels: 'Width of #: # pixels',
  },
} satisfies Record<Language, Record<string, string>>;
export const useChooserWords = () => words[useReader().language];
