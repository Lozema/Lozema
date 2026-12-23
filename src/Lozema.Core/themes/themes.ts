/** The six themes. The id is what is stored and written to `data-lz-theme`; it never changes, even when a name does. */
export const themes = [
  { id: 'haly', dark: false, name: { ar: 'هالي تيل', en: 'Haly Teal' } },
  { id: 'haly-red', dark: false, name: { ar: 'هالي ريد', en: 'Haly Red' } },
  { id: 'lozema-white', dark: false, name: { ar: 'هالي وايت', en: 'Haly White' } },
  { id: 'azure-accessible', dark: false, name: { ar: 'هالي بلو', en: 'Haly Blue' } },
  { id: 'azure-classic', dark: false, name: { ar: 'هالي بلو كلاسيك', en: 'Haly Blue Classic' } },
  { id: 'azure-dark', dark: true, name: { ar: 'هالي بلو دارك', en: 'Haly Blue Dark' } },
] as const;

export type ThemeId = (typeof themes)[number]['id'];

/** High contrast is a mode a person turns on over any theme, not a seventh theme. */
export const highContrast = 'contrast';

export const defaultTheme: ThemeId = 'haly';

export const isThemeId = (value: unknown): value is ThemeId => themes.some(t => t.id === value);
