/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { Button, Callout, EmptyState, ErrorSummary, Field, FormSection, Icon, IconButton, NumberInput, SaveBar } from '@lozema/react';
import type { PickerColumn, RecordPickerProps } from '@lozema/react/record-picker';
import { SmartForm, useSmartForm, type FormValues } from '@lozema/react/smart-form';
import { stringFormat, type ListResponse, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useState } from 'react';
import { flushSync } from 'react-dom';
import { trimmed } from '../../Shared/forms.ts';
import { ask, pageData, reader, Refusal, say } from '../../Shared/page.tsx';
import { draftSums, withChosen, type DraftLine } from './drafts.ts';
import { CURRENCY, type DraftData } from './orders.ts';
import { nameIn, type Product } from '../Products/products.ts';

const RecordPicker = lazy(async () => ({ default: (await import('@lozema/react/record-picker')).RecordPicker<Product | DraftLine> }));
const page = pageData<DraftData>();
const description = page.Form;
const text = (key: string) => say(`Site.Orders.${key}`);
const refusal = (key: string, ...parts: unknown[]) => stringFormat(say(`Site.Sales.${key}`), ...parts);
const money = (amount: number) => <span className="lz-num">{formatMoney(amount, CURRENCY, reader)}</span>;
const name = (one: Product | DraftLine) => nameIn(reader.language, one);
interface Wrong { fieldId?: string | undefined; message: string }
const quantityId = (product: number) => `quantity-${product}`;
/** As the server has it. */
const MOST_LINES = 100;

const COLUMNS: PickerColumn<Product | DraftLine>[] = [
  { id: 'name', title: text('Product'), show: one => <bdi>{name(one)}</bdi> },
  { id: 'available', title: say('Db.Sales.Product.Available'), show: one => <bdi className="lz-num">{formatNumber(one.Available, reader)}</bdi>, atEnd: true },
  { id: 'price', title: say('Db.Sales.Product.Price'), show: one => money(one.Price), atEnd: true },
];
/** What can be sold now. A stopped product that is in the draft already stays chosen. */
const loadProducts: RecordPickerProps<Product | DraftLine>['onLoad'] = async ({ search, skip, take }) => {
  const { Entities = [], TotalCount = 0 } = await ask<ListResponse<Product>>('Sales/Product/List', { ContainsText: search, Skip: skip, Take: take, EqualityFilter: { Status: 'active' }, Sort: [reader.language === 'en' ? 'EnglishName' : 'ArabicName'] });
  return { records: Entities, total: TotalCount };
};

/* A try that is repeated carries the same number, so the same draft is never made twice. */
const requests = new Map<string, string>();
const requestFor = (content: string): string => { if (!requests.has(content)) requests.set(content, crypto.randomUUID()); return requests.get(content)!; };

/** The customer, the payment and the amounts come from `OrderDraftForm` in C#. The products are a table of their own. */
export default function DraftEditor({ initial, initialLines, version, hasDeleted }: { initial: FormValues; initialLines: DraftLine[]; version: number | undefined; hasDeleted: boolean }) {
  const form = useSmartForm(description, initial, { isNew: !page.OrderId, id: 'order' });
  const [lines, setLines] = useState(initialLines);
  /** Counts up to empty the quantities that hold something which is not a number. */
  const [edition, setEdition] = useState(0);
  const [isChoosing, setChoosing] = useState(false);
  /** What is wrong with the products. The fields know their own errors. */
  const [errors, setErrors] = useState<Wrong[]>([]);
  const [isBusy, setBusy] = useState(false);
  const setLine = (id: number, Quantity: number | null) => setLines(now => now.map(line => (line.ProductId === id ? { ...line, Quantity } : line)));
  const errorOf = (id: string) => errors.find(error => error.fieldId === id)?.message;
  const discard = () => { form.reset(); setLines(initialLines); setEdition(count => count + 1); setErrors([]); };
  const amount = (field: string) => { const value = form.values[field]; return typeof value === 'number' ? value : null; };
  const sum = draftSums(lines, amount('Discount'), amount('Shipping'));

  const save = async () => {
    const wrong: Wrong[] = [
      ...(lines.length > 0 && lines.length <= MOST_LINES ? [] : [{ fieldId: 'Lines', message: refusal('InvalidDraftLines', MOST_LINES) }]),
      ...lines.filter(line => !line.Quantity).map(line => ({ fieldId: quantityId(line.ProductId), message: stringFormat(text('NoQuantity'), name(line)) })),
    ];
    const isTooMuch = (amount('Discount') ?? 0) > sum.net;
    setErrors(wrong);
    if (!form.check() || wrong.length || isTooMuch) return form.refuse(isTooMuch ? { Discount: say('Site.OrderMoney.InvalidDiscount') } : {});
    setBusy(true);
    try {
      const request = { OrderId: page.OrderId, Version: version, ...trimmed(form.values), Lines: lines.map(({ ProductId, Quantity }) => ({ ProductId, Quantity })) };
      const { OrderId } = await ask<ServiceResponse & { OrderId: number }>('Sales/Order/SaveDraft', { ...request, RequestId: requestFor(JSON.stringify(request)) });
      /* Nothing is unsaved any more, so leaving does not ask. */
      flushSync(discard);
      location.assign(new URL(page.OrderId ? `../${OrderId}` : String(OrderId), location.href));
    } catch (error) {
      const [field, { message }] = [error instanceof Refusal && error.field ? error.field : '', error as Error];
      if (field === 'Lines') setErrors([{ fieldId: 'Lines', message }]);
      form.refuse(field === 'Lines' ? {} : { [field in form.values ? field : '']: message });
      setBusy(false);
    }
  };

  return (
    <>
      <header className="host-record-head">
        <div>
          <h1>{page.OrderId ? <>{text('EditDraft')} <bdi className="lz-num">{page.OrderId}</bdi></> : text('Add')}</h1>
          <p>{text('DraftMeaning')}</p>
        </div>
      </header>
      {hasDeleted ? <Callout tone="warning" title={text('DeletedLines')} /> : null}
      <ErrorSummary errors={[...form.errors, ...errors]} attempt={form.attempt} />
      <div className="host-fields">
        <FormSection title={text('Order')}>
          <SmartForm {...form.props} names={['CustomerName', 'CustomerEmail', 'CustomerLanguage', 'Payment']} />
        </FormSection>
        <div className="host-card">
          <div className="host-card-head"><h2 id="lines">{say('Db.Sales.Order.Lines')}</h2><Button id="Lines" onClick={() => setChoosing(true)}><Icon name="plus" />{text('ChooseProducts')}</Button></div>
          {lines.length ? (
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a table wider than a phone must scroll with the keyboard
            <section className="host-scroll" aria-labelledby="lines" tabIndex={0}>
              <table className="host-changes">
                <thead><tr><th scope="col">{text('Product')}</th><th scope="col">{say('Db.Sales.OrderLine.Quantity')}</th><th scope="col">{say('Db.Sales.Product.Available')}</th><th scope="col">{say('Db.Sales.OrderLine.Price')}</th><th scope="col">{text('LineTotal')}</th><th scope="col"><span className="lz-sr">{stringFormat(text('Remove'), '')}</span></th></tr></thead>
                <tbody>
                  {lines.map(line => (
                    <tr key={line.ProductId}>
                      <th scope="row"><bdi>{name(line)}</bdi></th>
                      <td className="host-quantity">
                        <Field id={quantityId(line.ProductId)} label={<span className="lz-sr">{stringFormat(text('QuantityOf'), name(line))}</span>} error={errorOf(quantityId(line.ProductId))}
                          hint={(line.Quantity ?? 0) > line.Available ? stringFormat(text('OverAvailable'), formatNumber(line.Available, reader)) : undefined}>
                          <NumberInput key={edition} min={0} decimals={0} steps value={line.Quantity} onChange={(value, problem) => setLine(line.ProductId, problem ? null : value)} />
                        </Field>
                      </td>
                      <td><span className="lz-num">{formatNumber(line.Available, reader)}</span></td>
                      <td>{money(line.Price)}</td>
                      <td>{money(draftSums([line]).net)}</td>
                      <td><IconButton icon="trash" label={stringFormat(text('Remove'), name(line))} onClick={() => setLines(lines.filter(one => one !== line))} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : <EmptyState kind="noData" title={text('NoProducts')} text={text('NoProductsText')} level={3} />}
        </div>
        <FormSection title={say('Site.Refunds.DiscountAndShipping')}>
          <SmartForm {...form.props} names={['Discount', 'Shipping']} />
        </FormSection>
        <section className="host-card" aria-labelledby="summary">
          <h2 id="summary">{text('Summary')}</h2>
          <dl className="host-facts">
            <div><dt>{text('Subtotal')}</dt><dd>{money(sum.net)}</dd></div>
            {sum.discount ? <div><dt>{say('Db.Sales.Order.Discount')}</dt><dd>{money(-sum.discount)}</dd></div> : null}
            <div><dt>{text('Tax')}</dt><dd>{money(sum.tax)}</dd></div>
            {sum.shipping ? <div><dt>{say('Db.Sales.Order.Shipping')}</dt><dd>{money(sum.shipping)}</dd></div> : null}
            <div><dt>{say('Db.Sales.Order.Total')}</dt><dd><strong>{money(sum.total)}</strong></dd></div>
          </dl>
        </section>
      </div>
      <SaveBar dirty={form.dirty || JSON.stringify(lines) !== JSON.stringify(initialLines)} saving={isBusy} saveText={text('SaveDraft')} onSave={() => void save()} onDiscard={discard} />
      <Suspense>
        {isChoosing ? (
          <RecordPicker open title={text('ChooseProducts')} chosen={lines} keyOf={one => String(one.ProductId)} nameOf={name}
            columns={COLUMNS} onLoad={loadProducts}
            onChoose={chosen => { setLines(withChosen(lines, chosen)); setChoosing(false); }} onClose={() => setChoosing(false)} />
        ) : null}
      </Suspense>
    </>
  );
}
