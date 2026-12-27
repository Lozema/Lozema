export const states = {
  WorkCalendar: [
    ['pick=day', '.lz-cal-work[data-pick=day]', { name: ['يوم واحد', 'One day'] }],
    ['pick=week', '.lz-cal-work[data-pick=week] [aria-selected=true]:nth-child(7)', { name: ['أسبوع كامل', 'A whole week'], draw: 'CalendarOfWeeks' }],
    ['calendar=gregorian', '.lz-cal-names > small', { name: ['أشهر ميلادية وبجانبها الهجري', 'Gregorian months, with the Hijri day beside'], draw: 'CalendarWithHijri' }],
    ['calendar=hijri', '.lz-cal-names > small', { name: ['بأشهر هجرية', 'In Hijri months'], draw: 'CalendarInHijri' }],
    ['closed', '.lz-cal-work [aria-disabled=true]', { name: ['أيام مغلقة وشهران', 'Closed days and two months'], draw: 'CalendarOfTwo' }],
    ['in-field', '.lz-pop .lz-cal-work', { name: ['داخل حقل تاريخ', 'In a date field'], draw: 'CalendarInField', act: [['press', '.lz-combo-end button']] }],
  ],
  ClockInput: [
    ['minutes', '.lz-clock > :only-child', { name: ['بالدقيقة ومن دون زر', 'To the minute, without a button'], draw: 'ClockPlain' }],
    ['wrong', '.lz-field-error', { name: ['وقت غير صحيح', 'A wrong time'], act: [['type', 'input', '25:61'], ['key', 'input', 'Tab']] }],
  ],
};
