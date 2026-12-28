/* The work of people over time, in a file of its own. */
export const groups = [{
  id: 'resource-load', order: 183, icon: 'users', area: 'content', from: '@lozema/react/resource-load', ar: 'حمل العمل', en: 'Load of people', tests: ['resource-load'], parts: [
    { name: 'ResourceLoad', later: true, ar: 'حمل العمل على الأشخاص', en: 'Resource load', use: { ar: 'ما على كل شخص في كل يوم، ومن عليه أكثر من وقته، تحت مخطط جانت أو وحده.', en: 'What each person has to do on each day, and who has more than time for it, below the Gantt chart or alone.' }, adds: ['LZ-ADD-54'], words: 'resource allocation capacity workload utilization team planning توزيع العمل موارد طاقة فريق حمل', uses: ['GanttChart', 'EmptyState', 'Skeleton'] },
  ],
}];
