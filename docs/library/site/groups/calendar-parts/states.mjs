export const states = {
  DateStrip: [
    ['pick=day', '.lz-strip [aria-selected=true]', { name: ['يوم واحد، وأيام مميزة', 'One day, and special days'] }],
    ['pick=days', '.lz-strip [aria-selected=true] ~ [aria-selected=true]', { name: ['عدة أيام', 'Several days'], draw: 'DateStripDays' }],
    ['pick=period', '.lz-strip .lz-in-range', { name: ['فترة', 'A period'], draw: 'DateStripPeriod' }],
    ['closed', '.lz-strip [aria-disabled=true]', { name: ['أيام مغلقة، وسبعة أيام على الأكثر', 'Closed days, and seven days at most'], draw: 'DateStripClosed' }],
  ],
  CalendarCard: [
    ['events', '.lz-cal-card section li', { name: ['مواعيد اليوم المختار', 'The events of the chosen day'] }],
    ['none', '.lz-cal-card section > p', { name: ['يوم بلا مواعيد', 'A day without events'], draw: 'CalendarCardFree' }],
    ['busy', '.lz-cal-card[aria-busy=true]', { name: ['المواعيد في الطريق', 'The events are on their way'], draw: 'CalendarCardBusy' }],
  ],
};
