/** @jsxImportSource react */
import { useReader } from '../index';
import { copyPlain, partsOf, sumByCurrency, type Amount } from './amounts';

export interface MoneyTextProps {
  /** `null` is not known, and is shown as a dash. */
  amount: number | null;
  /** The ISO code, such as SAR. It decides the decimals: 3 for KWD, 0 for JPY. */
  currency: string;
  /** For a column: keeps room for so many digits before the point and three after it, so that the points stand in one line. The same number for the whole column. */
  digits?: number | undefined;
}

/** An amount with its currency. In a column the points of different currencies stand below each other. */
export function MoneyText({ amount, currency, digits }: MoneyTextProps) {
  const { text, after, name, plain, room, rest } = partsOf({ amount, currency }, useReader(), digits);
  return (
    <span className="lz-money" onCopy={event => { if (copyPlain(event.currentTarget, plain, event.clipboardData)) event.preventDefault(); }}>
      <bdi className="lz-num" dir="ltr" data-room={room}><span data-rest={rest || undefined}>{text}</span>{after ? <span data-room={after.room}>{after.text}</span> : null}</bdi> <span><bdi>{name}</bdi></span>
    </span>
  );
}

export interface MoneyTotalsProps {
  /** The amounts to add. Each currency gets a sum of its own. For more than one page let the server add, and give its sums. */
  amounts: readonly Amount[];
  /** As in the column above. */
  digits?: number | undefined;
}

/** The sums below a column, one line for each currency. Different currencies are never added. */
export function MoneyTotals({ amounts, digits }: MoneyTotalsProps) {
  return <span className="lz-money-sums">{sumByCurrency(amounts).map(sum => <MoneyText key={sum.currency} {...sum} digits={digits} />)}</span>;
}
