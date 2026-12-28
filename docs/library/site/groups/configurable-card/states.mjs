export const states = {
  ConfigurableCard: [
    ['table', '.lz-card table', { name: ['جدول', 'A table'], draw: 'ConfigurableCardTable' }],
    ['chart', '.lz-card .lz-chart', { name: ['رسم', 'A chart'], draw: 'ConfigurableCardChart' }],
    ['calendar', '.lz-cal-card', { name: ['تقويم', 'A calendar'], draw: 'ConfigurableCardCalendar' }],
    ['timeline', '.lz-card ol, .lz-card ul', { name: ['خط زمني', 'A timeline'], draw: 'ConfigurableCardTimeline' }],
    ['empty', '.lz-card .lz-muted', { name: ['لا شيء بعد', 'Nothing yet'], draw: 'ConfigurableCardEmpty' }],
    ['error', '.lz-card .lz-callout', { name: ['وصف خاطئ، والبطاقات الأخرى باقية', 'A wrong description, and the others stay'], draw: 'ConfigurableCardError' }],
    ['level=*', '.lz-cards', { name: ['مستوى العنوان', 'Level of the heading'], draw: 'ConfigurableCardLevels' }],
  ],
};
