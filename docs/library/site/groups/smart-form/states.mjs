export const states = {
  SmartForm: [
    ['errors', '[aria-invalid=true]', { name: ['أخطاء الصفحة وخطأ من الخادم', 'Errors of the page, and one of the server'], draw: 'SmartFormErrors' }],
    ['read-only', 'input[readonly]', { name: ['لمن يقرأ فقط', 'For somebody who may only read'], draw: 'SmartFormRead' }],
    ['replaced', '.lz-seg', { name: ['حقل من عندك مكان المعتاد', 'An own control in place of the usual one'], draw: 'SmartFormReplaced' }],
    ['new', '[type=email]', { name: ['سجل جديد، بلغة كل حقل وشكله', 'A new record, with the language and the form of each field'], draw: 'SmartFormNew' }],
    ['too-new', '.lz-callout', { name: ['الخادم أحدث من الصفحة', 'The server is newer than the page'], draw: 'SmartFormTooNew' }],
  ],
};
