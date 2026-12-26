/* `#` stands for the name of the row, `$` for the place. */
const words = {
  ar: {
    failed: 'تعذّر تحميل ما تحت «#».', again: 'إعادة المحاولة', close: 'إغلاق', empty: 'لا شيء تحت «#».', notFound: 'تعذّر البحث.', choose: 'اختيار «#»',
    up: 'أعلى', down: 'أسفل', in: 'داخل «#»', out: 'خارج «#»', far: 'نقل إلى مكان آخر…', where: 'اختر الصف الذي ينتقل «#» تحته', top: 'إلى المستوى الأول', cancel: 'إلغاء',
    moved: 'انتقل «#» إلى $', topLevel: 'المستوى الأول', refused: 'لا يمكن نقل «#» إلى هناك.', back: 'لم يُنقل «#».',
  },
  en: {
    failed: 'What is below "#" could not be loaded.', again: 'Try again', close: 'Close', empty: 'Nothing is below "#".', notFound: 'The search did not work.', choose: 'Choose "#"',
    up: 'Up', down: 'Down', in: 'Into "#"', out: 'Out of "#"', far: 'Move somewhere else…', where: 'Choose the row that "#" goes below', top: 'To the top level', cancel: 'Cancel',
    moved: '"#" moved to $', topLevel: 'the top level', refused: '"#" cannot move there.', back: '"#" was not moved.',
  },
};
/** Names are put in by a function, because one may hold `$&` or `#` itself. */
export const sayMove = (language: 'ar' | 'en') => (key: keyof typeof words.en, name = '', place = ''): string => words[language][key].replace(/[#$]/g, sign => (sign === '#' ? name : place));
