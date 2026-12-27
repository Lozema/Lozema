/* Filters as small charts, in a file of their own. */
export const groups = [{
  id: 'visual-filters', order: 108, icon: 'filter', area: 'forms', from: '@lozema/react/visual-filters', ar: 'فلاتر كرسوم', en: 'Filters as charts', tests: ['visual-filters'], parts: [
    { name: 'VisualFilterBar', later: true, ar: 'شريط فلاتر برسوم', en: 'Visual filter bar', use: { ar: 'يرى الشخص كم سجلًا وراء كل قيمة قبل أن يصفّي بها، ويعود إلى الحقول بضغطة من دون أن يفقد شيئًا.', en: 'People see how many records stand behind a value before they filter by it, and go back to fields with one press and nothing lost.' }, adds: ['LZ-ADD-51'], words: 'filter chart bars analytical list visual تصفية فلاتر رسوم تحليلية', uses: ['FilterSet', 'ChartChoice', 'BarChart', 'LineChart', 'DonutChart'] },
  ],
}];
