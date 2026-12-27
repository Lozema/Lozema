export const states = {
  SmartChart: [
    ['table', '.lz-smart .lz-grid', { name: ['مع جدوله، وتصفية واحدة للاثنين', 'With its table, and one set of filters for both'], draw: 'SmartChartTable' }],
    ['money', '.lz-explorer .lz-chart', { name: ['متوسط بالعملة، من الوصف', 'An average with its currency, from the description'], draw: 'SmartChartMoney' }],
    ['time', '.lz-explorer .lz-chart', { name: ['بالشهر، ومقسّم بالحالة', 'By month, divided by state'], draw: 'SmartChartTime' }],
    ['failed', '.lz-explorer > .lz-callout .lz-btn', { name: ['لم تصل الأرقام', 'The numbers did not come'], draw: 'SmartChartFailed' }],
    ['level=*', '.lz-explorer', { name: ['مستوى العنوان', 'Level of the heading'], draw: 'SmartChartLevels' }],
  ],
};
