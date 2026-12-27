import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: {
    has: 'يحتوي على', is: 'يساوي', above: 'أكثر من', from: 'على الأقل', below: 'أقل من', to: 'على الأكثر', between: 'بين', oneOf: 'من القائمة', after: 'بعد', since: 'من تاريخ', before: 'قبل', until: 'حتى تاريخ', on: 'في', and: 'و',
    condition: 'الشرط', value: 'القيمة', first: 'من', last: 'إلى', find: 'بحث في القيم', filterBy: 'تصفية #', filterOn: 'تصفية #، مفعّلة', apply: 'تطبيق', clear: 'مسح', endFirst: 'النهاية قبل البداية.', notValid: 'صحّح القيمة أولًا.',
    query: 'بحث أو شروط', help: 'كيف تكتب الشروط', helpText: 'اكتب كلمات للبحث في كل الأعمدة، أو اسم عمود وبعده قيمة. يمكن الجمع بينها، ومفتاح Enter يبدأ البحث.', helpQuote: 'ما بين علامتي تنصيص يُبحث عنه كما هو.', conditions: 'الشروط', noField: 'لا يوجد عمود باسم «#». للبحث عن النص نفسه ضعه بين علامتي تنصيص.', badValue: '«#» لا يصلح قيمة لعمود #.', missing: 'اكتب قيمة بعد #.', suggestions: '# اقتراحات',
    groupBy: 'تجميع حسب', addGroup: 'إضافة عمود', dropGroup: 'أفلت عمودًا هنا أو اختره', groupFull: 'الحد الأقصى # أعمدة', earlier: 'نقل إلى الأمام', later: 'نقل إلى الخلف', ungroup: 'إزالة من التجميع', grouped: 'التجميع حسب #', ungrouped: 'لا يوجد تجميع',
  },
  en: {
    has: 'contains', is: 'is', above: 'more than', from: 'at least', below: 'less than', to: 'at most', between: 'between', oneOf: 'is one of', after: 'after', since: 'from', before: 'before', until: 'until', on: 'on', and: 'and',
    condition: 'Condition', value: 'Value', first: 'From', last: 'To', find: 'Search the values', filterBy: 'Filter #', filterOn: 'Filter #, on', apply: 'Apply', clear: 'Clear', endFirst: 'The end is before the start.', notValid: 'Correct the value first.',
    query: 'Search or conditions', help: 'How to write conditions', helpText: 'Type words to search in all columns, or the name of a column and then a value. Both can be combined, and Enter starts the search.', helpQuote: 'What stands in quotes is searched for as it is.', conditions: 'Conditions', noField: 'There is no column named "#". To search for the text itself, put it in quotes.', badValue: '"#" is not a value for #.', missing: 'Type a value after #.', suggestions: '# suggestions',
    groupBy: 'Group by', addGroup: 'Add a column', dropGroup: 'Drop a column here or choose it', groupFull: 'At most # columns', earlier: 'Move earlier', later: 'Move later', ungroup: 'Remove from the groups', grouped: 'Grouped by #', ungrouped: 'No groups',
  },
} satisfies Record<Language, Record<string, string>>;
export type Words = (typeof words)[Language];
export const useWords = (): Words => words[useReader().language];
/** Puts texts in the places marked with #. The texts may hold a # themselves. */
export const fill = (text: string, ...parts: string[]) => text.split('#').map((piece, at) => (at ? (parts[at - 1] ?? '') : '') + piece).join('');
