/** @jsxImportSource react */
import * as L from '@lozema/react';
import * as Graph from '@lozema/react/smart-chart';
import * as Data from '@lozema/react/smart-data';
import { useState } from 'react';
import type { Sample } from '../../samples';
import { addUp } from '../smart-chart/sums';
import { find, productList } from './server';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/filter-set/filter-set.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/smart-data/smart-data.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/chart-explorer/chart-explorer.css';
// oxlint-disable-next-line import/no-unassigned-import -- the same
import '../../../../../src/Lozema.Core/components/chart-frame/chart-frame.css';

export const SmartTable: Sample = ({ t }) => {
  const { language } = L.useReader();
  const [views, setViews] = useState<readonly Data.SmartView[]>([{ id: 'low', name: t('قارب على النفاد', 'Nearly sold out'), shared: true, content: '{"version":1,"filters":[{"field":"Stock","operator":"less","value":20}],"sort":["Stock"]}' }]);
  const data = Data.useSmartData({
    /* Your page gets this from the server, with the names, formats, filters and rights of the reader. */
    description: productList(t),
    load: request => find(t, request, language),
    choices: { Group: [{ value: 'office', text: t('المكتب', 'Office') }, { value: 'home', text: t('المنزل', 'Home') }] },
    pageSize: 8,
    views,
  });
  return (
    <Data.SmartTable
      data={data} label={t('المنتجات', 'Products')} placeholder={t('اسم المنتج', 'Name of the product')}
      rowId={row => String(row.Id)} rowName={row => row.Name} href={row => `#product-${row.Id}`}
      views={{
        onCreate: view => { const id = `view-${views.length}`; setViews([...views, { ...view, id }]); return Promise.resolve(id); },
        onSave: (id, content) => { setViews(views.map(one => (one.id === id ? { ...one, content } : one))); return Promise.resolve(); },
        onRename: (id, view) => { setViews(views.map(one => (one.id === id ? { ...one, ...view } : one))); return Promise.resolve(); },
        onRemove: id => { setViews(views.filter(one => one.id !== id)); return Promise.resolve(); },
      }}
    />
  );
};

export const SmartList: Sample = ({ t }) => {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    description: productList(t),
    load: request => find(t, request, language),
    choices: { Group: [{ value: 'office', text: t('المكتب', 'Office') }, { value: 'home', text: t('المنزل', 'Home') }] },
    pageSize: 5,
  });
  return (
    <Data.SmartList
      data={data} label={t('المنتجات', 'Products')} placeholder={t('اسم المنتج', 'Name of the product')}
      rowId={row => String(row.Id)} href={row => `#product-${row.Id}`} text={['Group', 'Stock']} value="Price"
    />
  );
};

export const SmartFilters: Sample = ({ t }) => {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    description: productList(t),
    load: request => find(t, request, language),
    choices: { Group: [{ value: 'office', text: t('المكتب', 'Office') }, { value: 'home', text: t('المنزل', 'Home') }] },
  });
  return (
    <div className="lz-smart">
      <Data.SmartFilters data={data} placeholder={t('اسم المنتج', 'Name of the product')} />
      <Graph.SmartChart data={data} label={t('المنتجات', 'Products')} load={question => addUp(t, question)} />
    </div>
  );
};

export const SmartCards: Sample = ({ t }) => {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    description: productList(t),
    load: request => find(t, request, language),
    choices: { Group: [{ value: 'office', text: t('المكتب', 'Office') }, { value: 'home', text: t('المنزل', 'Home') }] },
    pageSize: 6,
  });
  return (
    <Data.SmartCards
      data={data} label={t('المنتجات', 'Products')} placeholder={t('اسم المنتج', 'Name of the product')}
      rowId={row => String(row.Id)} href={row => `#product-${row.Id}`} status="State" fields={['Price', 'Stock', 'Since']}
    />
  );
};
