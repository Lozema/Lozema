const buttons = '.lz-notice-act > div:first-child';
export const states = {
  NoticeList: [
    ['groups', '.lz-notice-group'],
    ['closed', '[aria-expanded="false"]', { name: ['مجموعة مطوية', 'A closed group'], act: [['press', '.lz-notice-group:nth-of-type(2) h3 button']] }],
    ['reason', '.lz-notice-reason', { name: ['سبب الرفض', 'The reason for a rejection'], act: [['press', `${buttons} button:nth-child(2)`]] }],
    ['missing', '.lz-notice-reason .lz-field-error', { name: ['السبب ناقص', 'The reason is missing'], act: [['press', `${buttons} button:nth-child(2)`], ['press', '.lz-notice-reason .lz-btn']] }],
    ['done', '.lz-notice-act > p > .lz-icon', { name: ['بعد القرار', 'After the decision'], act: [['press', `${buttons} button`]] }],
    ['failed', '.lz-notice-act > .lz-field-error', { draw: 'NoticesFail', act: [['press', `${buttons} button`]] }],
    ['late', '.lz-notice-act > p > .lz-icon', { name: ['سبق شخص آخر إلى القرار', 'Somebody else decided first'], draw: 'NoticesLate', act: [['press', `${buttons} button`]] }],
    ['one list', '.lz-notices > ul', { name: ['بلا مجموعات', 'Without groups'], draw: 'NoticesPlain' }],
    ['empty', 'p.lz-item', { draw: 'NoticesEmpty' }],
  ],
};
