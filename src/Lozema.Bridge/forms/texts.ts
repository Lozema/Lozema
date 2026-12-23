/* The words that the framework leaves out. `#` stands for the name of the field or of the value. */
const words = {
  ar: { calendar: 'فتح التقويم: #', now: 'التاريخ والوقت الآن: #', remove: 'إزالة #', required: 'مطلوب' },
  en: { calendar: 'Open the calendar: #', now: 'Set to now: #', remove: 'Remove #', required: 'required' },
};

export function say(at: Element, word: keyof (typeof words)['ar'], name = ''): string {
  const arabic = at.closest('[lang]')?.getAttribute('lang')?.startsWith('ar') ?? true;
  return words[arabic ? 'ar' : 'en'][word].replace('#', name).replace(/: $/, '').trim();
}
