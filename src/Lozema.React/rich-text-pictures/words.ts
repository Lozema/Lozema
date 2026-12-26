import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { panel: 'الصورة', of: 'الصورة # من #', alt: 'وصف الصورة', altHint: 'لمن لا يرى الصورة.', altNeeded: 'اكتب ما في الصورة، أو حدد أنها زينة.', decoration: 'زينة لا معنى لها، فلا وصف', size: 'الحجم', small: 'صغيرة', medium: 'متوسطة', large: 'كبيرة', full: 'بعرض النص', place: 'الموضع', start: 'بداية السطر', center: 'الوسط', end: 'نهاية السطر', insert: 'إدراج الصورة', leave: 'إلغاء', again: 'إعادة المحاولة', remove: 'حذف الصورة', sending: 'جارٍ إرسال #', selected: 'حُددت الصورة: #. تتغير من الأدوات أسفل النص.', unnamed: 'زينة', inserted: 'أُدرجت الصورة' },
  en: { panel: 'Picture', of: 'Picture # of #', alt: 'Description of the picture', altHint: 'For people who cannot see it.', altNeeded: 'Write what is in the picture, or mark it as decoration.', decoration: 'Decoration without a meaning, so no description', size: 'Size', small: 'Small', medium: 'Medium', large: 'Large', full: 'As wide as the text', place: 'Place', start: 'Start of the line', center: 'Center', end: 'End of the line', insert: 'Insert the picture', leave: 'Cancel', again: 'Try again', remove: 'Delete the picture', sending: 'Sending #', selected: 'Selected picture: #. Change it with the tools below the text.', unnamed: 'decoration', inserted: 'The picture was inserted' },
} satisfies Record<Language, Record<string, string>>;
export const useWords = () => words[useReader().language];
