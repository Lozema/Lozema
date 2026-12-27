/* Choosing values in charts, in a file of its own. */
export const groups = [{
  id: 'chart-choice', order: 201, icon: 'chart', area: 'charts', from: '@lozema/react/chart-choice', ar: 'الاختيار من الرسوم', en: 'Choosing in charts', tests: ['chart-choice'], parts: [
    { name: 'ChartChoice', later: true, ar: 'الاختيار من الرسم', en: 'Chart choice', use: { ar: 'يختار الشخص شهرًا أو حالة أو أكثر من الرسم نفسه، فتُصفّى القائمة أو الرسوم الأخرى بها.', en: 'People choose a month, a status or several in the chart itself, and the list or the other charts follow.' }, adds: ['LZ-ADD-50'], words: 'filter select cross filter interactive selection chart تصفية اختيار رسم تفاعلي', uses: ['ColumnChart', 'DonutChart', 'FilterSet'] },
  ],
}];
