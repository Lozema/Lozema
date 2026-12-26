export const states = {
  FormulaEditor: [
    ['suggestions', '[role=listbox]', { name: ['اقتراحات أثناء الكتابة', 'Suggestions while typing'], act: [['focus', 'textarea'], ['type', 'textarea', '[']] }],
    ['error', '.lz-field-error', { name: ['خطأ بموضعه', 'A mistake with its place'], draw: 'FormulaWrong' }],
    ['no-result', '.lz-formula-foot > p', { name: ['قسمة على صفر', 'A division by zero'], draw: 'FormulaZero' }],
    ['disabled', '.lz-formula-text:disabled', { draw: 'FormulaOff' }],
    ['read-only', '.lz-formula-text:read-only', { draw: 'FormulaRead' }],
  ],
};
