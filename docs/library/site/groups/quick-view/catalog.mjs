/* A record in short beside its link, with things to press, in a file of its own. */
export const groups = [{
  id: 'quick-view', order: 196, icon: 'eye', area: 'content', from: '@lozema/react/quick-view', ar: 'العرض السريع', en: 'Quick view', tests: ['quick-view'], parts: [
    { name: 'QuickView', later: true, ar: 'العرض السريع', en: 'Quick view', use: { ar: 'سجل مختصر بجانب رابطه: حقائقه وسجلاته المرتبطة وأزراره، دون مغادرة الصفحة.', en: 'A record in short beside its link: its facts, related records and buttons, without leaving the page.' }, adds: ['LZ-ADD-42'], words: 'quick view preview popover card related link peek contact عرض سريع معاينة بطاقة سجل مرتبط', uses: ['Button', 'KeyValueList', 'Avatar', 'Badge', 'Spinner', 'SidePanel'] },
  ],
}];
