/* A chart that people put together, in a file of its own. */
export const groups = [{
  id: 'chart-explorer', order: 202, icon: 'chart', area: 'charts', from: '@lozema/react/chart-explorer', ar: 'استكشاف الأرقام', en: 'Exploring numbers', tests: ['chart-explorer'], parts: [
    { name: 'ChartExplorer', later: true, ar: 'مستكشف الرسوم', en: 'Chart explorer', use: { ar: 'يختار القارئ ما يُعدّ وحسب ماذا، ويراه في رسم يناسب هذه الأرقام. وما قد يضلله لا يُعرض عليه، ويُقال له السبب.', en: 'People choose what is counted and by what, and see it in a chart that suits these numbers. What would mislead is not offered, and the reason is said.' }, adds: ['LZ-ADD-53'], words: 'explore analytics chart builder measure dimension self service تحليل استكشاف قياس بعد رسم', uses: ['ChartFrame', 'ColumnChart', 'LineChart', 'BarChart', 'DonutChart', 'Heatmap', 'Select'] },
  ],
}];
