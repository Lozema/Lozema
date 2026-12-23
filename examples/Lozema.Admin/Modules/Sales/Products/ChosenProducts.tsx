/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { Button, Callout, ConfirmDialog, MenuButton, showToast } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { ask, reader, say } from '../../Shared/page.tsx';
import type { ProductsGrid } from './ProductsGrid.tsx';
import { inParts, nameIn, undoOf, type Failure, type PageData, type StatusChange } from './products.ts';

interface Changed extends ServiceResponse { Changed: StatusChange[]; Failed: Failure[] }
interface Deleted extends ServiceResponse { Deleted: number[]; Failed: Failure[] }
const counted = (key: string, count: number) => stringFormat(say(`Site.Products.${key}`), formatNumber(count, reader));

/** The products that the server refused, each with its reason. */
function Failures({ failed, onClose }: { failed: readonly Failure[]; onClose: () => void }) {
  return (
    <Callout tone="danger" title={counted('Refused', failed.length)} onClose={onClose} announce>
      <ul>{failed.map(one => <li key={one.ProductId}><bdi>{nameIn(reader.language, one) || one.ProductId}</bdi>: {one.Message}</li>)}</ul>
    </Callout>
  );
}

/** What can be done with the chosen products, and what came of it. */
export default function ChosenProducts({ page, grid, count }: { page: PageData; grid: ProductsGrid; count: number }) {
  const [failed, setFailed] = useState<Failure[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const [isAsking, setAsking] = useState(false);

  /* When a later part fails, the parts before it are saved. So what was done is always told. */
  const setStatus = async (changes: StatusChange[], isUndo = false) => {
    setBusy(true);
    setProblem(null);
    const done: StatusChange[] = [];
    const refused: Failure[] = [];
    try {
      for (const part of inParts(changes)) {
        const answer = await ask<Changed>('Sales/Product/SetStatus', { Changes: part });
        done.push(...answer.Changed);
        refused.push(...answer.Failed);
      }
    } catch (error) {
      setProblem((error as Error).message);
    }
    setFailed(refused);
    setBusy(false);
    grid.chooseNone();
    if (done.length) showToast(counted('Changed', done.length), isUndo ? {} : { action: { text: say('Site.Orders.Undo'), run: () => void setStatus(undoOf(done), true) } });
    else if (!refused.length) showToast(say('Site.Products.NothingChanged'), { tone: 'info' });
  };
  const remove = async () => {
    const gone: number[] = [];
    const refused: Failure[] = [];
    try {
      for (const part of inParts(grid.chosen)) {
        const answer = await ask<Deleted>('Sales/Product/Delete', { ProductIds: part });
        gone.push(...answer.Deleted);
        refused.push(...answer.Failed);
      }
    } finally {
      setFailed(refused);
      if (gone.length) showToast(counted('Deleted', gone.length));
      grid.chooseNone();
    }
    setAsking(false);
  };

  return (
    <>
      {count ? (
        <section className="host-chosen" aria-label={counted('Chosen', count)}>
          <strong>{counted('Chosen', count)}</strong>
          {page.MayEdit ? <MenuButton label={say('Site.Products.SetStatus')} disabled={isBusy} items={Object.entries(page.Statuses).map(([status, text]) => ({ text, onSelect: () => void setStatus(grid.chosen.map(id => ({ ProductId: id, Status: status }))) }))} /> : null}
          {page.MayDelete ? <Button variant="danger" disabled={isBusy} onClick={() => setAsking(true)}>{say('Site.Products.Delete')}</Button> : null}
          <Button variant="quiet" onClick={() => grid.chooseNone()}>{say('Site.Products.ChooseNone')}</Button>
        </section>
      ) : null}
      {problem ? <Callout tone="danger" title={problem} onClose={() => setProblem(null)} announce /> : null}
      {failed.length ? <Failures failed={failed} onClose={() => setFailed([])} /> : null}
      <ConfirmDialog open={isAsking} danger title={counted('DeleteQuestion', count)} confirmText={say('Site.Products.Delete')} cancelText={say('Site.Products.Keep')} onCancel={() => setAsking(false)} onConfirm={remove}>
        {say('Site.Products.DeleteMeaning')}
      </ConfirmDialog>
    </>
  );
}
