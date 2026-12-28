/* The notices behind the bell with groups, importance and buttons, in a file of its own. */
export const groups = [{
  id: 'notice-list', order: 194, icon: 'bell', area: 'messages', from: '@lozema/react/notice-list', ar: 'قائمة الإشعارات', en: 'List of notices', tests: ['notice-list'], parts: [
    { name: 'NoticeList', later: true, ar: 'قائمة الإشعارات', en: 'List of notices', use: { ar: 'إشعارات في مجموعات تُطوى، والمهم أولًا، وأزرار مثل الموافقة والرفض تعمل دون مغادرة الصفحة.', en: 'Notices in groups that close, the important ones first, with buttons such as approve and reject that work without leaving the page.' }, adds: ['LZ-ADD-40'], words: 'notification inbox bell approve reject action group priority إشعارات موافقة رفض مجموعات مهم جرس', uses: ['NotificationCenter', 'Button', 'Badge', 'TextArea', 'Field'] },
  ],
}];
