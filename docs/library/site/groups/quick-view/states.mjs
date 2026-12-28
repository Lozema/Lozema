const open = ['press', '.lz-quick-link > button'];
export const states = {
  QuickView: [
    ['open', '.lz-quick-actions', { name: ['مفتوح', 'Open'], act: [open] }],
    ['related', '.lz-quick .lz-avatar', { name: ['سجل مرتبط', 'A related record'], act: [open, ['press', '.lz-quick-body > ul button']] }],
    ['loading', '.lz-quick [aria-busy=true]', { draw: 'QuickSlow', act: [open] }],
    ['failed', '.lz-quick [role=alert] > button', { name: ['لم يُحمّل', 'Not loaded'], draw: 'QuickFail', act: [open] }],
    ['refused', '.lz-quick .lz-field-error', { name: ['رفض الخادم', 'Refused by the server'], draw: 'QuickRefused', act: [open, ['press', '.lz-quick-actions > button']] }],
  ],
};
