/* Charts of one line for the cell of a table, in a file of its own. */
const part = (name, ar, en, use, words, uses) => ({ name, later: true, ar, en, use, adds: ['LZ-ADD-38'], words: `microchart mini chart table cell sparkline رسم صغير خلية جدول ${words}`, uses });
export const groups = [{
  id: 'microcharts', order: 192, icon: 'chart', area: 'charts', from: '@lozema/react/microcharts', ar: 'رسوم الخلية', en: 'Charts for a cell', tests: ['microcharts'], parts: [
    part('MicroBullet', 'قيمة مقابل الهدف في سطر', 'Micro bullet', { ar: 'قيمة وهدفها بارتفاع سطر، لمقارنة صفوف جدول بنظرة.', en: 'A value and its target, as high as a line, to compare the rows of a table at a glance.' }, 'bullet target هدف', ['BulletChart', 'SimpleTable']),
    part('MicroDelta', 'التغير في سطر', 'Micro delta', { ar: 'كم زادت القيمة أو نقصت، من المنتصف إلى أحد الجانبين.', en: 'How much a value rose or fell, from the middle to either side.' }, 'delta change variance تغير فرق', ['WaterfallChart', 'KpiTile']),
    part('MicroShare', 'النسبة من الكل في سطر', 'Micro share', { ar: 'جزء من كل، مثل ما سُلّم من الطلب.', en: 'A part of a whole, such as how much of an order was delivered.' }, 'share percent radial نسبة جزء', ['ShareBar', 'Meter']),
    part('MicroSteps', 'خطوات في سطر', 'Micro steps', { ar: 'أين وصل السجل بين خطواته، وهل تأخر.', en: 'Where a record is on its way, and whether it is late.' }, 'steps process flow stages خطوات مراحل', ['StatusTracker', 'StatusMark']),
  ],
}];
