/** @jsxImportSource react */
import type { ReactNode } from 'react';
import { useTexts } from '../index';

export interface ListItem {
  id: string;
  /** An avatar, an icon or a small picture. */
  media?: ReactNode;
  title: string;
  href?: string | undefined;
  text?: ReactNode;
  /** At the end, such as an amount or a badge. */
  value?: ReactNode;
  actions?: ReactNode;
}
export interface ItemListProps {
  /** Names the list when no heading does. */
  label?: string | undefined;
  items: readonly ListItem[];
  /** The one that is open beside the list. */
  current?: string | undefined;
}

/** A short list of records. For many records use the grid. */
export function ItemList({ label, items, current }: ItemListProps) {
  return (
    <ul className="lz-items" aria-label={label}>
      {items.map(({ id, media, title, href, text, value, actions }) => (
        <li key={id} aria-current={id === current || undefined}>
          {media}
          <div className="lz-items-text">
            {href ? <a href={href}><bdi>{title}</bdi></a> : <bdi>{title}</bdi>}
            {text ? <div className="lz-muted">{text}</div> : null}
          </div>
          {value === undefined ? null : <div>{value}</div>}
          {actions}
        </li>
      ))}
    </ul>
  );
}

export interface Fact {
  label: string;
  value?: ReactNode;
  hint?: ReactNode;
  /** For a code, a phone number or an address of the web: it always runs from left to right. */
  ltr?: boolean | undefined;
}
export interface KeyValueListProps {
  items: readonly Fact[];
  /** `grid` puts the name above its value and several facts side by side. */
  layout?: 'columns' | 'grid' | undefined;
}

/** The facts of a record. A missing value shows a dash and is read out as empty. */
export function KeyValueList({ items, layout = 'columns' }: KeyValueListProps) {
  const texts = useTexts();
  return (
    <div className="lz-facts-box">
      <dl className={layout === 'grid' ? 'lz-facts lz-facts-grid' : 'lz-facts'}>
        {items.map(({ label, value, hint, ltr }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {value === undefined || value === null || value === '' ? (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="lz-sr">{texts.empty}</span>
                </>
              ) : (
                <bdi className={ltr ? 'lz-num lz-ltr' : undefined}>{value}</bdi>
              )}
              {hint ? <div className="lz-field-hint">{hint}</div> : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
