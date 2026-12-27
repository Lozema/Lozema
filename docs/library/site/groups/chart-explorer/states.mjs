export const states = {
  ChartExplorer: [
    ['suited', '.lz-explorer .lz-chart', { name: ['الشكل الأنسب للأرقام', 'The kind that suits the numbers'] }],
    ['refused', '.lz-explorer-refused li', { name: ['أشكال غير متاحة وأسبابها', 'Kinds that are not offered, and why'] }],
    ['divided', '.lz-explorer .lz-heat', { name: ['مقسّمة مرتين كخريطة حرارية', 'Divided twice, as a heatmap'], draw: 'ExplorerDivided' }],
    ['instead', '.lz-explorer > .lz-callout', { name: ['الشكل المحفوظ لم يعد يناسب الأرقام', 'The saved kind no longer suits the numbers'], draw: 'ExplorerInstead' }],
    ['waiting', '.lz-explorer-place .lz-skeleton', { name: ['الأرقام في الطريق', 'The numbers are on their way'], draw: 'ExplorerWaiting' }],
    ['failed', '.lz-explorer > .lz-callout .lz-btn', { name: ['لم تصل الأرقام', 'The numbers did not come'], draw: 'ExplorerFailed' }],
    ['level=*', '.lz-explorer', { name: ['مستوى العنوان', 'Level of the heading'], draw: 'ExplorerLevels' }],
  ],
};
