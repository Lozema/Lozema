/* Cards that a server describes and nobody writes a component for. */
export const groups = [{
  id: 'configurable-card', order: 184, icon: 'cards', area: 'content', from: '@lozema/react/configurable-card', ar: 'بطاقات من وصف', en: 'Cards from a description', tests: ['configurable-card'], parts: [
    { name: 'ConfigurableCard', later: true, ar: 'بطاقة قابلة للضبط', en: 'Configurable card', use: { ar: 'بطاقة يصفها الخادم بـJSON: رقم أو قائمة أو جدول أو رسم أو تقويم أو خط زمني. بلا كود ولا HTML في الوصف.', en: 'A card that the server describes in JSON: a figure, list, table, chart, calendar or timeline. Without code or HTML in the description.' }, adds: ['LZ-ADD-61'], words: 'json dashboard widget module declarative لوحة معلومات وحدة وصف', uses: ['Card', 'KpiTile', 'ItemList', 'SimpleTable', 'ColumnChart', 'CalendarCard', 'ActivityFeed', 'Callout'] },
  ],
}];
