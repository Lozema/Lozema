/** The code of an example as the site shows it. */
export const codeOf: (source: string, name: string, lang: 'ar' | 'en') => string | null;
export const testsOf: (source: string) => string[];
export const makeSite: (tools: { root: string; bundle: (options: object) => Promise<unknown> }) => Promise<void>;
