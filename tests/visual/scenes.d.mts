export declare const THEMES: string[];
export declare const LANGUAGES: { lang: 'ar' | 'en'; dir: 'rtl' | 'ltr' }[];
export declare const SIZES: { name: string; width: number; height: number }[];
export declare const scenes: (root: string) => { name: string; html: (lang: 'ar' | 'en') => string }[];
export const EXAMPLES: Record<string, string[]>;
