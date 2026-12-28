export const states = {
  SmartTable: [
    ['view', '.lz-tag', { name: ['عرض محفوظ مفتوح', 'A saved view is open'], draw: 'SmartTableView' }],
    ['density=*', '[data-density=compact]', { name: ['مضغوط ومريح', 'Compact and comfortable'], draw: 'SmartTableLooks' }],
    ['view=*', '.lz-table-cards', { name: ['جدول، وتلقائي، وبطاقات', 'Table, automatic, and cards'], draw: 'SmartTableLooks' }],
    ['partial', '.lz-callout', { name: ['عرض فيه شرط لا يخص القارئ', 'A view with a condition that the reader may not use'], draw: 'SmartTablePartial' }],
    ['no-results', '.lz-empty .lz-btn', { name: ['لا نتائج', 'Nothing found'], draw: 'SmartTableNothing' }],
    ['address', '.lz-pager', { name: ['ما يُطلب محفوظ في العنوان', 'What is asked is kept in the address'], draw: 'SmartTableAddress' }],
    ['loading', '[aria-busy=true]', { name: ['السجلات في الطريق', 'The records are on their way'], draw: 'SmartTableLoading' }],
    ['failed', '.lz-callout .lz-btn', { name: ['لم تصل السجلات', 'The records did not come'], draw: 'SmartTableFailed' }],
    ['too-new', '.lz-callout', { name: ['الخادم أحدث من الصفحة', 'The server is newer than the page'], draw: 'SmartTableTooNew' }],
  ],
  SmartList: [
    ['grouped', '.lz-items-group', { name: ['مجمّعة بحقل، مع شارات', 'Grouped by a field, with badges'], draw: 'SmartListGrouped' }],
    ['failed', '.lz-callout .lz-btn', { name: ['لم تصل السجلات', 'The records did not come'], draw: 'SmartListFailed' }],
  ],
  SmartFilters: [
    ['view', '.lz-tag', { name: ['عرض محفوظ مفتوح', 'A saved view is open'], draw: 'SmartFiltersView' }],
    ['partial', '.lz-callout', { name: ['عرض فيه شرط لا يخص القارئ', 'A view with a condition that the reader may not use'], draw: 'SmartFiltersPartial' }],
  ],
  SmartCards: [
    ['level=*', '.lz-smart-cards', { name: ['عناوين بمستويات الصفحة', 'Titles at the levels of the page'], draw: 'SmartCardsLevels' }],
    ['actions', '.lz-card footer', { name: ['بأزرار وأجزاء من عندك', 'With buttons and own parts'], draw: 'SmartCardsActions' }],
    ['no-results', '.lz-empty .lz-btn', { name: ['لا نتائج', 'Nothing found'], draw: 'SmartCardsNothing' }],
    ['loading', '[aria-busy=true]', { name: ['السجلات في الطريق', 'The records are on their way'], draw: 'SmartCardsLoading' }],
    ['failed', '.lz-callout .lz-btn', { name: ['لم تصل السجلات', 'The records did not come'], draw: 'SmartCardsFailed' }],
  ],
};
