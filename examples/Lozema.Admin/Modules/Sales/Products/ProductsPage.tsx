/** @jsxImportSource react */
import { formatDate, formatMoney, formatNumber, formatPercent } from '@lozema/core';
import { Button, Callout, ConfirmDialog, Field, Icon, MenuButton, Select, showToast, SidePanel, TextInput, Toasts } from '@lozema/react';
import { gridPageInit, stringFormat, type ListResponse, type RetrieveResponse, type ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ExportMenu } from '../../Shared/ExportMenu.tsx';
import { ask, inPage, momentText, pageData, reader, say } from '../../Shared/page.tsx';
import { categoryOf, ProductsGrid, StockText } from './ProductsGrid.tsx';
import { StatusBadge } from './StatusBadge.tsx';
import { CURRENCY, inParts, nameIn, NO_FILTERS, readFilters, undoOf, writeFilters, type Category, type Failure, type Filters, type PageData, type Product, type StatusChange } from './products.ts';

interface Changed extends ServiceResponse { Changed: StatusChange[]; Failed: Failure[] }
interface Deleted extends ServiceResponse { Deleted: number[]; Failed: Failure[] }
const TYPING_MS = 300;
const page = pageData<PageData>();
const initial = readFilters(location.search, page);
/** Set by React below. The grid of the framework calls them. */
const heard: { open?: (product: Product) => void; select?: (count: number) => void } = {};
const grid = new ProductsGrid({ element: '#products', page, filters: initial, onOpen: product => heard.open?.(product), onSelect: count => heard.select?.(count) });
gridPageInit(grid);
const number = (value: number) => <span className="lz-num">{formatNumber(value, reader)}</span>;
const counted = (key: string, count: number) => stringFormat(say(`Site.Products.${key}`), formatNumber(count, reader));

function ProductPanel({ id, onClose }: { id: number; onClose: () => void }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => {
    let isHere = true;
    ask<RetrieveResponse<Product>>('Sales/Product/Retrieve', { EntityId: id }).then(({ Entity }) => { if (isHere) setProduct(Entity!); }, (error: Error) => { if (isHere) setProblem(error.message); });
    return () => { isHere = false; };
  }, [id]);
  const facts: [string, ReactNode][] = product ? [
    ['Code', <span key="code" className="lz-num" dir="ltr">{product.Code}</span>],
    ['ArabicName', <bdi key="ar" lang="ar">{product.ArabicName}</bdi>],
    ['EnglishName', product.EnglishName ? <bdi key="en" lang="en">{product.EnglishName}</bdi> : null],
    ['CategoryId', <bdi key="category">{categoryOf(product)}</bdi>],
    ['Status', <StatusBadge key="status" page={page} status={product.Status} />],
    ['Price', <span key="price" className="lz-num">{formatMoney(product.Price, CURRENCY, reader)}</span>],
    ['Cost', product.Cost === undefined ? null : <span key="cost" className="lz-num">{formatMoney(product.Cost, CURRENCY, reader)}</span>],
    ['TaxRate', product.TaxRate ? <span key="tax" className="lz-num">{formatPercent(product.TaxRate / 100, reader)}</span> : say('Site.Products.Exempt')],
    ['Stock', <StockText key="stock" page={page} product={product} />],
    ['LowStockLimit', product.LowStockLimit === undefined ? null : number(product.LowStockLimit)],
    ['AvailableSince', product.AvailableSince ? <span key="since" className="lz-num">{formatDate(product.AvailableSince.slice(0, 10), reader)}</span> : null],
    ['Note', product.Note ? <bdi key="note">{product.Note}</bdi> : null],
    ['LastChanged', <span key="changed"><span className="lz-num lz-ltr">{momentText(product.LastChanged)}</span>{product.LastChangedBy ? <> · <bdi>{product.LastChangedBy}</bdi></> : null}</span>],
  ] : [];
  return (
    <SidePanel open title={product ? nameIn(reader.language, product) : say('Site.Products.Product')} onClose={onClose}
      footer={page.MayEdit ? <a className="lz-btn lz-btn-main" href={`products/${id}`}>{say('Site.Products.Edit')}</a> : undefined}>
      {problem ? <Callout tone="danger" title={problem} announce /> : null}
      <dl className="host-facts">{facts.filter(([, value]) => value !== null).map(([field, value]) => <div key={field}><dt>{say(`Db.Sales.Product.${field}`)}</dt><dd>{value}</dd></div>)}</dl>
    </SidePanel>
  );
}

/** The products that the server refused, each with its reason. */
function Failures({ failed, onClose }: { failed: readonly Failure[]; onClose: () => void }) {
  return (
    <Callout tone="danger" title={counted('Refused', failed.length)} onClose={onClose} announce>
      <ul>{failed.map(one => <li key={one.ProductId}><bdi>{nameIn(reader.language, one) || one.ProductId}</bdi>: {one.Message}</li>)}</ul>
    </Callout>
  );
}

function ProductsTop({ categories }: { categories: readonly Category[] }) {
  const [filters, setFilters] = useState(initial);
  const [count, setCount] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);
  const [failed, setFailed] = useState<Failure[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const [isAsking, setAsking] = useState(false);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    heard.open = product => setOpened(product.ProductId);
    heard.select = setCount;
    return () => clearTimeout(typing.current);
  }, []);
  const change = (part: Partial<Filters>, wait = 0) => {
    const next = { ...filters, ...part };
    setFilters(next);
    clearTimeout(typing.current);
    typing.current = setTimeout(() => { history.replaceState(null, '', location.pathname + writeFilters(next)); grid.filterBy(next); }, wait);
  };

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
  const list = (texts: Record<string, string>) => Object.entries(texts).map(([value, text]) => ({ value, text }));

  return (
    <>
      <search className="host-filters">
        <Field label={say('Site.Products.Search')}><TextInput type="search" start={<Icon name="search" />} placeholder={say('Site.Products.SearchHint')} value={filters.q} onChange={q => change({ q }, TYPING_MS)} /></Field>
        <Field label={say('Db.Sales.Product.CategoryId')}><Select items={categories.map(one => ({ value: String(one.CategoryId), text: nameIn(reader.language, one) }))} value={filters.category} placeholder={say('Site.Products.AllCategories')} onChange={category => change({ category })} /></Field>
        <Field label={say('Db.Sales.Product.Status')}><Select items={list(page.Statuses)} value={filters.status} placeholder={say('Site.Products.AllStatuses')} onChange={status => change({ status })} /></Field>
        <Field label={say('Site.Products.Stock')}><Select items={list(page.StockStates)} value={filters.stock} placeholder={say('Site.Products.AllStock')} onChange={stock => change({ stock })} /></Field>
        <div className="host-filter-ends">
          {writeFilters(filters) ? <Button variant="quiet" onClick={() => change(NO_FILTERS)}>{say('Site.Products.Clear')}</Button> : null}
          <ExportMenu service="Sales/Product/Export" request={() => grid.exportRequest()} />
          {page.MayEdit && page.MayPrice ? <a className="lz-btn lz-btn-main" href="products/new"><Icon name="plus" />{say('Site.Products.Add')}</a> : null}
        </div>
      </search>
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
      {opened === null ? null : <ProductPanel key={opened} id={opened} onClose={() => setOpened(null)} />}
      <ConfirmDialog open={isAsking} danger title={counted('DeleteQuestion', count)} confirmText={say('Site.Products.Delete')} cancelText={say('Site.Products.Keep')} onCancel={() => setAsking(false)} onConfirm={remove}>
        {say('Site.Products.DeleteMeaning')}
      </ConfirmDialog>
      <Toasts />
    </>
  );
}

const { Entities: categories = [] } = await ask<ListResponse<Category>>('Sales/Category/List', { Sort: [reader.language === 'en' ? 'EnglishName' : 'ArabicName'] });
createRoot(document.getElementById('filters')!).render(inPage(<ProductsTop categories={categories} />));
