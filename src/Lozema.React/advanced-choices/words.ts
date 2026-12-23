import type { CountForms, Language } from '@lozema/core';
import { useReader } from '../index';

/* `#` stands for a number or a text. */
const words = {
  ar: {
    choose: 'اختر', find: 'بحث', nothing: 'لا توجد نتائج.', open: 'فتح #', clear: 'مسح الاختيار',
    available: 'المتاح', chosen: 'المختار', add: 'إضافة المحدد', remove: 'إزالة المحدد', addAll: 'إضافة الكل', removeAll: 'إزالة الكل', all: 'تحديد كل الظاهر', empty: 'القائمة فارغة.', added: 'أُضيف: #', removed: 'أُزيل: #',
    match: 'السجلات التي ينطبق عليها', every: 'كل الشروط', any: 'أي شرط', group: 'مجموعة شروط', filter: 'شروط التصفية', condition: 'الشرط #', field: 'الحقل', operator: 'المقارنة', value: 'القيمة', upTo: 'إلى', addCondition: 'إضافة شرط', addGroup: 'إضافة مجموعة', removeCondition: 'حذف الشرط #', removeGroup: 'حذف المجموعة', none: 'لا توجد شروط، فتظهر كل السجلات.', fill: 'أكمل هذا الشرط أو احذفه.', emptyGroup: 'أضف شرطًا إلى هذه المجموعة أو احذفها.', yes: 'نعم', no: 'لا',
  },
  en: {
    choose: 'Choose', find: 'Search', nothing: 'No results.', open: 'Open #', clear: 'Clear the choice',
    available: 'Available', chosen: 'Chosen', add: 'Add the selected', remove: 'Remove the selected', addAll: 'Add all', removeAll: 'Remove all', all: 'Select all shown', empty: 'The list is empty.', added: 'Added: #', removed: 'Removed: #',
    match: 'Records that meet', every: 'all conditions', any: 'any condition', group: 'Group of conditions', filter: 'Conditions of the filter', condition: 'Condition #', field: 'Field', operator: 'Comparison', value: 'Value', upTo: 'to', addCondition: 'Add a condition', addGroup: 'Add a group', removeCondition: 'Delete condition #', removeGroup: 'Delete the group', none: 'No conditions, so all records are shown.', fill: 'Complete this condition or delete it.', emptyGroup: 'Add a condition to this group or delete it.', yes: 'Yes', no: 'No',
  },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];

export const chosenCount: CountForms = {
  ar: { zero: 'لا شيء', one: 'عنصر واحد', two: 'عنصران', few: '# عناصر', many: '# عنصرًا', other: '# عنصر' },
  en: { one: '# item', other: '# items' },
};

/** What a condition can compare. The same operator reads differently for a text, a number and a day. */
export const operatorNames = {
  ar: { contains: 'يحتوي على', without: 'لا يحتوي على', is: 'يساوي', isNot: 'لا يساوي', starts: 'يبدأ بـ', more: 'أكبر من', atLeast: 'أكبر من أو يساوي', less: 'أصغر من', atMost: 'أصغر من أو يساوي', between: 'بين', on: 'في يوم', before: 'قبل', after: 'بعد', oneOf: 'واحد من', noneOf: 'ليس واحدًا من', empty: 'فارغ', filled: 'غير فارغ' },
  en: { contains: 'contains', without: 'does not contain', is: 'is', isNot: 'is not', starts: 'starts with', more: 'is more than', atLeast: 'is at least', less: 'is less than', atMost: 'is at most', between: 'is between', on: 'is on', before: 'is before', after: 'is after', oneOf: 'is one of', noneOf: 'is none of', empty: 'is empty', filled: 'is not empty' },
} satisfies Record<Language, Record<string, string>>;
export type Operator = keyof typeof operatorNames.en;
