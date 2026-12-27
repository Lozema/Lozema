import type { Language, Reader } from '@lozema/core';

const words = {
  ar: { found: 'النتائج: #', partial: 'هذا العرض ناقص', partialText: 'بعض شروطه لا تخصك أو لم تعد موجودة، فقد ترى سجلات أكثر.', clear: 'امسح البحث والتصفية' },
  en: { found: 'Results: #', partial: 'This view is not complete', partialText: 'Some of its conditions are not open to you or are no longer there, so you may see more records.', clear: 'Clear search and filters' },
} satisfies Record<Language, Record<string, string>>;
export const wordsOf = (reader: Reader) => words[reader.language];
