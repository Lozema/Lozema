import type { Language } from '@lozema/core';
import { useReader } from '../index';
import type { ExploreKind } from './exploration';
import type { ExploreReason } from './kinds';

interface Words extends Record<'measure' | 'by' | 'split' | 'none' | 'kind' | 'auto' | 'instead' | 'refused' | 'nothing' | 'nothingText' | 'left' | 'empty' | 'failed' | 'again' | 'title' | 'titleSplit' | 'summary' | 'noMeasure' | 'noMeasureText', string> {
  kinds: Record<ExploreKind, string>;
  reasons: Record<ExploreReason, string>;
}
const words = {
  ar: {
    measure: 'القيمة', by: 'حسب', split: 'مقسّمة حسب', none: 'بلا تقسيم', kind: 'شكل الرسم', auto: 'الأنسب', instead: 'اخترت «#»، لكنه لا يناسب هذه الأرقام', refused: 'أشكال غير متاحة لهذه الأرقام',
    nothing: 'لا يوجد رسم يناسب هذه الأرقام', nothingText: 'اختر تقسيمًا آخر أو صفِّ البيانات أولًا.', left: 'أكبر # من $. الباقي غير معروض.', empty: 'فارغ', failed: 'تعذّر تحميل الأرقام', again: 'حاول مرة أخرى',
    title: '# حسب $', titleSplit: '# حسب $ و%', summary: 'الأعلى: # بقيمة $.', noMeasure: 'لا توجد أرقام متاحة لك', noMeasureText: 'اطلب الصلاحية من مدير النظام.',
    kinds: { column: 'أعمدة', line: 'خط', bar: 'أشرطة', stacked: 'أعمدة مكدسة', donut: 'حلقة', heatmap: 'خريطة حرارية' },
    reasons: {
      noOrder: 'الخط يوحي بتسلسل بين القيم، وهذه أسماء بلا تسلسل زمني.', onePoint: 'الخط يحتاج إلى قيمتين على الأقل.', timeAcross: 'الزمن يُقرأ من جانب إلى جانب، لا من أعلى إلى أسفل.',
      manyNames: 'الأسماء كثيرة ولا مكان لها تحت الأعمدة.', manyMoments: 'الأيام كثيرة وتصير الأعمدة أرفع من أن تُقرأ.', manySeries: 'الأقسام أكثر من خمسة، ولا تكفي الألوان للتمييز بينها.',
      noSplit: 'يحتاج إلى تقسيم ثانٍ.', hasSplit: 'الحلقة تعرض تقسيمًا واحدًا فقط.', isTime: 'الحلقة تعرض أجزاء من كل، والزمن ليس أجزاءً تُقارن هكذا.', noSum: 'هذه القيمة لا تُجمع: مجموع الأجزاء ليس هو الكل.',
      negative: 'بعض القيم أقل من صفر، ولا يمكن أن تكون جزءًا من كل.', manyParts: 'الحلقة تتسع لستة أجزاء على الأكثر.', manyColumns: 'الأقسام أكثر من أن تتسع لها الخريطة.', gaps: 'بعض القيم غير معروفة، فلا يُعرف الكل.',
    },
  },
  en: {
    measure: 'Value', by: 'By', split: 'Divided by', none: 'Not divided', kind: 'Kind of chart', auto: 'Best fit', instead: 'You chose "#", which does not suit these numbers', refused: 'Not offered for these numbers',
    nothing: 'No chart suits these numbers', nothingText: 'Divide them another way, or filter the data first.', left: 'The largest # of $. The rest is not shown.', empty: 'Empty', failed: 'The numbers could not be loaded', again: 'Try again',
    title: '# by $', titleSplit: '# by $ and %', summary: 'The highest: # with $.', noMeasure: 'There are no numbers for you here', noMeasureText: 'Ask an administrator for the right to see them.',
    kinds: { column: 'Columns', line: 'Line', bar: 'Bars', stacked: 'Stacked columns', donut: 'Donut', heatmap: 'Heatmap' },
    reasons: {
      noOrder: 'A line suggests a course from one value to the next, and these are names without one.', onePoint: 'A line needs two values at least.', timeAcross: 'Time is read from side to side, not from top to bottom.',
      manyNames: 'There are too many names to stand below columns.', manyMoments: 'There are too many days, and the columns would be too thin to read.', manySeries: 'There are more than five divisions, and the colors cannot tell them apart.',
      noSplit: 'It needs a second division.', hasSplit: 'A donut shows one division only.', isTime: 'A donut shows the parts of a whole, and time is not compared like that.', noSum: 'This value cannot be added up: the parts do not make the whole.',
      negative: 'Some values are below zero and cannot be part of a whole.', manyParts: 'A donut has room for six parts at most.', manyColumns: 'There are more divisions than a heatmap has room for.', gaps: 'Some values are not known, so the whole is not known either.',
    },
  },
} satisfies Record<Language, Words>;

export const useWords = (): Words => words[useReader().language];
