import { addDays, daysBetween, formatNumber, type Reader } from '@lozema/core';

/* The months of 1395 to 1500 AH, three hexadecimal digits for each year: twelve bits, and a month with 30 days is a 1.
   The browsers have a table of their own, but it agrees with the published calendar only from 1420 to 1450. After that it is a day off in many months.
   This one is that of the Python package hijridate 2.7.0 (MIT), and .NET (`UmAlQuraCalendar`) has the same, apart from two years around 1400. */
const MONTHS = [
  'b4aba55aaab5556d2b54aea57526e936aaad555aa5b52ba95b49ba4db25d52daa5ad4aea56d4bd23d91da95b4a',
  'b5a56d2b693b49b6556a9754b6a56caad555b29b92ba95d4ada55aaab595749764baa5b52b6a56d2ae9572a755',
  '35a95d49ba4dd26d535aaaad4b6a57527a95b4ab5536c9ae4b6a96b4ada55d25d92dc96d4ad6556d2b693749b6',
  '4d72ab54b6a5752b6956b2ad94dc95d4aea56caad5556c97',
].join('');
const FIRST = '1975-01-13';
const FIRST_YEAR = 1395;

let starts: number[] | undefined;
/** The days from `FIRST` to the start of each month, and to the end of the last one. */
const table = () => {
  if (starts) return starts;
  let sum = 0;
  starts = [0, ...[...MONTHS].flatMap(digit => [8, 4, 2, 1].map(bit => (sum += Number.parseInt(digit, 16) & bit ? 30 : 29)))];
  return starts;
};

const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
const ofBrowser = (date: string) => {
  const parts = formatter.formatToParts(new Date(`${date}T00:00Z`));
  const of = (type: string) => Number(parts.find(part => part.type === type)!.value);
  return { year: of('year'), month: of('month'), day: of('day') };
};

export interface HijriDay {
  year: number;
  month: number;
  day: number;
}
/** The Umm al-Qura date of a Gregorian day. Before 1395 and after 1500 AH the browser counts. */
export const hijriOf = (date: string): HijriDay => {
  const all = table();
  const days = daysBetween(FIRST, date);
  if (days < 0 || days >= all.at(-1)!) return ofBrowser(date);
  let [low, high] = [0, all.length - 1];
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (all[middle]! <= days) low = middle;
    else high = middle;
  }
  return { year: FIRST_YEAR + Math.floor(low / 12), month: (low % 12) + 1, day: days - all[low]! + 1 };
};

/** `رجب 1448 هـ`. The middle of a month is in the same month for every table, so the browser can name it. */
export const hijriMonthName = (date: string, reader: Reader): string => {
  const middle = addDays(date, 15 - hijriOf(date).day);
  return new Intl.DateTimeFormat(`${reader.language === 'ar' ? 'ar' : 'en-GB'}-u-ca-islamic-umalqura-nu-${reader.digits ?? 'latn'}`, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${middle}T00:00Z`));
};
/** `13 رجب 1448 هـ` */
export const hijriDate = (date: string, reader: Reader): string => `${formatNumber(hijriOf(date).day, reader)} ${hijriMonthName(date, reader)}`;
