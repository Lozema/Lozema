import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { read: 'قراءة القيم', table: 'عرض البيانات في جدول', none: 'لا توجد بيانات', from: 'من', to: 'إلى', comes: 'يأتي من', goes: 'يذهب إلى', value: 'القيمة', name: 'الاسم', group: 'المجموعة', share: 'من الإجمالي', ofGroup: 'من المجموعة', open: 'فتح #', all: 'العودة إلى الكل', opened: 'فُتحت مجموعة #', start: 'بداية الفترة', end: 'نهاية الفترة', whole: 'كل الفترة' },
  en: { read: 'Read the values', table: 'Show data as a table', none: 'No data', from: 'From', to: 'To', comes: 'Comes from', goes: 'Goes to', value: 'Value', name: 'Name', group: 'Group', share: 'of the total', ofGroup: 'of the group', open: 'Open #', all: 'Back to all', opened: '# is open', start: 'Start of the period', end: 'End of the period', whole: 'Whole period' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
