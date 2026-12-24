/** @jsxImportSource react */
/* The frame of an application, whole and part by part, the vertical tabs, links, additions to a field, and a form that the server describes. */
import { formatMoney } from '@lozema/core';
import { Badge, Button, Callout, CopyButton, Field, Icon, IconButton, NumberInput, PageHeader, Select, SettingRow, showToast, Tabs, TextInput } from '@lozema/react';
import { Card, KeyValueList } from '@lozema/react/content';
import { useState } from 'react';
import { Frame, type FrameProps, type Words } from './Frame';
import { ServerForm } from './ServerForm';

/** What a sample of these groups gets: the words, and the controls of its page. */
export type Given = { t: Words } & Record<string, unknown>;

/* ---------- the frame ---------- */
const Orders = ({ t }: { t: Words }) => (
  <>
    <PageHeader title={t('طلب رقم 10760', 'Order 10760')} status={<Badge tone="info">{t('قيد التجهيز', 'Processing')}</Badge>}
      actions={<Button variant="main" icon="check" onClick={() => showToast(t('تم تأكيد الطلب', 'The order is confirmed'))}>{t('تأكيد الطلب', 'Confirm order')}</Button>} />
    <Card title={t('العميل', 'Customer')}>
      <KeyValueList items={[
        { label: t('الاسم', 'Name'), value: t('شركة النور للتجارة', 'Al Noor Trading') },
        { label: t('الهاتف', 'Phone'), value: <bdi className="lz-num lz-ltr">+966 11 000 0000</bdi> },
        { label: t('الإجمالي', 'Total'), value: <bdi className="lz-num">{formatMoney(1250, 'SAR', { language: t('ar', 'en') as 'ar' | 'en' })}</bdi> },
      ]} />
    </Card>
  </>
);

const Notes = ({ children }: { children: string }) => <Callout title={children} />;

export const AppShell = ({ t, side, areas, unread }: { t: Words } & Pick<FrameProps, 'side' | 'areas' | 'unread'>) => (
  <Frame t={t} current="orders" side={side} areas={areas} unread={unread}><Orders t={t} /></Frame>
);

export const HeaderBar = ({ t, search, unread }: { t: Words } & Pick<FrameProps, 'search' | 'unread'>) => (
  <Frame t={t} current="orders" side="closed" search={search} unread={unread}><Orders t={t} /></Frame>
);

export const Sidebar = ({ t, limited }: { t: Words; limited?: boolean }) => (
  <Frame t={t} current="products" side="open" without={limited ? ['users', 'roles', 'texts', 'jobs', 'audit', 'settings'] : []}><Orders t={t} /></Frame>
);

export const IconRail = ({ t, areas }: { t: Words; areas?: boolean }) => (
  <Frame t={t} current="orders" side="closed" areas={areas}><Orders t={t} /></Frame>
);

export const MobileDrawer = ({ t }: { t: Words }) => (
  <Frame t={t} current="orders" open="drawer"><Orders t={t} /></Frame>
);

export const SkipLink = ({ t }: { t: Words }) => (
  <Frame t={t} current="orders">
    <Notes>{t('اضغط Tab وأنت في أول الصفحة ليظهر الرابط، ثم Enter لينتقل التركيز إلى هنا.', 'Press Tab at the start of the page to see the link, then Enter to move the focus here.')}</Notes>
    <Orders t={t} />
  </Frame>
);

export const UserMenu = ({ t }: { t: Words }) => <Frame t={t} current="orders" open="account"><Orders t={t} /></Frame>;

export const LanguageSwitch = ({ t }: { t: Words }) => <Frame t={t} current="orders" open="languages"><Orders t={t} /></Frame>;

export const ThemeSwitch = ({ t }: { t: Words }) => <Frame t={t} current="orders" open="looks"><Orders t={t} /></Frame>;

export const NotificationCenter = ({ t, unread }: { t: Words; unread?: number }) => <Frame t={t} current="orders" open="notices" unread={unread}><Orders t={t} /></Frame>;

/* ---------- navigation inside a page ---------- */
export const VerticalTabs = ({ t, disabled = true }: { t: Words; disabled?: boolean }) => {
  const [currency, setCurrency] = useState<string | null>('SAR');
  const [open, setOpen] = useState('general');
  const [days, setDays] = useState<number | null>(14);
  return (
    <Tabs vertical label={t('الإعدادات', 'Settings')} selected={open} onSelect={setOpen} items={[
      { id: 'general', label: t('عام', 'General'), content: (
        <SettingRow label={t('العملة', 'Currency')} hint={t('للأسعار والتقارير', 'For prices and reports')}>
          <Select value={currency} onChange={setCurrency} items={[{ value: 'SAR', text: t('ريال سعودي', 'Saudi riyal') }, { value: 'EGP', text: t('جنيه مصري', 'Egyptian pound') }]} />
        </SettingRow>
      ) },
      { id: 'returns', label: t('المرتجعات', 'Returns'), count: 2, content: (
        <SettingRow label={t('مدة الإرجاع بالأيام', 'Days to return')}><NumberInput value={days} onChange={setDays} min={0} max={60} /></SettingRow>
      ) },
      { id: 'mail', label: t('البريد', 'Mail'), errors: 1, content: (
        <Field label={t('عنوان المرسل', 'Sender address')} error={t('اكتب عنوانًا كاملًا، مثل sales@example.com', 'Write a whole address, such as sales@example.com')}><TextInput type="email" defaultValue="sales@" /></Field>
      ) },
      { id: 'payment', label: t('الدفع', 'Payment'), disabled, content: t('طرق الدفع', 'Ways to pay') },
    ]} />
  );
};

export const Link = ({ t }: { t: Words }) => (
  <ul className="frame-stack">
    <li>{t('داخل جملة: الطلب', 'In a sentence: order')} <a href="#order">10760</a> {t('جاهز للشحن.', 'is ready to ship.')}</li>
    <li><a href="#order"><bdi>LZ-10760</bdi></a></li>
    <li><a href="#file" download><Icon name="download" /> {t('الفاتورة (PDF، 120 كيلوبايت)', 'Invoice (PDF, 120 KB)')}</a></li>
    <li><a href="#carrier" target="_blank" rel="noreferrer">{t('تتبع الشحنة (يفتح في نافذة جديدة)', 'Track the parcel (opens in a new window)')} <Icon name="next" /></a></li>
    <li><a href="mailto:sales@example.com"><bdi>sales@example.com</bdi></a></li>
    <li><a href="tel:+966110000000"><bdi className="lz-num lz-ltr">+966 11 000 0000</bdi></a></li>
  </ul>
);

/* ---------- forms ---------- */
export const FieldAddons = ({ t }: { t: Words }) => {
  const [words, setWords] = useState(t('كرسي', 'chair'));
  const address = 'https://store.example.com/p/10760';
  return (
    <div className="frame-stack">
      <Field label={t('عنوان الصفحة', 'Page address')} hint={t('حروف لاتينية وأرقام', 'Latin letters and digits')}><TextInput dir="ltr" start="store.example.com/" defaultValue="office-chair" /></Field>
      <Field label={t('الوزن', 'Weight')}><TextInput inputMode="decimal" defaultValue="12.5" end={t('كجم', 'kg')} /></Field>
      <Field label={t('البحث', 'Search')}>
        <TextInput start={<Icon name="search" />} value={words} onChange={setWords} end={words ? <IconButton size="sm" icon="x" label={t('مسح البحث', 'Clear search')} onClick={() => setWords('')} /> : undefined} />
      </Field>
      <Field label={t('رابط المشاركة', 'Link to share')}><TextInput type="url" readOnly value={address} end={<CopyButton value={address} label={t('نسخ الرابط', 'Copy link')} />} /></Field>
      <Field label={t('البريد', 'Mail')} error={t('هذا العنوان مستخدم في حساب آخر', 'Another account uses this address')}><TextInput type="email" start={<Icon name="mail" />} defaultValue="mona@example.com" /></Field>
      <Field label={t('السعر', 'Price')}><TextInput disabled defaultValue="1,250.00" end="SAR" /></Field>
    </div>
  );
};

export const PropertyForm = ({ t }: { t: Words }) => <ServerForm t={t} />;
