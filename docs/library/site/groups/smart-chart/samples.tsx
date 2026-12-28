/** @jsxImportSource react */
import * as L from '@lozema/react';
import * as Graph from '@lozema/react/smart-chart';
import * as Data from '@lozema/react/smart-data';
import type { Sample } from '../../samples';
import { find, productList } from '../smart-data/server';
import { addUp } from './sums';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/filter-set/filter-set.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/smart-data/smart-data.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/chart-explorer/chart-explorer.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/chart-frame/chart-frame.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/heatmap/heatmap.css';

export const SmartChart: Sample = ({ t }) => {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    /* The same as for a table: the server says what can be counted and by what. */
    description: productList(t),
    load: request => find(t, request, language),
    choices: { Group: [{ value: 'office', text: t('المكتب', 'Office') }, { value: 'home', text: t('المنزل', 'Home') }] },
  });
  /* Give `data` to a `SmartTable` below it too. Its filters then count for the chart. */
  return <Graph.SmartChart data={data} label={t('المنتجات', 'Products')} load={question => addUp(t, question)} />;
};
