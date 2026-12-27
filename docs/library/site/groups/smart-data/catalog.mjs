/* Lists drawn from what the server says about them. */
export const groups = [{
  id: 'smart-data', order: 200, icon: 'columns', area: 'grid', from: '@lozema/react/smart-data', ar: 'القوائم الذكية', en: 'Smart lists', tests: ['smart-data'], parts: [
    { name: 'SmartTable', later: true, ar: 'جدول ذكي', en: 'Smart table', use: { ar: 'صفحة قائمة يصفها الخادم: الأعمدة وترتيبها وتنسيقها والتصفية، مع العروض المحفوظة والصفحات.', en: 'A list page that the server describes: columns, order, formats and filters, with saved views and pages.' }, adds: ['LZ-ADD-58'], words: 'metadata dynamic columns generated server list page وصف أعمدة تلقائي عروض', uses: ['SimpleTable', 'Pager', 'FilterSet', 'ConditionFilter', 'SavedViews', 'ColumnChooser', 'EmptyState'] },
    { name: 'SmartList', later: true, ar: 'قائمة ذكية', en: 'Smart list', use: { ar: 'السجلات نفسها كقائمة لمكان ضيق، بالوصف نفسه والأسئلة نفسها للخادم.', en: 'The same records as a list for a narrow place, with the same description and the same questions to the server.' }, adds: ['LZ-ADD-59'], words: 'metadata dynamic items generated master وصف عناصر تلقائي', uses: ['ItemList', 'Pager', 'FilterSet', 'ConditionFilter', 'MenuButton', 'EmptyState'] },
  ],
}];
