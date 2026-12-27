import { formatMoney, formatNumber, withoutDirectionMarks, type Reader } from '@lozema/core';

export interface Amount {
  /** `null` is not known, and is shown as a dash. */
  amount: number | null;
  /** The ISO code, such as SAR. It decides the decimals: 3 for KWD, 0 for JPY. */
  currency: string;
}

const decimalsOf = (currency: string) => new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
const MOST = 3;

/** What an amount is made of. `room` and `rest` are drawn by the style sheet without being seen, so nobody copies or hears them. */
export const partsOf = ({ amount, currency }: Amount, reader: Reader, digits: number | undefined) => {
  const decimals = decimalsOf(currency);
  const write = (value: number, places: number) => withoutDirectionMarks(formatNumber(value, reader, { minimumFractionDigits: places, maximumFractionDigits: places }));
  const text = amount === null ? '–' : write(amount, decimals);
  /* Arabic digits are not of one width in the font. What stands after the point then gets a box of its own, and 3 is the widest digit. */
  const isApart = digits !== undefined && reader.language === 'ar' && reader.digits === 'arab';
  const cut = isApart ? text.indexOf('٫') : -1;
  const last = write(0.333, MOST).slice(1);
  return {
    text: cut < 0 ? text : text.slice(0, cut),
    after: isApart ? { text: cut < 0 ? '' : text.slice(cut), room: last } : undefined,
    /* The same name as in formatMoney, without the amount before it. */
    name: withoutDirectionMarks(formatMoney(0, currency, reader)).replace(/^\S+\s/, ''),
    /** What is copied: `1250.50`, for a sheet or another field. */
    plain: amount === null ? '' : amount.toFixed(decimals),
    room: digits === undefined ? undefined : write(-Number('3'.repeat(digits)), 0) + last,
    /* The last digits, and with no decimals the point too. */
    rest: digits === undefined || isApart ? undefined : last.slice(decimals && 1 + decimals),
  };
};

/** Puts the plain amount on the clipboard when what is marked lies inside this one amount. */
export const copyPlain = (box: HTMLElement, plain: string, data: DataTransfer | null): boolean => {
  const marked = getSelection();
  if (!plain || !data || !marked?.rangeCount || !box.contains(marked.getRangeAt(0).commonAncestorContainer)) return false;
  data.setData('text/plain', plain);
  return true;
};

/** The element for the cell of a grid that is not made with React. Every amount of the column gets the same `digits`. */
export const moneyElement = (value: Amount, reader: Reader, { digits = 7 }: { digits?: number | undefined } = {}): HTMLElement => {
  const { text, after, name, plain, room, rest } = partsOf(value, reader, digits);
  const box = document.createElement('span');
  box.className = 'lz-money';
  const [amount, seen, place, currency] = [document.createElement('bdi'), document.createElement('span'), document.createElement('span'), document.createElement('bdi')];
  amount.className = 'lz-num';
  amount.dir = 'ltr';
  if (room) amount.dataset['room'] = room;
  if (rest) seen.dataset['rest'] = rest;
  seen.textContent = text;
  currency.textContent = name;
  place.append(currency);
  amount.append(seen);
  if (after) {
    const part = document.createElement('span');
    part.dataset['room'] = after.room;
    part.textContent = after.text;
    amount.append(part);
  }
  box.append(amount, ' ', place);
  box.addEventListener('copy', event => { if (copyPlain(box, plain, event.clipboardData)) event.preventDefault(); });
  return box;
};

/** One sum for each currency, in the order in which they first appear. Amounts of different currencies are never added, and unknown ones are left out. */
export const sumByCurrency = (amounts: readonly Amount[]): { amount: number; currency: string }[] => {
  const sums = new Map<string, number>();
  for (const { amount, currency } of amounts) if (amount !== null) sums.set(currency, (sums.get(currency) ?? 0) + Math.round(amount * 10 ** decimalsOf(currency)));
  /* Added in the smallest unit, because 0.1 + 0.2 is not 0.3 in a browser. */
  return [...sums].map(([currency, sum]) => ({ currency, amount: sum / 10 ** decimalsOf(currency) }));
};
