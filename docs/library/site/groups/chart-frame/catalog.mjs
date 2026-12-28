/* A frame around any chart, in a file of its own. */
export const groups = [{
  id: 'chart-frame', order: 191, icon: 'chart', area: 'charts', from: '@lozema/react/chart-frame', ar: 'إطار الرسم', en: 'Chart frame', tests: ['chart-frame'], parts: [
    { name: 'ChartFrame', later: true, ar: 'إطار الرسم', en: 'Chart frame', use: { ar: 'إطار واحد لكل رسم: الرسم أو جدوله، وملء الشاشة، والدخول في قيمة ثم العودة منها.', en: 'One frame for every chart: the picture or its table, the whole screen, and going into a value and back.' }, adds: ['LZ-ADD-37'], words: 'chart toolbar fullscreen drill down table switch شريط أدوات ملء الشاشة تفاصيل مستويات جدول', uses: ['BarChart', 'SegmentedControl', 'IconButton'] },
  ],
}];
