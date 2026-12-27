/* A long history with search and filters, and a short one from side to side, in a file of its own. */
export const groups = [{
  id: 'timeline', order: 195, icon: 'history', area: 'content', from: '@lozema/react/timeline', ar: 'الخط الزمني', en: 'Timeline', tests: ['timeline'], parts: [
    { name: 'Timeline', later: true, ar: 'الخط الزمني', en: 'Timeline', use: { ar: 'سجل طويل يُبحث فيه ويُصفّى بالنوع والفترة، أو خطوات قليلة بجانب بعضها.', en: 'A long history to search and to filter by kind and period, or a few steps beside each other.' }, adds: ['LZ-ADD-41'], words: 'timeline history log events milestones search filter horizontal خط زمني سجل تاريخ أحداث مراحل بحث تصفية أفقي', uses: ['FilterBar', 'FilterSet', 'DynamicDateRange', 'MultiSelect', 'Avatar', 'EmptyState', 'Callout', 'Skeleton'] },
  ],
}];
