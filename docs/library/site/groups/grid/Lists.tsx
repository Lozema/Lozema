/** @jsxImportSource react */
/* What stands around the lists of these pages: search, columns, cards, the file, the chosen rows. An application writes the same around its own list. */
import { pagersInArabic } from '@lozema/bridge/pager-digits';
import { arrangeColumns, arrangedColumns, cardsOf, hearRowMenu, shownRows, readInOrder, tellProblem, widenColumn, type RowPress } from '@lozema/bridge/list-parts';
import { formatNumber } from '@lozema/core';
import { Button, EmptyState, Field, FilterBar, Select, showToast, Skeleton, useReader, type MenuAction } from '@lozema/react';
import { ChosenBar, ChosenProblems, ColumnChooser, ExportButton, RowMenu, ViewSwitch, type ChosenProblem } from '@lozema/react/grid-panels';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Values } from '../../samples';
import type { Account } from './accounts';
import type { AccountsGrid, CategoriesGrid, Category, Filters, OrdersGrid, Product, ProductsGrid, Words } from './grids';
import { ordersOf, playServer, type Order, type State, type Status } from './server';

const NO_FILTERS: Filters = { q: '', status: null };
const statusItems = (t: Words) => [['new', t('جديد', 'New')], ['sent', t('مشحون', 'Shipped')], ['late', t('متأخر', 'Late')], ['done', t('مكتمل', 'Completed')]].map(([value, text]) => ({ value: value!, text: text! }));
/** As with an account: how the person arranged the list is still there when the list is made again. */
const kept = { content: null as string | null };

/** The columns, the cards and the file of a list. */
function Look({ list, cards: start, t }: { list: OrdersGrid; cards: boolean; t: Words }) {
  const [columns, setColumns] = useState(() => arrangedColumns(list));
  const [hasCards, setCards] = useState(start || list.wantsCards);
  const cards = useRef<ReturnType<typeof cardsOf>>(null);
  const show = (isOn: boolean) => { (cards.current ??= cardsOf(list, { title: 'code', selection: list.selection })).show(isOn); };
  const open = useEffectEvent(() => { if (hasCards && !list.isPhone) show(true); });
  useEffect(() => {
    tellProblem(list);
    readInOrder(list);
    open();
  }, [list]);
  const drawn = () => { setColumns(arrangedColumns(list)); cards.current?.draw(); };
  return (
    <>
      {list.isPhone ? null : (
        <>
          <ColumnChooser iconOnly columns={columns} canPin={!hasCards} onChange={next => { arrangeColumns(list, next); drawn(); }} onUsual={() => { list.usualColumns(); drawn(); }}
            onWidth={hasCards ? undefined : (id, step) => widenColumn(list, id, step)} />
          <ViewSwitch value={hasCards ? 'cards' : 'table'} onChange={view => { const isOn = view === 'cards'; list.keepCards(isOn); setCards(isOn); show(isOn); }} />
        </>
      )}
      <ExportButton iconOnly props={() => {
        const shown = shownRows(list);
        return {
          rows: { ...(list.selection ? { chosen: list.selection.getSelectedKeys().length } : {}), ...(shown.page.take ? { page: shown.page.count } : {}), all: list.total },
          columns: arrangedColumns(list), shown: shown.columns, canTotal: true, most: 20_000,
          onExport: async choice => { await new Promise(done => setTimeout(done, 600)); showToast(t(`يصنع الخادم ملف ${choice.format} بعدد أعمدة ${choice.columns.length}`, `The server would now make a ${choice.format} file with ${choice.columns.length} columns`)); },
        };
      }} />
    </>
  );
}

/** What can be done with the chosen orders, or with the one under a right press. */
function Chosen({ list, chosen: { count, onPage }, t }: { list: OrdersGrid; chosen: { count: number; onPage: number }; t: Words }) {
  const [problems, setProblems] = useState<ChosenProblem[]>([]);
  const [progress, setProgress] = useState<{ done: number; of: number } | null>(null);
  const [pressed, setPressed] = useState<RowPress<Order> | null>(null);
  useEffect(() => hearRowMenu<Order>(list, setPressed), [list]);
  const send = async (ids: readonly string[]) => {
    const steps = Math.min(ids.length, 20);
    for (let step = 0; step < steps; step += 1) {
      setProgress({ done: Math.round((ids.length * step) / steps), of: ids.length });
      await new Promise(done => setTimeout(done, 60));
    }
    setProgress(null);
    /* The played server refuses every seventh order, but at most five. */
    const refused = ids.filter(id => Number(id) % 7 === 0).slice(0, 5);
    setProblems(refused.map(id => ({ id, name: `LZ-${id}`, message: t('لم يُدفع بعد.', 'It is not paid yet.') })));
    showToast(t(`شُحن ${ids.length - refused.length} طلبًا`, `${ids.length - refused.length} orders shipped`));
    list.chooseNone();
  };
  return (
    <>
      {list.selection ? (
        <ChosenBar count={count} scope={count === list.total ? 'all' : count > onPage ? 'several' : 'page'} total={list.total} onAll={list.total <= 1000 ? () => void list.chooseAll() : undefined} onNone={() => list.chooseNone()} progress={progress}>
          <Button onClick={() => void send(list.selection!.getSelectedKeys())}>{t('شحن', 'Ship')}</Button>
        </ChosenBar>
      ) : null}
      <ChosenProblems problems={problems} onClose={() => setProblems([])} />
      {pressed ? (
        <RowMenu key={pressed.row.id} label={pressed.row.code} at={pressed.at} onClose={isDone => { setPressed(null); if (isDone) pressed.back(); }} items={[
          { text: t('شحن', 'Ship'), onSelect: () => void send([String(pressed.row.id)]) },
          { text: t('نسخ الرقم', 'Copy the number'), icon: 'copy', onSelect: () => showToast(pressed.row.code) },
        ]} />
      ) : null}
    </>
  );
}

/** The files of the lists need the framework, which stands only in the frame of an example. */
const framework = () => import('./grids');

/** A list of orders with everything around it. `values` are the controls of its page. */
export function Orders({ t, values, isEndless = false }: { t: Words; values: Values; isEndless?: boolean }) {
  /* Another choice makes another list. */
  return <OrdersList key={useReader().digits + JSON.stringify(values)} t={t} values={values} isEndless={isEndless} />;
}
function OrdersList({ t, values, isEndless }: { t: Words; values: Values; isEndless: boolean }) {
  const place = useRef<HTMLDivElement>(null);
  const reader = useReader();
  const [list, setList] = useState<OrdersGrid | null>(null);
  /* The rows are there a moment before the page is drawn again, and a person can already type. */
  const made = useRef<OrdersGrid | null>(null);
  const [filters, setFilters] = useState<Filters>(values['state'] === 'noResults' ? { ...NO_FILTERS, q: 'XYZ' } : NO_FILTERS);
  const [chosen, setChosen] = useState({ count: 0, onPage: 0 });
  const [isEmpty, setEmpty] = useState(false);
  const start = useEffectEvent((lists: typeof import('./grids'), element: HTMLElement) => {
    lists.pagerWords(t);
    /* The rows of a table have a density of their own, for the whole page. */
    document.documentElement.dataset['gridDensity'] = String(values['density'] ?? 'compact');
    /* The list tells it with the numbers that it writes itself, as the server of an application does. */
    document.documentElement.dataset['digits'] = reader.digits;
    const orders = ordersOf(Number(values['rows'] ?? 200), reader.language);
    const state = values['state'] as State | 'noResults' | undefined ?? 'ready';
    const stop = playServer(orders, state === 'noResults' ? 'ready' : state);
    const grid = new lists.OrdersGrid({
      element, t, reader, filters, isEndless, local: values['data'] === 'local' ? (state === 'empty' ? [] : orders) : undefined,
      hasBoxes: Boolean(values['boxes']), hasDetails: Boolean(values['details']), isGrouped: Boolean(values['groups']), hasKeys: Boolean(values['cells']), totals: (values['totals'] ?? 'none') as 'none', hasSummaries: Boolean(values['summaries']), hasTitles: Boolean(values['titles']),
      layout: { content: kept.content, keep: content => { kept.content = content; } }, onChosen: setChosen,
    });
    grid.view.onDataLoaded.subscribe(() => setEmpty(grid.view.getPagingInfo().totalCount === 0));
    if (reader.language === 'ar' && reader.digits === 'arab') pagersInArabic(element);
    made.current = grid;
    setList(grid);
    return () => { grid.destroy(); stop(); };
  });
  useEffect(() => {
    let end: (() => void) | null = null;
    let isGone = false;
    const box = place.current!.appendChild(document.createElement('div'));
    void framework().then(lists => { if (!isGone) end = start(lists, box); });
    return () => { isGone = true; end?.(); box.remove(); };
  }, []);
  const change = (part: Partial<Filters>) => {
    const next = { ...filters, ...part };
    setFilters(next);
    made.current?.filterBy(next);
  };
  const isFiltered = Boolean(filters.q || filters.status);
  return (
    <div className="grid-demo">
      <h1 className="lz-sr">{t('الطلبات', 'Orders')}</h1>
      <FilterBar search={filters.q} placeholder={t('رقم الطلب أو العميل أو المدينة', 'Order, customer or city')} count={filters.status ? 1 : 0} onSearch={q => change({ q })} onClear={() => change(NO_FILTERS)}
        tools={list ? <Look list={list} cards={Boolean(values['cards'])} t={t} /> : null}>
        <Field label={t('الحالة', 'Status')}><Select value={filters.status} placeholder={t('الكل', 'All')} items={statusItems(t)} onChange={status => change({ status: status as Status | null })} /></Field>
      </FilterBar>
      {list ? <Chosen list={list} chosen={chosen} t={t} /> : <Skeleton shape="list" />}
      {isEmpty ? <EmptyState kind={isFiltered ? 'noResults' : 'noData'} action={isFiltered ? <Button onClick={() => change(NO_FILTERS)}>{t('مسح البحث', 'Clear the search')}</Button> : undefined} /> : null}
      <div ref={place} className="grid-demo-list" hidden={isEmpty} />
    </div>
  );
}

/** Makes a list of the framework in a place of its own, and ends it with the page. */
function useList<List extends { destroy: () => void }>(make: (made: typeof import('./grids'), element: HTMLElement) => List) {
  const place = useRef<HTMLDivElement>(null);
  const start = useEffectEvent(make);
  useEffect(() => {
    let list: List | null = null;
    let isGone = false;
    const box = place.current!.appendChild(document.createElement('div'));
    void framework().then(made => { if (!isGone) list = start(made, box); });
    return () => { isGone = true; list?.destroy(); box.remove(); };
  }, []);
  return place;
}

const productsOf = (t: Words): Product[] => [t('مصباح مكتب', 'Desk lamp'), t('كرسي قابل للطي', 'Folding chair'), t('رف خشبي', 'Wooden shelf'), t('سجادة', 'Carpet'), t('طاولة جانبية', 'Side table'), t('خزانة ملابس', 'Wardrobe')].map((name, at) => ({ id: at + 1, code: `LZ-${at + 101}`, name, price: 120 + at * 85.5, stock: at * 7, status: at % 3 === 2 ? 'draft' : 'active', date: `2026-12-${String(at + 10)}` }));

/* Another choice makes another list. */
export const Prices = (props: { t: Words; values: Values }) => <PricesList key={useReader().digits + JSON.stringify(props.values)} {...props} />;
function PricesList({ t, values }: { t: Words; values: Values }) {
  const reader = useReader();
  const place = useList<ProductsGrid>((made, element) => new made.ProductsGrid({ element, t, reader, products: productsOf(t), isLocked: Boolean(values['locked']), hasFailure: values['answer'] === 'failure' }));
  return <div className="grid-demo"><h1 className="lz-sr">{t('المنتجات', 'Products')}</h1><div ref={place} className="grid-demo-list" /></div>;
}

const categoriesOf = (t: Words): Category[] => [
  { id: 1, name: t('الأثاث', 'Furniture'), products: 214 },
  { id: 2, parent: 1, name: t('المكاتب', 'Desks'), products: 86 },
  { id: 3, parent: 2, name: t('مكاتب قابلة للرفع', 'Standing desks'), products: 31 },
  { id: 4, parent: 2, name: t('مكاتب الأطفال', 'Desks for children'), products: 55 },
  { id: 5, parent: 1, name: t('الكراسي', 'Chairs'), products: 128 },
  { id: 6, name: t('الإضاءة', 'Lighting'), products: 97 },
  { id: 7, parent: 6, name: t('مصابيح المكتب', 'Desk lamps'), products: 42 },
  { id: 8, parent: 6, name: t('مصابيح السقف', 'Ceiling lamps'), products: 55 },
  { id: 9, name: t('السجاد', 'Carpets'), products: 18 },
];
export const Categories = (props: { t: Words; values: Values }) => {
  const key = useReader().digits + JSON.stringify(props.values);
  return props.values['data'] === 'server' ? <AccountsList key={key} {...props} /> : <CategoriesList key={key} {...props} />;
};
function CategoriesList({ t, values }: { t: Words; values: Values }) {
  const reader = useReader();
  const list = useRef<CategoriesGrid | null>(null);
  const place = useList<CategoriesGrid>((made, element) => list.current = new made.CategoriesGrid({ element, t, reader, categories: categoriesOf(t), isClosed: Boolean(values['closed']), hasKeys: Boolean(values['cells']) }));
  const [q, setQ] = useState('');
  const search = (text: string) => { setQ(text); list.current?.held.show(text); };
  return <div className="grid-demo"><h1 className="lz-sr">{t('التصنيفات', 'Categories')}</h1>
    <FilterBar search={q} placeholder={t('اسم التصنيف', 'Name of the category')} count={0} onSearch={search} onClear={() => search('')} />
    <div ref={place} className="grid-demo-list" /></div>;
}
function AccountsList({ t, values }: { t: Words; values: Values }) {
  const reader = useReader();
  const list = useRef<AccountsGrid | null>(null);
  const [q, setQ] = useState('');
  const [counts, setCounts] = useState<{ shown: number; found: number } | null>(null);
  const [chosen, setChosen] = useState(0);
  const [pressed, setPressed] = useState<(RowPress<Account> & { items: MenuAction[] }) | null>(null);
  const place = useList<AccountsGrid>((made, element) => {
    const grid = new made.AccountsGrid({ element, t, reader, hasKeys: Boolean(values['cells']), hasBoxes: Boolean(values['boxes']), onChosen: setChosen });
    hearRowMenu<Account>(grid, press => { const items = grid.tree.menuOf(press.row); if (items.length) setPressed({ ...press, items }); });
    return list.current = grid;
  });
  const search = async (text: string) => { setQ(text); setCounts(await list.current?.tree.find(text) ?? null); };
  const close = (isDone: boolean) => { if (isDone) pressed?.back(); setPressed(null); };
  return <div className="grid-demo"><h1 className="lz-sr">{t('الحسابات', 'Accounts')}</h1>
    <FilterBar search={q} placeholder={t('رقم الحساب، مثل 5-4-3', 'Number of the account, such as 5-4-3')} count={0} onSearch={text => void search(text)} onClear={() => void search('')}
      result={q && counts ? t(`المعروض ${formatNumber(counts.shown, reader)} من ${formatNumber(counts.found, reader)}`, `${formatNumber(counts.shown, reader)} of ${formatNumber(counts.found, reader)} shown`) : chosen ? t(`المختار: ${formatNumber(chosen, reader)}`, `Chosen: ${formatNumber(chosen, reader)}`) : undefined}
      tools={<Button onClick={() => list.current?.tree.closeAll()}>{t('إغلاق الكل', 'Close all')}</Button>} />
    <div ref={place} className="grid-demo-list" />
    {pressed ? <RowMenu label={t(`إجراءات ${pressed.row.name}`, `Actions of ${pressed.row.name}`)} items={pressed.items} at={pressed.at} onClose={close} /> : null}
  </div>;
}
