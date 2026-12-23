/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { Button, Callout, ConfirmDialog, Icon, showToast, Toasts } from '@lozema/react';
import { serviceCall, stringFormat, type RetrieveResponse, type SaveResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { inPage, momentText, pageData, reader, say } from '../../Shared/page.tsx';
import { canCancel, CURRENCY, lineTotal, nextStep, STEPS, sums, type Order, type OrderLine, type PageData } from './orders.ts';

const page = pageData<PageData>();
const money = (amount: number) => <span className="lz-num">{formatMoney(amount, CURRENCY, reader)}</span>;
const NEXT: Record<string, string> = { packing: 'StartPacking', shipped: 'ConfirmShipping', done: 'ConfirmDelivery' };

async function read(): Promise<Order> {
  const { Entity } = await serviceCall<RetrieveResponse<Order>>({ service: 'Sales/Order/Retrieve', request: { EntityId: page.OrderId } });
  return Entity!;
}

function Steps({ status }: { status: string }) {
  const now = STEPS.indexOf(status);
  return (
    <ol className="host-steps">
      {STEPS.map((step, i) => {
        const isDone = i < now || (i === now && i === STEPS.length - 1);
        return (
          <li key={step} data-state={isDone ? 'done' : i === now ? 'now' : 'later'} aria-current={i === now ? 'step' : undefined}>
            <span className="host-step-mark lz-num">{isDone ? <Icon name="check" /> : formatNumber(i + 1, reader)}</span>
            <strong>{page.Statuses[step]}</strong>
            <small>{say(`Site.Orders.${isDone ? 'StepDone' : i === now ? 'StepNow' : 'StepLater'}`)}</small>
          </li>
        );
      })}
    </ol>
  );
}

/** A product without an English name has only the Arabic one. */
const productName = (line: OrderLine) => (reader.language === 'en' ? line.ProductEnglishName : null) ?? line.ProductArabicName ?? say('Site.Orders.DeletedProduct');

function OrderView({ initial }: { initial: Order }) {
  const [order, setOrder] = useState(initial);
  const [isAsking, setAsking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const next = nextStep(order.Status);
  const { net, tax, total } = sums(order);

  /* The version says which state of the order was seen, so two people cannot both take the same step. */
  const save = async (from: Order, status: string) => {
    await serviceCall<SaveResponse>({ service: 'Sales/Order/Update', request: { EntityId: from.OrderId, Entity: { Status: status, Version: from.Version } }, errorMode: 'none' });
    const saved = await read();
    setProblem(null);
    setOrder(saved);
    return saved;
  };
  const go = async (from: Order, status: string, isUndo = false) => {
    try {
      const saved = await save(from, status);
      showToast(stringFormat(say('Site.Orders.NowIs'), page.Statuses[saved.Status]), isUndo ? {} : { action: { text: say('Site.Orders.Undo'), run: () => void go(saved, from.Status, true) } });
    } catch (error) {
      setProblem((error as Error).message);
    }
  };

  return (
    <>
      <header className="host-record-head">
        <div>
          <h1>{say('Site.Orders.Order')} <bdi className="lz-num">{order.OrderId}</bdi></h1>
          <p><bdi>{order.CustomerName}</bdi> · <span className="lz-num lz-ltr">{momentText(order.OrderDate)}</span></p>
        </div>
        <div className="host-filter-ends">
          {page.MayCancel && canCancel(order.Status) ? <Button onClick={() => setAsking(true)}>{say('Site.Orders.Cancel')}</Button> : null}
          {page.MayChange && next ? <Button variant="main" onClick={() => go(order, next)}>{say(`Site.Orders.${NEXT[next]}`)}</Button> : null}
        </div>
      </header>
      {problem ? (
        <Callout tone="danger" title={say('Site.Orders.NotSaved')} announce actions={<Button size="sm" onClick={async () => { setOrder(await read()); setProblem(null); }}>{say('Site.Orders.Reload')}</Button>}>{problem}</Callout>
      ) : null}
      <section className="host-card">
        {order.Status === 'cancelled' ? <Callout tone="warning" title={say('Site.Orders.Cancelled')}>{say('Site.Orders.CancelledMeaning')}</Callout> : <Steps status={order.Status} />}
      </section>
      <div className="host-two">
        <section className="host-card" aria-labelledby="lines">
          <h2 id="lines">{say('Db.Sales.Order.Lines')}</h2>
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a table wider than a phone must scroll with the keyboard */}
          <div className="host-scroll" role="region" aria-labelledby="lines" tabIndex={0}>
            <table className="host-changes">
              <thead><tr><th scope="col">{say('Site.Orders.Product')}</th><th scope="col">{say('Db.Sales.OrderLine.Quantity')}</th><th scope="col">{say('Db.Sales.OrderLine.Price')}</th><th scope="col">{say('Site.Orders.LineTotal')}</th></tr></thead>
              <tbody>
                {(order.Lines ?? []).map(line => (
                  <tr key={line.OrderLineId}><th scope="row"><bdi>{productName(line)}</bdi></th><td><span className="lz-num">{formatNumber(line.Quantity, reader)}</span></td><td>{money(line.Price)}</td><td>{money(lineTotal(line))}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="host-card" aria-labelledby="summary">
          <h2 id="summary">{say('Site.Orders.Summary')}</h2>
          <dl className="host-facts">
            <div><dt>{say('Site.Orders.Subtotal')}</dt><dd>{money(net)}</dd></div>
            <div><dt>{say('Site.Orders.Tax')}</dt><dd>{money(tax)}</dd></div>
            <div><dt>{say('Db.Sales.Order.Total')}</dt><dd><strong>{money(total)}</strong></dd></div>
            <div><dt>{say('Db.Sales.Order.Payment')}</dt><dd>{page.Payments[order.Payment] ?? order.Payment}</dd></div>
          </dl>
        </section>
      </div>
      <ConfirmDialog open={isAsking} danger title={stringFormat(say('Site.Orders.CancelQuestion'), order.OrderId)} confirmText={say('Site.Orders.Cancel')} cancelText={say('Site.Orders.Keep')}
        onCancel={() => setAsking(false)} onConfirm={async () => { await save(order, 'cancelled'); setAsking(false); }}>
        {say('Site.Orders.CancelMeaning')}
      </ConfirmDialog>
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('order')!).render(inPage(<OrderView initial={await read()} />));
