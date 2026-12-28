/* Any color, in a file of its own that ColorInput takes as its picker. */
export const groups = [{
  id: 'color-picker', order: 197, icon: 'palette', area: 'forms', from: '@lozema/react/color-picker', ar: 'لوحة الألوان', en: 'Color panel', tests: ['color-picker'], parts: [
    { name: 'ColorPicker', later: true, ar: 'لوحة الألوان', en: 'Color panel', use: { ar: 'أي لون بالمؤشر أو لوحة المفاتيح أو كنص، مع العتامة وألوان المظهر ووضوح القراءة.', en: 'Any color by pointer, keyboard or as a text, with opacity, colors of the theme and how well it is read.' }, adds: ['LZ-ADD-43'], words: 'color picker spectrum hue saturation opacity alpha hex rgb hsl contrast token swatch لوحة ألوان طيف تشبع سطوع عتامة تباين درجة', uses: ['Field', 'TextInput', 'SegmentedControl'] },
  ],
}];
