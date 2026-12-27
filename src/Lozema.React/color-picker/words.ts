import type { Language } from '@lozema/core';
import { useReader } from '../index';

const words = {
  ar: { panel: 'لوحة الألوان', hue: 'درجة اللون', saturation: 'التشبع', brightness: 'السطوع', opacity: 'العتامة', value: 'قيمة اللون', notation: 'صيغة القيمة', notColor: 'اكتب لونًا مثل ‎#138296 أو ‎rgb(19 130 150).', presets: 'ألوان جاهزة', recent: 'ألوان استُخدمت من قبل', tokens: 'ألوان المظهر', sample: 'نص', contrast: 'التباين على #:', all: 'يكفي لكل النصوص، والأدق منها.', text: 'يكفي للنصوص.', large: 'يكفي للعناوين الكبيرة والأيقونات فقط.', none: 'لا يكفي للنصوص ولا للأيقونات.' },
  en: { panel: 'Color panel', hue: 'Hue', saturation: 'Saturation', brightness: 'Brightness', opacity: 'Opacity', value: 'Color value', notation: 'Notation', notColor: 'Enter a color such as #138296 or rgb(19 130 150).', presets: 'Ready colors', recent: 'Used before', tokens: 'Colors of the theme', sample: 'Text', contrast: 'Contrast on #:', all: 'Enough for all text, also at the stricter level.', text: 'Enough for text.', large: 'Enough for large headings and icons only.', none: 'Not enough for text or icons.' },
} satisfies Record<Language, Record<string, string>>;

export const useWords = () => words[useReader().language];
