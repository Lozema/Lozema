/** @jsxImportSource react */
import type { Reader } from '@lozema/core';
import { Component, lazy, Suspense, type ReactNode } from 'react';
import { ActivityFeed, Card, ItemList } from '../content/content';
import { shownAs } from '../description/shown';
import { TooNew } from '../description/TooNew';
import { Badge, Callout, Skeleton, useReader } from '../index';
import { drawnWith, monthIn, rowsIn } from './bodies';
import { readCard, type CardData, type FigureCard, type ReadCard } from './cards';

/* A dashboard has a few kinds only, so each of the large ones comes when a card needs it. */
const FigureBody = lazy(() => import('../charts/charts').then(({ KpiTile }) => ({ default: KpiTile })));
const ChartBody = lazy(() => import('../charts/charts').then(charts => ({ default: drawnWith(charts) })));
const TableBody = lazy(() => import('../simple-table/simple-table').then(({ SimpleTable }) => ({ default: rowsIn(SimpleTable) })));
const CalendarBody = lazy(() => import('../calendar-parts/calendar-parts').then(({ CalendarCard }) => ({ default: monthIn(CalendarCard) })));

const words = {
  ar: { fault: 'تعذّر عرض هذه البطاقة', place: 'وصفها غير صحيح عند:', broken: 'حدث خطأ أثناء رسمها. أعد تحميل الصفحة.', empty: 'لا يوجد شيء بعد.' },
  en: { fault: 'This card cannot be shown', place: 'Its description is wrong at:', broken: 'Something went wrong while it was drawn. Load the page again.', empty: 'There is nothing yet.' },
};

export interface ConfigurableCardProps {
  /** What the server sent, as it came: it is checked here. A fault is shown in this card, and the others stay. */
  card: unknown;
  /** The level of its heading, so that the headings of the page follow each other. */
  level?: 2 | 3 | 4 | undefined;
  /** Which addresses may be links, for a card whose author is not trusted. The others stay as text. Without it, all of the web, email and phone. */
  allows?: ((address: URL) => boolean) | undefined;
}

/** What goes wrong while it is drawn stays in the card. */
class Guard extends Component<{ instead: ReactNode; children: ReactNode }, { isBroken: boolean }> {
  override state = { isBroken: false };
  static getDerivedStateFromError() { return { isBroken: true }; }
  override render() { return this.state.isBroken ? this.props.instead : this.props.children; }
}

const numberText = ({ currency, decimals }: Pick<FigureCard, 'currency' | 'decimals'>, value: number, reader: Reader) => shownAs({ name: '', label: '', kind: 'number', currency: currency ?? null, decimals: decimals ?? null }, value, null, reader);

type Others = Exclude<CardData, { kind: 'figure' | 'calendar' }>;
function Body({ card }: { card: Others }) {
  const reader = useReader();
  const nothing = <p className="lz-muted">{words[reader.language].empty}</p>;
  switch (card.kind) {
    case 'list': return <ItemList items={card.items.map(({ tone, value, ...item }, at) => ({ ...item, id: String(at), value: value && tone ? <Badge tone={tone}>{value}</Badge> : value }))} empty={nothing} />;
    case 'timeline': return card.entries.length ? <ActivityFeed entries={card.entries.map((one, at) => ({ ...one, id: String(at) }))} /> : nothing;
    case 'table': return card.rows.length ? <TableBody card={card} /> : nothing;
    case 'chart': return card.categories.length ? <ChartBody card={card} format={value => numberText(card, value, reader)} /> : nothing;
  }
}

function Known({ card, level }: { card: CardData; level: NonNullable<ConfigurableCardProps['level']> }) {
  const reader = useReader();
  const { title, href } = card;
  const waiting = <Card title={title} level={level} loading>{null}</Card>;
  /* These two bring a frame of their own. */
  if (card.kind === 'figure') {
    const { value, change, better, note, trend } = card;
    return <Suspense fallback={waiting}><FigureBody label={title} value={numberText(card, value, reader)} change={change} better={better} note={note} trend={trend} href={href} /></Suspense>;
  }
  if (card.kind === 'calendar') return <Suspense fallback={waiting}><CalendarBody card={card} level={level} /></Suspense>;
  return <Card title={title} level={level} href={href}><Suspense fallback={<Skeleton shape="record" count={3} />}><Body card={card} /></Suspense></Card>;
}

/** A card from JSON: a figure, a list, a table, a chart, a calendar or a timeline. The description holds words, numbers and addresses only, never scripts or markup. */
export function ConfigurableCard({ card, level = 2, allows }: ConfigurableCardProps) {
  const own = words[useReader().language];
  const read: ReadCard = readCard(card, allows);
  const instead = (title: string | undefined, text: ReactNode) => <Card title={title || own.fault} level={level}><Callout tone="danger" title={own.fault}>{text}</Callout></Card>;
  if ('isNewer' in read) return <TooNew />;
  if ('fault' in read) return instead(read.title, <>{own.place} <code dir="ltr">{read.fault}</code></>);
  return <Guard key={JSON.stringify(card)} instead={instead(read.card.title, own.broken)}><Known card={read.card} level={level} /></Guard>;
}
