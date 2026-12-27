export const states = {
  ColorPicker: [
    ['token', '.lz-color-choices [aria-pressed=true]', { name: ['لون من المظهر', 'A color of the theme'], draw: 'ColorOfTheme' }],
    ['opaque', '.lz-color-field', { name: ['من دون عتامة', 'Without opacity'], draw: 'ColorOpaque' }],
    ['wrong', '.lz-color .lz-field-error', { name: ['قيمة غير صحيحة', 'A wrong value'], act: [['type', '.lz-color input[type=text]', 'teal'], ['press', '.lz-color .lz-seg label']] }],
    ['in-field', '.lz-popover .lz-color', { name: ['من داخل حقل', 'From a field'], draw: 'ColorFromField', act: [['press', '.lz-combo-end button']] }],
  ],
};
