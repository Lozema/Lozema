/** @jsxImportSource react */
import { formatMoney, formatNumber } from '@lozema/core';
import { ChartExplorer, type Exploration } from '@lozema/react/chart-explorer';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { CURRENCY } from '../Sales/Products/products.ts';
import { ask, reader } from '../Shared/page.tsx';
import { styleOf } from '../Shared/styleOf.ts';
import type { Offer } from './reports.ts';

/** ExploreResponse of the server. Empty values are left out. */
interface ExploreResponse extends ServiceResponse { Rows: { By: string; Split?: string; Value?: number }[]; Names: Record<string, Record<string, string>> }
export interface ReportExplorerProps {
  label: string;
  offer: Offer;
  value: Exploration;
  onChange: (value: Exploration) => void;
  /** The days and which orders count, as the server takes them. */
  request: object;
  nameOf: (dimension: string, value: string) => string | undefined;
}

/** One value by one or two dimensions, as a chart. The page loads this only when somebody opens it. */
export default function ReportExplorer({ label, offer, value, onChange, request, nameOf }: ReportExplorerProps) {
  /* Categories and products that have been named. They keep their names while the next answer is on its way. */
  const [names, setNames] = useState<Record<string, Record<string, string>>>({});
  const asked = JSON.stringify(request);
  return (
    <ChartExplorer
      label={label} level={3} measures={offer.measures} dimensions={offer.dimensions} value={value} onChange={onChange} ask={asked}
      load={async ({ measure, by, split }) => {
        /* A heatmap needs two dimensions, so its style comes with the first question that has them. */
        const [{ Rows, Names }] = await Promise.all([ask<ExploreResponse>('Reports/Explore', { ...request, Measure: measure, By: by, Split: split }, false), split && styleOf('heatmap-style')]);
        setNames(now => ({ ...now, ...Object.fromEntries(Object.entries(Names).map(([dimension, own]) => [dimension, { ...now[dimension], ...own }])) }));
        return Rows.map(({ By, Split = null, Value = null }) => ({ by: By, split: Split, value: Value }));
      }}
      nameOf={(dimension, one) => nameOf(dimension, one) ?? names[dimension]?.[one]}
      format={(number, measure) => (measure === 'Orders' || measure === 'Quantity' ? formatNumber(number, reader) : formatMoney(number, CURRENCY, reader))}
    />
  );
}
