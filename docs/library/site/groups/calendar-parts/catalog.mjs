/* Two small parts for days, in a file of their own. */
export const groups = [{
  id: 'calendar-parts', order: 199, icon: 'calendar', area: 'forms', from: '@lozema/react/calendar-parts', ar: 'أجزاء التقويم', en: 'Parts of a calendar', tests: ['calendar-parts'], parts: [
    { name: 'DateStrip', later: true, ar: 'شريط الأيام', en: 'Date strip', use: { ar: 'أيام في صف واحد: يوم أو عدة أيام أو فترة، بعدد يناسب عرض المكان.', en: 'Days in one row: one day, several or a period, as many as there is room for.' }, adds: ['LZ-ADD-55'], words: 'date range week strip days row horizontal calendar delivery شريط أيام صف أسبوع فترة توصيل', uses: ['WorkCalendar', 'Button', 'IconButton'] },
    { name: 'CalendarCard', later: true, ar: 'بطاقة تقويم', en: 'Calendar card', use: { ar: 'شهر في بطاقة للوحة المعلومات: الأيام التي فيها مواعيد وعددها، ومواعيد اليوم المختار.', en: 'A month in a card for a dashboard: which days have events and how many, and the events of the chosen day.' }, adds: ['LZ-ADD-56'], words: 'calendar card dashboard agenda events month بطاقة تقويم لوحة مواعيد أجندة شهر', uses: ['Card', 'WorkCalendar', 'Spinner'] },
  ],
}];
