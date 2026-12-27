/* A calendar for work and a time to the second, in a file of their own. */
export const groups = [{
  id: 'work-calendar', order: 198, icon: 'calendar', area: 'forms', from: '@lozema/react/work-calendar', ar: 'تقويم العمل', en: 'Work calendar', tests: ['work-calendar'], parts: [
    { name: 'WorkCalendar', later: true, ar: 'تقويم العمل', en: 'Work calendar', use: { ar: 'اختيار يوم أو أسبوع كامل، مع أيام مميزة بمعانيها، بأشهر هجرية أو ميلادية.', en: 'A day or a whole week, with special days and what they mean, in Hijri or Gregorian months.' }, adds: ['LZ-ADD-44'], also: ['HijriCalendar'], words: 'calendar week hijri umm al-qura holiday marks legend special days تقويم هجري أم القرى أسبوع إجازات أيام مميزة', uses: ['Button', 'IconButton'] },
    { name: 'ClockInput', later: true, ar: 'وقت مع زر الآن', en: 'Time with now', use: { ar: 'وقت يُكتب بالدقيقة أو بالثانية، وزر يضع الوقت الحالي.', en: 'A time that is typed to the minute or the second, with a button for the present one.' }, adds: ['LZ-ADD-45'], words: 'time seconds now clock log وقت ثواني الآن ساعة', uses: ['TextInput', 'Button'] },
  ],
}];
