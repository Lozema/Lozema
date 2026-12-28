import { changedValues, type FormValues } from '@lozema/react/smart-form';

/** Where the fields of `ProductForm` in C# stand on the page. A field that the reader may not see is not in the description, and then not on the page. */
export const SECTIONS = {
  basics: ['ArabicName', 'EnglishName', 'Code', 'CategoryId', 'Status', 'AvailableSince', 'Note'],
  price: ['Price', 'Cost', 'TaxRate'],
  stock: ['OpeningStock', 'LowStockLimit'],
} as const;
export type SectionName = keyof typeof SECTIONS;
export const SECTION_NAMES = Object.keys(SECTIONS) as SectionName[];
/** A field that is on none of them stands with the first ones, so its error can be found. */
export const sectionOf = (field: string): SectionName => SECTION_NAMES.find(name => (SECTIONS[name] as readonly string[]).includes(field)) ?? 'basics';

/** The fields that both people changed, and not to the same value: saving again would overwrite the other person there. */
export const changedByBoth = (before: FormValues, mine: FormValues, theirs: FormValues): string[] => {
  const [own, other] = [changedValues(before, mine), changedValues(before, theirs)];
  return Object.keys(own).filter(field => field in other && field in changedValues(theirs, mine));
};

/** What a customer pays, rounded to the hundredth. Null while the price is empty. */
export const priceWithTax = ({ Price, TaxRate }: { Price?: unknown; TaxRate?: unknown }): number | null => (typeof Price === 'number' ? Math.round((Math.round(Price * 100) * (100 + Number(TaxRate))) / 100) / 100 : null);
