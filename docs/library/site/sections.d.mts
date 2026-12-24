import type { PartData } from './page-data';

export type Section = 'live' | 'usage' | 'anatomy' | 'looks' | 'try' | 'code' | 'html' | 'css' | 'serenity' | 'csharp' | 'properties' | 'methods' | 'keys' | 'reader' | 'arabic' | 'responsive' | 'performance' | 'rightWrong' | 'permissions' | 'tokens' | 'uses' | 'near' | 'themes' | 'tests' | 'limits' | 'changes' | 'omitted';
export const sectionNames: Record<Section, [ar: string, en: string]>;
export const sectionsOf: (data: PartData) => Section[];
