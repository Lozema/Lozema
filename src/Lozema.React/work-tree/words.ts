import type { Language } from '@lozema/core';
import { useReader } from '../index';

/* `#` stands for the first part that changes, `$` for the second. */
const words = {
  ar: { failed: 'تعذّر التحميل. اضغط للمحاولة مرة أخرى.', loading: 'جارٍ التحميل', openAll: 'فتح الكل', closeAll: 'طي الكل', up: 'أعلى', down: 'أسفل', in: 'داخل «#»', out: 'خارج «#»', far: 'نقل إلى مكان آخر…', where: 'اختر الفرع الذي ينتقل إليه «#»', top: 'إلى المستوى الأول', cancel: 'إلغاء', moved: 'انتقل «#» إلى $', topLevel: 'المستوى الأول', at: '«#»، الموضع $', refused: 'لا يمكن نقل «#» إلى هناك.', back: 'لم يُنقل «#»، وعاد إلى مكانه.', some: 'بعض ما تحته مختار' },
  en: { failed: 'This could not be loaded. Press to try again.', loading: 'Loading', openAll: 'Open all', closeAll: 'Close all', up: 'Up', down: 'Down', in: 'Into "#"', out: 'Out of "#"', far: 'Move somewhere else…', where: 'Choose the branch that "#" goes into', top: 'To the top level', cancel: 'Cancel', moved: '"#" moved to $', topLevel: 'the top level', at: '"#", position $', refused: '"#" cannot move there.', back: '"#" was not moved and is back in its place.', some: 'some below it are chosen' },
} satisfies Record<Language, Record<string, string>>;
/** Puts names into the words. They are put in by functions, because a name may hold `$&` or `#` itself. */
export const useSay = () => {
  const own = words[useReader().language];
  return (key: keyof typeof words.en, first = '', second = ''): string => own[key].replace(/[#$]/g, sign => (sign === '#' ? first : second));
};
