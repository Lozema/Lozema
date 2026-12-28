/** @jsxImportSource react */
import { MarkToggle } from '@lozema/react/record-marks';
import { ask } from '../../Shared/page.tsx';
import type { Product } from './products.ts';
import { hasMark } from './rowMarks.tsx';

const KINDS = ['favorite', 'flag'] as const;

/** The star and the flag of the reader on one product, beside the list and on its page. */
export default function ProductMarks({ product, onChange }: { product: Product; onChange: (change: (now: Product) => Product) => void }) {
  const mark = async (kind: (typeof KINDS)[number], on: boolean) => {
    await ask('Marks/RecordMark/Set', { Subject: 'product', Id: product.ProductId, Kind: kind, On: on });
    /* Both can be pressed one right after the other, so each changes what is there when it is kept. */
    onChange(now => ({ ...now, Marks: KINDS.filter(each => (each === kind ? on : hasMark(now, each))).join(',') }));
  };
  return <div className="host-line">{KINDS.map(kind => <MarkToggle key={kind} kind={kind} on={hasMark(product, kind)} onChange={on => mark(kind, on)} />)}</div>;
}
