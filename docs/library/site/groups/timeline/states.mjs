export const states = {
  Timeline: [
    ['groupBy=day', '.lz-timeline-list > section'],
    ['nothing', '.lz-empty', { name: ['بحث بلا نتيجة', 'A search without a result'], act: [['type', '.lz-find input', 'zz']] }],
    ['groupBy=month', '.lz-timeline-list > section', { name: ['مجموعات بالشهر', 'Groups by month'], draw: 'TimelineMonth' }],
    ['groupBy=kind', '.lz-timeline-list > section', { name: ['مجموعات بالنوع', 'Groups by kind'], draw: 'TimelineKinds' }],
    ['groupBy=none', '.lz-timeline-list > .lz-feed', { name: ['بلا مجموعات', 'Without groups'], draw: 'TimelineOneList' }],
    ['beside', '.lz-timeline-beside', { name: ['خطوات بجانب بعضها', 'Steps beside each other'], draw: 'TimelineBeside' }],
    ['more', '.lz-timeline > .lz-btn', { name: ['مع زر المزيد', 'With a button for more'], draw: 'TimelineOneList' }],
    ['loading', '[aria-busy=true] > .lz-skeleton', { draw: 'TimelineLoading' }],
    ['failed', '.lz-callout', { name: ['لم يصل الرد', 'No answer came'], draw: 'TimelineFailed' }],
    ['empty', '.lz-empty', { draw: 'TimelineEmpty' }],
  ],
};
