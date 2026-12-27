/** @jsxImportSource react */
import * as Money from '@lozema/react/money';
import * as Tables from '@lozema/react/simple-table';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/money/money.css';

export const MoneyText: Sample = ({ t }) => {
  const orders = [
    { id: '1042', from: t('مكتبة النيل، القاهرة', 'Nile Books, Cairo'), amount: 18_250.5, currency: 'EGP' },
    { id: '1043', from: t('ورق الخليج، الكويت', 'Gulf Paper, Kuwait'), amount: 412.375, currency: 'KWD' },
    { id: '1044', from: t('ساكورا، أوساكا', 'Sakura, Osaka'), amount: 96_000, currency: 'JPY' },
    { id: '1045', from: t('حبر الرياض', 'Riyadh Ink'), amount: -75.25, currency: 'SAR' },
  ];
  const written = (order: (typeof orders)[number]) => <Money.MoneyText amount={order.amount} currency={order.currency} digits={6} />;
  return (
    <Tables.SimpleTable
      label={t('طلبات الشراء', 'Purchase orders')} rows={orders} rowId={order => order.id} rowName={order => order.id}
      columns={[
        { id: 'id', title: t('الرقم', 'Number'), cell: order => order.id },
        { id: 'from', title: t('المورد', 'Supplier'), cell: order => order.from },
        { id: 'amount', title: t('المبلغ', 'Amount'), number: true, cell: written },
      ]}
    />
  );
};

export const MoneyTotals: Sample = () => (
  <Money.MoneyTotals digits={6} amounts={[{ amount: 18_250.5, currency: 'EGP' }, { amount: 412.375, currency: 'KWD' }, { amount: 1_749.5, currency: 'EGP' }, { amount: 96_000, currency: 'JPY' }]} />
);
