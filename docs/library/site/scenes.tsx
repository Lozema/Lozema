/** @jsxImportSource react */
/* Examples of single states that the example of a component does not show. Which state each one stands for says states.mjs. */
import * as L from '@lozema/react';
import * as Arranged from '@lozema/react/arrange';
import { formatDate, matches } from '@lozema/core';
import type * as AllIcons from '@lozema/core/icon-library';
import { showToast } from '@lozema/react';
import * as Choices from '@lozema/react/advanced-choices';
import * as Advanced from '@lozema/react/advanced-forms';
import * as Charts from '@lozema/react/charts';
import * as Fields from '@lozema/react/combined-fields';
import * as Compared from '@lozema/react/comparison';
import * as Rich from '@lozema/react/rich-text';
import * as RichPictures from '@lozema/react/rich-text-pictures';
import * as Content from '@lozema/react/content';
import * as Events from '@lozema/react/event-calendar';
import * as Files from '@lozema/react/attachments';
import * as Extras from '@lozema/react/extras';
import * as Layout from '@lozema/react/layout';
import * as Codes from '@lozema/react/qr-code';
import * as Figures from '@lozema/react/advanced-charts';
import * as Reading from '@lozema/react/reading';
import * as Records from '@lozema/react/advanced-records';
import * as Heat from '@lozema/react/heatmap';
import * as Plans from '@lozema/react/planning';
import * as Rules from '@lozema/react/rules';
import * as Grids from '@lozema/react/grid-tools';
import * as Images from '@lozema/react/image-manager';
import * as Imports from '@lozema/react/grid-import';
import * as Pivots from '@lozema/react/pivot-table';
import * as Shell from '@lozema/react/shell';
import * as Flow from '@lozema/react/diagram';
import * as Documents from '@lozema/react/document-viewer';
import * as Folders from '@lozema/react/file-manager';
import * as Dates from '@lozema/react/dynamic-dates';
import * as Filters from '@lozema/react/filter-set';
import * as Marks from '@lozema/react/record-marks';
import * as Messages from '@lozema/react/messages';
import * as Reports from '@lozema/react/business-charts';
import * as Frames from '@lozema/react/chart-frame';
import * as Ai from '@lozema/react/ai';
import * as AiReviews from '@lozema/react/ai-review';
import * as AiWriting from '@lozema/react/ai-writing';
import * as Cards from '@lozema/react/configurable-card';
import * as Graph from '@lozema/react/smart-chart';
import * as Data from '@lozema/react/smart-data';
import * as Smart from '@lozema/react/smart-form';
import * as Micro from '@lozema/react/microcharts';
import * as Trees from '@lozema/react/work-tree';
import * as Notices from '@lozema/react/notice-list';
import * as Times from '@lozema/react/timeline';
import * as Quick from '@lozema/react/quick-view';
import * as Colors from '@lozema/react/color-picker';
import * as Cal from '@lozema/react/work-calendar';
import * as Money from '@lozema/react/money';
import * as Parts from '@lozema/react/page-parts';
import * as Choice from '@lozema/react/chart-choice';
import * as Visual from '@lozema/react/visual-filters';
import * as Load from '@lozema/react/resource-load';
import * as Plan from '@lozema/react/plan-dates';
import * as Days from '@lozema/react/calendar-parts';
import * as Explorer from '@lozema/react/chart-explorer';
import * as Work from '@lozema/react/work-dialog';
import * as Pickers from '@lozema/react/record-picker';
import * as Formulas from '@lozema/react/formula';
import * as Tables from '@lozema/react/simple-table';
import * as Special from '@lozema/react/special-charts';
import { lazy, Suspense, useEffect, useState } from 'react';
import { pictures } from './data/pictures';
import { orderFiles, pageStorage } from './groups/attachments/storage';
import { barcodeStream } from './groups/combined-fields/barcode-picture';
import { launch, prices } from './groups/document-viewer/files';
import { projectFiles, treeStorage } from './groups/file-manager/storage';
import { find, productList, type Product } from './groups/smart-data/server';
import { addUp } from './groups/smart-chart/sums';
import type { Sample, Words } from './samples';

const wait = (ms: number) => new Promise(done => setTimeout(done, ms));
/** An answer that never comes, for what is shown while somebody waits. */
const unanswered = () => new Promise<never>(() => {});
const nothing = () => {};

/* ---------- basics ---------- */
export const ThemeModes: Sample = ({ t }) => {
  /* What the device asks for. An application saves "as the device" and looks at this again when it changes. */
  const device = matchMedia('(prefers-color-scheme: dark)').matches ? 'azure-dark' : 'azure-accessible';
  const modes = [{ id: 'light', theme: 'azure-accessible', name: t('فاتح', 'Light') }, { id: 'dark', theme: 'azure-dark', name: t('داكن', 'Dark') }, { id: 'contrast', theme: 'contrast', name: t('تباين عالٍ', 'High contrast') }, { id: 'device', theme: device, name: t('كما في الجهاز', 'As the device') }];
  return (
    <div className="lib-cards">
      {modes.map(({ id, theme, name }) => (
        <div key={id} className="lz-scope" data-mode={id} data-lz-theme={theme}>
          <Content.Card title={name}><L.Button variant="main">{t('حفظ', 'Save')}</L.Button></Content.Card>
        </div>
      ))}
    </div>
  );
};

export const IconDirections: Sample = ({ t }) => (
  <p className="site-turning">
    <L.Icon name="next" /> {t('السهم يتبع اتجاه الصفحة.', 'The arrow follows the direction of the page.')} <L.Icon name="clock" /> {t('الساعة لا تنقلب.', 'The clock does not turn.')}
  </p>
);

export const IconLibrary: Sample = ({ t }) => {
  const at = L.useReader().language === 'ar' ? 0 : 1;
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('all');
  const [groups, setGroups] = useState<readonly AllIcons.IconGroup[]>([]);
  /* It holds every icon with its words, so it comes when somebody looks for one. */
  useEffect(() => { void import('@lozema/core/icon-library').then(library => setGroups(library.iconGroups)); }, []);
  const found = groups.filter(one => group === 'all' || one.id === group).flatMap(one => one.icons).filter(icon => matches(query, ...icon.words, icon.name));
  const clear = () => { setQuery(''); setGroup('all'); };
  return (
    <>
      <L.FilterBar search={query} onSearch={setQuery} placeholder={t('كلمة بالعربية أو الإنجليزية', 'A word in Arabic or English')} count={group === 'all' ? 0 : 1} onClear={clear}>
        <L.Field label={t('المجموعة', 'Group')}><L.Select value={group} onChange={next => setGroup(next ?? 'all')} items={[{ value: 'all', text: t('كل المجموعات', 'All groups') }, ...groups.map(one => ({ value: one.id, text: one.title[at] }))]} /></L.Field>
      </L.FilterBar>
      <ul className="site-icons">{found.map(icon => <li key={icon.name} title={icon.words[at]}><L.Icon name={icon} /> <code className="lz-ltr">{icon.name}</code></li>)}</ul>
      {found.length || !groups.length ? null : <L.EmptyState kind="noResults" />}
    </>
  );
};

export const IconOwn: Sample = ({ t }) => {
  const gate = { name: 'farm.gate', path: 'M4 6v12M20 6v12M4 9h16M4 15h16' };
  return (
    <div className="lz-actions site-own-icon">
      <L.Button icon={gate}>{t('البوابات', 'Gates')}</L.Button>
    </div>
  );
};

export const IconPickerGroups: Sample = ({ t }) => {
  const [icon, setIcon] = useState<string | null>('box');
  const [groups, setGroups] = useState<readonly AllIcons.IconGroup[]>([]);
  /* It holds every icon with its words, so it comes when somebody looks for one. */
  useEffect(() => { void import('@lozema/core/icon-library').then(library => setGroups(library.iconGroups)); }, []);
  return <L.Field label={t('أيقونة التصنيف', 'Icon of the category')}><Advanced.IconPicker<string> groups={groups} value={icon} onChange={setIcon} /></L.Field>;
};

export const PrintRecord: Sample = ({ t }) => (
  <div className="site-paper">
    <L.PageHeader title={t('الطلب 11077', 'Order 11077')} summary={t('شركة النور للتجارة', 'Al Noor Trading')} actions={<L.Button>{t('تعديل', 'Edit')}</L.Button>} />
    <Content.KeyValueList items={[{ label: t('التاريخ', 'Date'), value: <L.DateText value="2026-12-22" /> }, { label: t('الإجمالي', 'Total'), value: <bdi className="lz-num">1,250.00</bdi> }]} />
  </div>
);

export const PrintTable: Sample = ({ t }) => (
  <div className="site-paper">
    <L.Toolbar label={t('أدوات الطلبات', 'Order tools')} items={[{ label: t('تصدير', 'Export'), onClick: nothing }]} />
    <table>
      <thead><tr><th scope="col">{t('الطلب', 'Order')}</th><th scope="col">{t('العميل', 'Customer')}</th><th scope="col">{t('الإجمالي', 'Total')}</th></tr></thead>
      <tbody>
        <tr><td><bdi className="lz-num">11077</bdi></td><td>{t('شركة النور', 'Al Noor')}</td><td><bdi className="lz-num">1,250.00</bdi></td></tr>
        <tr><td><bdi className="lz-num">11078</bdi></td><td>{t('مؤسسة البيان', 'Albayan Trading')}</td><td><bdi className="lz-num">320.00</bdi></td></tr>
      </tbody>
    </table>
  </div>
);

/* ---------- page head and tabs ---------- */
export const PageHeaderBack: Sample = ({ t }) => <L.PageHeader title={t('الطلب 11077', 'Order 11077')} crumbs={[{ text: t('الطلبات', 'Orders'), href: '#orders' }]} />;

export const BreadcrumbLong: Sample = ({ t }) => (
  <L.Breadcrumb
    items={[{ text: t('المخزون', 'Stock'), href: '#stock' }, { text: t('أثاث', 'Furniture'), href: '#furniture' }, { text: t('مكاتب', 'Office'), href: '#office' }, { text: t('كراسي', 'Chairs'), href: '#chairs' }]}
    current={t('كرسي شبكي', 'Mesh chair')}
  />
);

export const TabsCounted: Sample = ({ t }) => {
  const [tab, setTab] = useState('open');
  return (
    <L.Tabs
      label={t('الطلبات', 'Orders')}
      selected={tab}
      onSelect={setTab}
      items={[
        { id: 'open', label: t('مفتوحة', 'Open'), count: 12, content: t('الطلبات المفتوحة', 'Open orders') },
        { id: 'late', label: t('متأخرة', 'Late'), count: 3, content: t('الطلبات المتأخرة', 'Late orders') },
        { id: 'old', label: t('الأرشيف', 'Archive'), disabled: true, content: '' },
      ]}
    />
  );
};

export const TabsMany: Sample = ({ t }) => {
  const [tab, setTab] = useState('7');
  const names = [t('البيانات', 'Details'), t('المنتجات', 'Products'), t('الشحن', 'Shipping'), t('الدفع', 'Payment'), t('الملفات', 'Files'), t('التعليقات', 'Comments'), t('السجل', 'History')];
  return <div className="site-narrow"><L.Tabs label={t('أجزاء الطلب', 'Parts of the order')} selected={tab} onSelect={setTab} items={names.map((label, at) => ({ id: String(at + 1), label, content: label }))} /></div>;
};

/* ---------- buttons and menus ---------- */
export const ButtonLinks: Sample = ({ t }) => (
  <>
    <p><L.Button href="#orders">{t('كل الطلبات', 'All orders')}</L.Button></p>
    <L.Button variant="main" wide>{t('تسجيل الدخول', 'Sign in')}</L.Button>
  </>
);

export const ButtonOff: Sample = ({ t }) => (
  <L.Tooltip text={t('أضف منتجًا واحدًا على الأقل أولًا', 'Add at least one product first')}>
    <L.Button variant="main" aria-disabled>{t('تأكيد الطلب', 'Confirm order')}</L.Button>
  </L.Tooltip>
);

export const IconButtonToggled: Sample = ({ t }) => {
  const [isOn, setOn] = useState(true);
  return <L.ToggleButton iconOnly icon="star" label={t('في المفضلة', 'Favorite')} pressed={isOn} onChange={setOn} />;
};

export const ToggleButtonOff: Sample = ({ t }) => {
  const [isOn, setOn] = useState(false);
  return <L.ToggleButton icon="pin" label={t('تثبيت', 'Pin')} pressed={isOn} onChange={setOn} />;
};

export const ButtonGroupApart: Sample = ({ t }) => (
  <L.ButtonGroup label={t('الطلب', 'The order')}>
    <L.Button variant="main">{t('حفظ', 'Save')}</L.Button>
    <L.Button>{t('معاينة', 'Preview')}</L.Button>
  </L.ButtonGroup>
);

export const MenuNested: Sample = ({ t }) => (
  <L.MenuButton
    label={t('إجراءات', 'Actions')}
    items={[
      { text: t('تصدير', 'Export'), icon: 'download', items: [{ text: 'Excel', onSelect: nothing }, { text: 'PDF', onSelect: nothing }] },
      { text: t('طباعة', 'Print'), icon: 'file', onSelect: nothing },
    ]}
  />
);

export const MenuChecked: Sample = ({ t }) => {
  const [shown, setShown] = useState(['customer']);
  const column = (id: string, text: string) => ({ text, choice: 'many' as const, checked: shown.includes(id), onSelect: () => setShown(shown.includes(id) ? shown.filter(one => one !== id) : [...shown, id]) });
  return <L.MenuButton label={t('الأعمدة', 'Columns')} icon="columns" items={[column('customer', t('العميل', 'Customer')), column('total', t('الإجمالي', 'Total'))]} />;
};

export const ToolbarNarrow: Sample = ({ t }) => (
  <div className="site-narrow">
    <L.Toolbar
      label={t('أدوات الطلبات', 'Order tools')}
      items={[
        { label: t('طلب جديد', 'New order'), icon: 'plus', variant: 'main', onClick: nothing },
        { label: t('تحديث', 'Refresh'), icon: 'refresh', onClick: nothing },
        { label: t('تصدير', 'Export'), icon: 'download', onClick: nothing },
        { label: t('طباعة', 'Print'), icon: 'file', onClick: nothing },
      ]}
    />
  </div>
);

export const RowActionsAll: Sample = ({ t }) => (
  <L.RowActions record={t('الطلب 11077', 'order 11077')} items={[{ text: t('تعديل', 'Edit'), icon: 'edit', onSelect: nothing }, { text: t('حذف', 'Delete'), icon: 'trash', danger: true, onSelect: nothing }]} />
);

/* ---------- fields ---------- */
export const FieldWarning: Sample = ({ t }) => {
  const [price, setPrice] = useState<number | null>(90);
  return <L.Field label={t('سعر البيع', 'Selling price')} warning={price !== null && price < 100 ? t('أقل من التكلفة: 100', 'Below the cost of 100') : undefined}><L.NumberInput value={price} onChange={setPrice} /></L.Field>;
};

export const TextInputClear: Sample = ({ t }) => {
  const [name, setName] = useState(t('شركة النور', 'Al Noor'));
  return <L.Field label={t('اسم العميل', 'Name of the customer')}><L.TextInput clearable value={name} onChange={setName} placeholder={t('كل العملاء', 'Every customer')} /></L.Field>;
};

export const LetterCountOver: Sample = ({ t }) => {
  const [title, setTitle] = useState(t('عباية سوداء مطرزة يدويًا', 'Hand-embroidered black abaya'));
  return <L.Field label={t('اسم المنتج', 'Product name')}><L.TextInput value={title} onChange={setTitle} /><L.LetterCount value={title} max={20} /></L.Field>;
};

export const TextAreaLong: Sample = ({ t }) => {
  const [note, setNote] = useState([t('اتصل العميل يوم الأحد.', 'The customer called on Sunday.'), t('طلب تغيير العنوان.', 'They asked for another address.'), t('المصعد معطّل.', 'The lift is out of order.'), t('التسليم في الدور الثالث.', 'Deliver to the third floor.'), t('اتصل قبل الوصول بساعة.', 'Call an hour before.'), t('الدفع عند الاستلام.', 'Payment on delivery.')].join('\n'));
  return <L.Field label={t('ملاحظة', 'Note')}><L.TextArea value={note} onChange={setNote} rows={2} maxRows={8} /></L.Field>;
};

export const NumberInputLowest: Sample = ({ t }) => {
  const [count, setCount] = useState<number | null>(1);
  return <L.Field label={t('الكمية', 'Quantity')}><L.NumberInput steps min={1} max={10} value={count} onChange={setCount} /></L.Field>;
};

export const NumberInputHighest: Sample = ({ t }) => {
  const [count, setCount] = useState<number | null>(10);
  return <L.Field label={t('الكمية', 'Quantity')}><L.NumberInput steps min={1} max={10} value={count} onChange={setCount} /></L.Field>;
};

export const MoneyInputCurrencies: Sample = ({ t }) => {
  const [price, setPrice] = useState<number | null>(1250.5);
  return (
    <div className="lib-form">
      <L.Field label={t('بالريال: منزلتان', 'Riyal: two decimals')}><L.MoneyInput currency="SAR" value={price} onChange={setPrice} /></L.Field>
      <L.Field label={t('بالدينار الكويتي: ثلاث منازل', 'Kuwaiti dinar: three decimals')}><L.MoneyInput currency="KWD" value={price} onChange={setPrice} /></L.Field>
      <L.Field label={t('بالين: بلا منازل', 'Yen: no decimals')}><L.MoneyInput currency="JPY" value={price === null ? null : Math.round(price)} onChange={setPrice} /></L.Field>
    </div>
  );
};

export const PasswordStrengthAgain: Sample = ({ t }) => {
  const [password, setPassword] = useState('abcdefghij1!');
  const [again, setAgain] = useState('abcdef');
  return (
    <div className="lib-form">
      <L.Field label={t('كلمة المرور الجديدة', 'New password')}><L.PasswordInput autoComplete="new-password" value={password} onChange={setPassword} /></L.Field>
      <L.Field label={t('مرة أخرى', 'Once more')}><L.PasswordInput autoComplete="new-password" value={again} onChange={setAgain} /></L.Field>
      <L.PasswordStrength value={password} again={again} />
    </div>
  );
};

export const PasswordStrengthSteps: Sample = () => (
  <div className="lib-form">
    {['abc', 'abcdefghij1', 'abcdefghij1!'].map(word => <L.PasswordStrength key={word} value={word} />)}
  </div>
);

export const CodeInputFull: Sample = ({ t }) => {
  const [code, setCode] = useState('482916');
  return <L.Field label={t('رمز التحقق', 'Verification code')} group><L.CodeInput value={code} onChange={setCode} /></L.Field>;
};

export const MaskedInputShort: Sample = ({ t }) => {
  const [id, setId] = useState('1023');
  return <L.Field label={t('رقم الهوية', 'National number')} error={id.length < 10 ? t('الرقم من 10 خانات', 'The number has 10 digits') : undefined}><Advanced.MaskedInput mask="# ### ### ###" value={id} onChange={setId} /></L.Field>;
};

export const FileUploadSlow: Sample = ({ t }) => (
  <L.Field label={t('صورة المنتج', 'Picture of the product')} group>
    <L.FileUpload upload={async (_file, { onProgress }) => { onProgress(0.6); await unanswered(); }} />
  </L.Field>
);

export const FileUploadQuick: Sample = ({ t }) => (
  <L.Field label={t('صورة المنتج', 'Picture of the product')} group>
    <L.FileUpload upload={async () => wait(100)} />
  </L.Field>
);

export const FileUploadFails: Sample = ({ t }) => (
  <L.Field label={t('صورة المنتج', 'Picture of the product')} group>
    <L.FileUpload upload={async () => { throw new Error(t('انقطع الاتصال', 'The connection was lost')); }} />
  </L.Field>
);

export const FileUploadTwo: Sample = ({ t }) => (
  <L.Field label={t('صور المنتج', 'Pictures of the product')} hint={t('ملفان على الأكثر', 'Two files at most')} group>
    <L.FileUpload multiple maxFiles={2} upload={async () => wait(100)} />
  </L.Field>
);

export const ImageManagerSlow: Sample = ({ t }) => <Images.ImageManager label={t('صور المنتج', 'Images of the product')} images={[{ id: 'front', url: pictures.chairFront, name: 'front.jpg', size: 240_000 }]} onAdd={async () => { await unanswered(); }} />;

export const ImageManagerFails: Sample = ({ t }) => <Images.ImageManager label={t('صور المنتج', 'Images of the product')} images={[{ id: 'front', url: pictures.chairFront, name: 'front.jpg', size: 240_000 }]} onAdd={async () => { throw new Error(t('الصورة تالفة', 'The image is damaged')); }} />;

export const ImageManagerWide: Sample = ({ t }) => <Images.ImageManager label={t('صور المنتج', 'Images of the product')} aspect={4 / 3} readOnly images={[{ id: 'front', url: pictures.chairFront, name: 'front.jpg', size: 240_000 }, { id: 'side', url: pictures.chairSide, name: 'side.jpg', size: 210_000 }]} />;

export const ImageManagerEmpty: Sample = ({ t }) => <Images.ImageManager label={t('صور المنتج', 'Images of the product')} images={[]} onAdd={async () => wait(400)} />;

export const RatingShown: Sample = ({ t }) => <p>{t('تقييم العملاء', 'Rating by customers')} <Extras.Rating value={4.5} /></p>;

export const SignaturePadSigned: Sample = ({ t }) => (
  <L.Field label={t('توقيع المستلم', 'Signature of the receiver')} group>
    <Extras.SignaturePad readOnly onChange={nothing} value={{ kind: 'drawn', width: 400, height: 160, lines: ['M40 100Q80 50 95 80Q110 110 130 85Q150 60 175 82Q200 105 230 88Q260 70 330 90'] }} />
  </L.Field>
);

export const TagInputTwice: Sample = ({ t }) => {
  const [tags, setTags] = useState(['office']);
  return <L.Field label={t('وسوم المنتج', 'Tags of the product')}><Advanced.TagInput value={tags} onChange={setTags} /></L.Field>;
};

/* ---------- choices ---------- */
export const CheckboxWrong: Sample = ({ t }) => {
  const [isOn, setOn] = useState(false);
  return <L.Field label={t('الشروط', 'Terms')} error={isOn ? undefined : t('وافق على الشروط للمتابعة', 'Accept the terms to continue')} group><L.Checkbox label={t('أوافق على شروط البيع', 'I accept the terms of sale')} checked={isOn} onChange={setOn} /></L.Field>;
};

export const CheckboxCards: Sample = ({ t }) => {
  const [chosen, setChosen] = useState(['fit', 'gift']);
  return <L.Field label={t('خدمات إضافية', 'Extra services')} group><L.CheckboxGroup cards value={chosen} onChange={setChosen} items={[{ value: 'fit', icon: 'gear', text: t('تركيب', 'Assembly') }, { value: 'gift', icon: 'box', text: t('تغليف هدية', 'Gift wrap') }, { value: 'fast', icon: 'clock', text: t('توصيل سريع', 'Fast delivery') }]} /></L.Field>;
};

export const SwitchOff: Sample = ({ t }) => {
  const [isOn, setOn] = useState(false);
  return <L.Switch label={t('عرض المنتج في المتجر', 'Show the product in the store')} checked={isOn} onChange={setOn} />;
};

export const SwitchSlow: Sample = ({ t }) => <L.Switch label={t('عرض المنتج في المتجر', 'Show the product in the store')} checked={false} onChange={unanswered} />;

export const SwitchFails: Sample = ({ t }) => (
  <L.Switch label={t('عرض المنتج في المتجر', 'Show the product in the store')} checked={false} onChange={async () => { throw new Error(t('المنتج بلا سعر', 'The product has no price')); }} />
);

export const ComboboxSlow: Sample = ({ t }) => <L.Field label={t('العميل', 'Customer')}><L.Combobox value={null} onChange={nothing} load={unanswered} /></L.Field>;

export const MultiSelectMany: Sample = ({ t }) => {
  const items = [t('مكاتب', 'Desks'), t('كراسي', 'Chairs'), t('إضاءة', 'Lamps'), t('خزائن', 'Cabinets'), t('سجاد', 'Carpets')].map((text, at) => ({ value: String(at), text }));
  const [chosen, setChosen] = useState(items.map(item => item.value));
  return <L.Field label={t('الفئات', 'Categories')}><L.MultiSelect maxShown={2} items={items} value={chosen} onChange={setChosen} /></L.Field>;
};

export const FilterBuilderUnfinished: Sample = ({ t }) => {
  const [filter, setFilter] = useState<Choices.FilterGroup>({ match: 'all', rules: [{ field: 'Total', operator: 'more', value: null }] });
  return <Choices.FilterBuilder showProblems fields={[{ name: 'Total', text: t('الإجمالي', 'Total'), type: 'number' }]} value={filter} onChange={setFilter} />;
};

/* ---------- date and time ---------- */
export const DatePickerLimited: Sample = ({ t }) => {
  const [day, setDay] = useState<string | null>('2026-12-22');
  return <L.Field label={t('تاريخ التسليم', 'Delivery date')} hint={t('خلال أسبوعين من اليوم', 'Within two weeks from today')}><L.DatePicker value={day} onChange={setDay} min="2026-12-22" max="2027-01-05" /></L.Field>;
};

export const CalendarLimited: Sample = () => {
  const [day, setDay] = useState<string | null>('2026-12-22');
  return <L.Calendar value={day} onChange={setDay} min="2026-12-10" max="2026-12-28" />;
};

export const DateRangeUnfinished: Sample = ({ t }) => {
  const [period, setPeriod] = useState<L.DateRange>({ from: '2026-12-01', to: null });
  return <L.Field label={t('فترة التقرير', 'Report period')} error={period.to ? undefined : t('اختر نهاية الفترة', 'Choose the end of the period')} group><L.DateRangePicker value={period} onChange={setPeriod} /></L.Field>;
};

export const TimePickerClocks: Sample = ({ t }) => {
  const [time, setTime] = useState<string | null>('15:30');
  return (
    <div className="lib-form site-clocks">
      <L.LozemaProvider language={t('ar', 'en') as 'ar' | 'en'} dates={{ hour12: false }}><L.Field label={t('24 ساعة', '24 hours')}><L.TimePicker value={time} onChange={setTime} /></L.Field></L.LozemaProvider>
      <L.LozemaProvider language={t('ar', 'en') as 'ar' | 'en'} dates={{ hour12: true }}><L.Field label={t('12 ساعة', '12 hours')}><L.TimePicker value={time} onChange={setTime} /></L.Field></L.LozemaProvider>
    </div>
  );
};

export const EventCalendarMoves: Sample = ({ t }) => {
  const [view, setView] = useState<Events.CalendarView>('week');
  const [date, setDate] = useState('2026-12-22');
  const [events, setEvents] = useState<readonly Events.CalendarEvent[]>([
    { id: 'call', title: t('مكالمة المورد', 'Call the supplier'), start: '2026-12-22T07:00:00Z', end: '2026-12-22T08:00:00Z', tone: 'info' },
    { id: 'offer', title: t('مراجعة العرض', 'Review the offer'), start: '2026-12-22T07:30:00Z', end: '2026-12-22T09:00:00Z', tone: 'success' },
    { id: 'team', title: t('اجتماع الفريق', 'Team meeting'), start: '2026-12-23T08:00:00Z', end: '2026-12-23T09:00:00Z', fixed: true },
    { id: 'count', title: t('جرد المخزن', 'Count the stock'), start: '2026-12-21', tone: 'warning' },
  ]);
  return (
    <Events.EventCalendar
      label={t('أسبوع سارة', 'The week of Sara')}
      events={events}
      view={view}
      onViewChange={setView}
      date={date}
      onDateChange={setDate}
      onChange={({ event, start, end }) => setEvents(events.map(one => (one.id === event.id ? { ...one, start, end } : one)))}
      onAdd={place => setEvents([...events, { id: `new-${events.length}`, title: t('موعد جديد', 'New event'), ...place }])}
    />
  );
};

export const EventCalendarEmpty: Sample = ({ t }) => {
  const [date, setDate] = useState('2026-12-22');
  return <Events.EventCalendar label={t('التسليم', 'Deliveries')} events={[]} view="agenda" onViewChange={nothing} date={date} onDateChange={setDate} />;
};

/* ---------- forms and filters ---------- */
export const FormSectionClosed: Sample = ({ t }) => (
  <L.FormSection title={t('الشحن', 'Shipping')} collapsible defaultOpen={false}>
    <L.Field label={t('الوزن', 'Weight')}><L.TextInput defaultValue="12" /></L.Field>
  </L.FormSection>
);

export const SaveBarDirty: Sample = () => <L.SaveBar dirty onSave={() => wait(600)} onDiscard={nothing} />;

export const SaveBarSaving: Sample = () => <L.SaveBar dirty saving onSave={unanswered} onDiscard={nothing} />;

export const SettingRowLocked: Sample = ({ t }) => (
  <L.SettingRow label={t('عملة الشركة', 'Currency of the company')} locked={t('لا تتغير بعد أول فاتورة', 'Fixed after the first invoice')}>
    <L.TextInput disabled value="SAR" />
  </L.SettingRow>
);

export const WizardWrong: Sample = ({ t }) => {
  const [step, setStep] = useState(2);
  return (
    <L.Wizard
      label={t('استيراد المنتجات', 'Import products')}
      current={step}
      onStep={setStep}
      onFinish={nothing}
      steps={[
        { id: 'file', title: t('الملف', 'File'), content: t('اختر الملف', 'Choose the file') },
        { id: 'columns', title: t('الأعمدة', 'Columns'), hasError: true, content: t('عمود السعر غير محدد', 'The column of the price is not chosen') },
        { id: 'check', title: t('المراجعة', 'Review'), content: t('راجع البيانات', 'Check the data') },
      ]}
    />
  );
};

export const FilterBarNothing: Sample = ({ t }) => {
  const [text, setText] = useState('99999');
  return (
    <>
      <L.FilterBar search={text} onSearch={setText} count={0} onClear={() => setText('')} result={t('عدد الطلبات: 0', 'Orders: 0')}>{null}</L.FilterBar>
      <L.EmptyState kind="noResults" action={<L.Button onClick={() => setText('')}>{t('مسح البحث', 'Clear search')}</L.Button>} />
    </>
  );
};

export const ColumnFilterOn: Sample = ({ t }) => {
  const [filter, setFilter] = useState<Grids.GridFilter | null>({ field: 'total', is: 'above', values: ['100'] });
  return <Grids.ColumnFilter field={{ id: 'total', title: t('الإجمالي', 'Total'), kind: 'number' }} value={filter} onChange={setFilter} />;
};

export const SavedViewsShared: Sample = ({ t }) => {
  const [current, setCurrent] = useState<string | null>('late');
  return <Grids.SavedViews views={[{ id: 'today', name: t('طلبات اليوم', 'Orders of today') }, { id: 'late', name: t('المتأخرة', 'Late ones'), shared: true }]} current={current} first="late" changed={false} canShare onOpen={setCurrent} onFirst={async () => {}} onCreate={async () => {}} onSave={async () => {}} onRename={async () => {}} onRemove={async () => {}} />;
};

export const SavedViewsMany: Sample = ({ t }) => {
  const [current, setCurrent] = useState<string | null>('1');
  const [views, setViews] = useState<Grids.SavedView[]>(() => Array.from({ length: 12 }, (_, at) => ({ id: String(at + 1), name: `${t('طلبات الفرع', 'Orders of branch')} ${at + 1}`, favorite: at < 2, ...(at % 3 ? {} : { shared: true, owner: t('منى', 'Mona') }) })));
  return <Grids.SavedViews views={views} current={current} first="1" changed={false} onOpen={setCurrent} onFavorite={async (id, favorite) => setViews(views.map(view => (view.id === id ? { ...view, favorite } : view)))} onCreate={async () => {}} onSave={async () => {}} onRename={async () => {}} onRemove={async () => {}} />;
};

export const ImportProblems: Sample = ({ t }) => {
  const [isOpen, setOpen] = useState(true);
  return (
    <Imports.ImportDialog
      open={isOpen}
      title={t('استيراد منتجات', 'Import products')}
      fields={[{ id: 'name', title: t('اسم المنتج', 'Product name'), required: true }, { id: 'price', title: t('السعر', 'Price') }]}
      onRead={async () => ({ token: 'file-1', columns: [t('اسم المنتج', 'Product name'), t('السعر', 'Price')], sample: [[t('كرسي', 'Chair'), '1250']], rows: 3 })}
      onRun={async () => ({ added: 1, updated: 0, failed: 2, problems: [{ row: 2, field: 'price', message: t('السعر ليس رقمًا', 'The price is not a number') }, { row: 3, field: 'name', message: t('الاسم ناقص', 'The name is missing') }] })}
      onClose={() => setOpen(false)}
    />
  );
};

export const PivotTableGroups: Sample = ({ t }) => {
  const [layout, setLayout] = useState<Pivots.PivotLayout>({ rows: ['status', 'payment'], column: null, measure: 'total' });
  return (
    <Pivots.PivotTable
      label={t('ملخص الطلبات', 'Summary of orders')}
      records={[{ status: 'new', payment: 'cash', total: 1250 }, { status: 'new', payment: 'card', total: 90 }, { status: 'done', payment: 'cash', total: 410 }]}
      fields={[
        { id: 'status', title: t('الحالة', 'Status'), kind: 'group', options: [{ value: 'new', text: t('جديد', 'New') }, { value: 'done', text: t('مكتمل', 'Done') }] },
        { id: 'payment', title: t('الدفع', 'Payment'), kind: 'group', options: [{ value: 'cash', text: t('نقدًا', 'Cash') }, { value: 'card', text: t('بطاقة', 'Card') }] },
        { id: 'total', title: t('الإجمالي', 'Total'), kind: 'number' },
      ]}
      value={layout}
      onChange={setLayout}
    />
  );
};

/* ---------- content ---------- */
export const CardCover: Sample = ({ t }) => (
  <div className="lib-cards">
    <Content.Card title={t('كرسي مكتب', 'Office chair')} cover={{ src: pictures.chairFront, text: t('كرسي مكتب من الأمام', 'An office chair from the front') }}><bdi className="lz-num">1,250.00</bdi></Content.Card>
    <Content.Card title={t('آخر الطلبات', 'Latest orders')} loading>{null}</Content.Card>
  </div>
);

export const ItemListLoading: Sample = ({ t }) => <Content.ItemList label={t('المنتجات', 'Products')} loading items={[]} />;

export const ItemListEmpty: Sample = ({ t }) => <Content.ItemList label={t('المنتجات', 'Products')} items={[]} empty={<L.EmptyState kind="noData" level={3} action={<L.Button icon="plus">{t('إضافة منتج', 'Add product')}</L.Button>} />} />;

export const KeyValueGrid: Sample = ({ t }) => <Content.KeyValueList layout="grid" items={[{ label: t('الاسم', 'Name'), value: t('شركة النور للتجارة', 'Al Noor Trading') }, { label: t('المدينة', 'City'), value: t('الرياض', 'Riyadh') }, { label: t('الرقم الضريبي', 'Tax number') }, { label: t('الهاتف', 'Phone'), value: '+966 11 234 5678', ltr: true }]} />;

export const LineChartArea: Sample = ({ t }) => <Charts.LineChart area title={t('الزيارات', 'Visits')} summary={t('الجوال أعلى من المكتب.', 'More came from phones than from desks.')} axis={t('اليوم', 'Day')} categories={['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22']} series={[{ id: 'phone', name: t('الجوال', 'Phone'), values: [62, 71, null, 78, 92] }, { id: 'desk', name: t('المكتب', 'Desk'), values: [38, 40, 45, 44, 50] }]} />;

export const StatusTrackerDates: Sample = ({ t }) => (
  <Content.StatusTracker
    label={t('سير الشحنة', 'Progress of the parcel')}
    steps={[
      { id: 'packed', label: t('التجهيز', 'Packed'), date: <L.DateText value="2026-12-20" />, state: 'done' },
      { id: 'road', label: t('في الطريق', 'On the way'), date: <L.DateText value="2026-12-22" />, state: 'current' },
      { id: 'end', label: t('التسليم', 'Delivered'), date: <L.DateText value="2026-12-24" />, state: 'todo' },
    ]}
  />
);

export const ErrorSummaryLinked: Sample = ({ t }) => (
  <div className="lib-form">
    <L.ErrorSummary errors={[{ fieldId: 'phone-of-customer', message: t('رقم الهاتف ناقص', 'The phone number is not complete') }]} />
    <L.Field id="phone-of-customer" label={t('هاتف العميل', 'Phone of the customer')} error={t('رقم الهاتف ناقص', 'The phone number is not complete')}><L.TextInput defaultValue="+966 50 12" /></L.Field>
  </div>
);

export const AvatarStatus: Sample = ({ t }) => (
  <div className="lib-row">
    <Content.Person name={t('سارة أحمد', 'Sara Ahmed')} status={{ tone: 'success', text: t('متصل', 'Online') }} />
    <Content.Person name={t('عمر حسن', 'Omar Hassan')} status={{ tone: 'neutral', text: t('غير متصل', 'Offline') }} />
    <Content.Avatar name={t('نورة علي', 'Noura Ali')} size="lg" status={{ tone: 'success', text: t('متصل', 'Online') }} alone />
  </div>
);

export const CommentThreadOnly: Sample = ({ t }) => <Records.CommentThread comments={[{ id: '1', author: { name: 'Mona Ali' }, at: '2026-12-20T09:00:00Z', text: t('هل وصلت الشحنة؟', 'Has the shipment arrived?') }]} />;

export const TreeViewFails: Sample = ({ t }) => (
  <Records.TreeView label={t('التصنيفات', 'Categories')} selected={null} onSelect={nothing} onLoad={async () => { throw new Error('offline'); }} nodes={[{ id: 'furniture', text: t('أثاث', 'Furniture'), more: true }]} />
);

/* ---------- status and messages ---------- */
export const TagsChosen: Sample = ({ t }) => {
  const [chosen, setChosen] = useState<string[]>(['whole']);
  return <L.Tags label={t('التصنيفات', 'Categories')} items={[{ value: 'whole', text: t('جملة', 'Wholesale') }, { value: 'retail', text: t('تجزئة', 'Retail') }]} selected={chosen} onSelect={(value, isOn) => setChosen(isOn ? [...chosen, value] : chosen.filter(one => one !== value))} />;
};

export const ToastsAll: Sample = ({ t }) => (
  <L.Button
    onClick={() => {
      void showToast(t('بدأ الاستيراد', 'The import has started'), { tone: 'info' });
      void showToast(t('تم الحفظ', 'Saved'));
      void showToast(t('بقي مكان لملفين', 'Room for two more files'), { tone: 'warning' });
      void showToast(t('تعذر الإرسال', 'Could not send'), { tone: 'danger' });
    }}
  >
    {t('أربع رسائل', 'Four messages')}
  </L.Button>
);

export const SpinnerLate: Sample = () => <L.Spinner delay={1000} />;

export const ErrorPage403: Sample = () => <L.ErrorPage code={403} />;

export const ErrorPage404: Sample = () => <L.ErrorPage code={404} homeHref="#home" />;

export const ErrorPageOffline: Sample = () => <L.ErrorPage code="offline" onRetry={nothing} />;

export const SessionEnded: Sample = ({ t }) => {
  const [endsAt, setEndsAt] = useState('2099-01-01T00:00:00Z');
  return (
    <>
      <L.Button onClick={() => setEndsAt('2020-01-01T00:00:00Z')}>{t('إنهاء الجلسة', 'End the session')}</L.Button>
      <Records.SessionNotice endsAt={endsAt} onStay={async () => {}} onLeave={nothing} signInHref="#sign-in" />
    </>
  );
};

/* ---------- dialogs and panels ---------- */
export const DialogSizes: Sample = ({ t }) => {
  const [size, setSize] = useState<'sm' | 'md' | 'lg' | null>(null);
  return (
    <>
      <L.ButtonGroup label={t('المقاس', 'Size')} joined>
        <L.Button onClick={() => setSize('sm')}>{t('صغير', 'Small')}</L.Button>
        <L.Button onClick={() => setSize('md')}>{t('متوسط', 'Medium')}</L.Button>
        <L.Button onClick={() => setSize('lg')}>{t('كبير', 'Large')}</L.Button>
      </L.ButtonGroup>
      <L.Dialog open={size !== null} size={size ?? 'md'} title={t('الشروط', 'Terms')} onClose={() => setSize(null)} footer={<L.CloseButton />}>{t('يمكن الإرجاع خلال 14 يومًا.', 'Returns are possible for 14 days.')}</L.Dialog>
    </>
  );
};

export const DialogUnsaved: Sample = ({ t }) => {
  const [isOpen, setOpen] = useState(false);
  const [name, setName] = useState('');
  return (
    <>
      <L.Button onClick={() => setOpen(true)}>{t('عميل جديد', 'New customer')}</L.Button>
      <L.Dialog open={isOpen} dirty={name !== ''} title={t('عميل جديد', 'New customer')} onClose={() => { setOpen(false); setName(''); }} footer={<L.CloseButton />}>
        <L.Field label={t('الاسم', 'Name')}><L.TextInput value={name} onChange={setName} /></L.Field>
      </L.Dialog>
    </>
  );
};

export const DialogFirst: Sample = ({ t }) => {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <L.Button onClick={() => setOpen(true)}>{t('رفض الطلب', 'Refuse the order')}</L.Button>
      <L.Dialog open={isOpen} title={t('رفض الطلب', 'Refuse the order')} onClose={() => setOpen(false)} footer={<L.CloseButton />}>
        <L.Field label={t('رقم الطلب', 'Number of the order')}><L.TextInput readOnly value="11077" /></L.Field>
        <L.Field label={t('السبب', 'Reason')}><L.TextInput data-first="" /></L.Field>
      </L.Dialog>
    </>
  );
};

export const SidePanelPinned: Sample = ({ t }) => {
  const [isOpen, setOpen] = useState(false);
  const [isPinned, setPinned] = useState(true);
  return (
    <>
      <L.Button onClick={() => setOpen(true)}>{t('تفاصيل العميل', 'Customer details')}</L.Button>
      <L.SidePanel open={isOpen} pinned={isPinned} onPin={setPinned} title={t('شركة النور للتجارة', 'Al Noor Trading')} onClose={() => setOpen(false)}>{t('الرياض', 'Riyadh')}</L.SidePanel>
    </>
  );
};

export const RecordPanelNew: Sample = ({ t }) => (
  <L.RecordPanel title={t('طلب جديد', 'New order')} dirty onSave={() => wait(500)} onClose={nothing}>
    <L.Field label={t('العميل', 'Customer')} required><L.TextInput /></L.Field>
  </L.RecordPanel>
);

export const RecordPanelRead: Sample = ({ t }) => (
  <L.RecordPanel title={t('الطلب 11077', 'Order 11077')} readOnly onClose={nothing}>
    <L.Field label={t('العميل', 'Customer')}><L.TextInput readOnly value={t('شركة النور', 'Al Noor')} /></L.Field>
  </L.RecordPanel>
);

export const HoverCardSlow: Sample = ({ t }) => <p>{t('طلب للعميل', 'Order for')} <Records.HoverCard href="#customer" load={unanswered}>Mona Ali</Records.HoverCard></p>;

/* ---------- charts and figures ---------- */
export const KpiTileWorse: Sample = ({ t }) => (
  <div className="lz-kpis">
    <Charts.KpiTile label={t('المرتجعات', 'Returns')} value="42" change={0.18} better="down" />
    <Charts.KpiTile label={t('المبيعات', 'Sales')} value="" loading />
  </div>
);

export const ColumnChartGrouped: Sample = ({ t }) => <Charts.ColumnChart title={t('المبيعات حسب الفرع', 'Sales by branch')} summary={t('الرياض هي الأعلى.', 'Riyadh is the highest.')} axis={t('الفرع', 'Branch')} categories={[t('الرياض', 'Riyadh'), t('جدة', 'Jeddah')]} series={[{ id: 'desks', name: t('مكاتب', 'Desks'), values: [120, 90] }, { id: 'chairs', name: t('كراسي', 'Chairs'), values: [80, 70] }]} />;

export const BarChartStacked: Sample = ({ t }) => <Charts.BarChart stacked title={t('المرتجعات حسب السبب', 'Returns by reason')} summary={t('أكثرها تغليف تالف.', 'Most have damaged packaging.')} axis={t('السبب', 'Reason')} categories={[t('تغليف تالف', 'Damaged packaging'), t('وصل متأخرًا', 'Arrived late')]} series={[{ id: 'online', name: t('المتجر', 'Online'), values: [42, 31] }, { id: 'shops', name: t('الفروع', 'Shops'), values: [16, 4] }]} />;

export const DonutChartMany: Sample = ({ t }) => <Figures.DonutChart label={t('الطلبات حسب المدينة', 'Orders by city')} parts={[t('الرياض', 'Riyadh'), t('جدة', 'Jeddah'), t('الدمام', 'Dammam'), t('مكة', 'Makkah'), t('أبها', 'Abha'), t('مدن أخرى', 'Other cities')].map((name, at) => ({ id: String(at), name, value: 70 - at * 9 }))} />;

export const GaugeChartTones: Sample = ({ t }) => (
  <div className="lib-row">
    {[45, 84, 97].map(value => <Figures.GaugeChart key={value} label={t('امتلاء المخزن', 'Warehouse space used')} value={value} max={100} limits={{ near: 80, past: 95 }} />)}
  </div>
);

/* ---------- values of a property that need more than the main example ---------- */
export const TooltipSides: Sample = ({ t }) => (
  <L.ButtonGroup label={t('جهة التلميح', 'Side of the tooltip')}>
    <L.Tooltip text={t('يفتح فوق الزر', 'Opens above the button')} side="block-start"><L.Button>{t('فوق', 'Above')}</L.Button></L.Tooltip>
    <L.Tooltip text={t('يفتح تحت الزر', 'Opens below the button')} side="block-end"><L.Button>{t('تحت', 'Below')}</L.Button></L.Tooltip>
    <L.Tooltip text={t('يفتح قبل الزر', 'Opens before the button')} side="inline-start"><L.Button>{t('قبل', 'Before')}</L.Button></L.Tooltip>
    <L.Tooltip text={t('يفتح بعد الزر', 'Opens after the button')} side="inline-end"><L.Button>{t('بعد', 'After')}</L.Button></L.Tooltip>
  </L.ButtonGroup>
);

export const IconButtonSides: Sample = ({ t }) => (
  <L.ButtonGroup label={t('جهة الاسم', 'Side of the name')}>
    <L.IconButton icon="edit" label={t('تعديل', 'Edit')} side="block-start" />
    <L.IconButton icon="copy" label={t('نسخ', 'Copy')} side="block-end" />
    <L.IconButton icon="download" label={t('تنزيل', 'Download')} side="inline-start" />
    <L.IconButton icon="trash" label={t('حذف', 'Delete')} side="inline-end" />
  </L.ButtonGroup>
);

export const ValueChangeTypes: Sample = ({ t }) => (
  <Content.KeyValueList items={[
    { label: t('الاسم', 'Name'), value: <span data-type="text"><L.ValueChange before={t('مكتب', 'Desk')} after={t('مكتب خشبي', 'Wooden desk')} /></span> },
    { label: t('المخزون', 'Stock'), value: <span data-type="number"><L.ValueChange before={40} after={1250} type="number" /></span> },
    { label: t('موعد التسليم', 'Delivery'), value: <span data-type="date"><L.ValueChange before="2026-12-22" after="2026-12-27" type="date" /></span> },
    { label: t('الرمز', 'Code'), value: <span data-type="code"><L.ValueChange before="DSK-14" after="DSK-14B" type="code" /></span> },
    { label: t('كلمة المرور', 'Password'), value: <span data-type="secret"><L.ValueChange before="" after="" type="secret" /></span> },
  ]}
  />
);

export const TwoLanguages: Sample = () => (
  <>
    <div lang="ar" dir="rtl"><L.LozemaProvider language="ar"><L.CopyButton value="1042" label="نسخ الرقم" /> <L.DateText value="2026-12-22" /></L.LozemaProvider></div>
    <div lang="en" dir="ltr"><L.LozemaProvider language="en"><L.CopyButton value="1042" label="Copy the number" /> <L.DateText value="2026-12-22" /></L.LozemaProvider></div>
  </>
);

export const ThemeProviderLooks: Sample = ({ t }) => {
  const { language } = L.useReader();
  return (
    <div className="lib-cards">
      {(['haly', 'haly-red', 'lozema-white', 'azure-classic', 'azure-accessible', 'azure-dark', 'contrast', 'device'] as const).map(look => (
        <div key={look} data-look={look}>
          <Shell.ThemeProvider part language={language} theme={look}>
            <Content.Card title={look}><L.Button variant="main">{t('حفظ', 'Save')}</L.Button></Content.Card>
          </Shell.ThemeProvider>
        </div>
      ))}
    </div>
  );
};

export const ThemeProviderDirections: Sample = () => (
  <div className="lib-cards">
    {(['rtl', 'ltr'] as const).map(direction => (
      <Shell.ThemeProvider key={direction} part language="ar" direction={direction}>
        <Content.Card title={direction}><L.Button icon="arrow">التالي</L.Button></Content.Card>
      </Shell.ThemeProvider>
    ))}
  </div>
);

export const ThemeProviderDigits: Sample = () => (
  <div className="lib-cards">
    {(['latn', 'arab'] as const).map(digits => (
      <div key={digits} data-digits={digits}>
        <Shell.ThemeProvider part language="ar" digits={digits}>
          <Content.Card title={digits}><L.DateText value="2026-12-22" /></Content.Card>
        </Shell.ThemeProvider>
      </div>
    ))}
  </div>
);

/* ---------- content that comes later ---------- */
export const AccordionLoads: Sample = ({ t }) => {
  const [orders, setOrders] = useState<string[] | null>(null);
  const load = async (id: string, open: boolean) => {
    if (id !== 'orders' || !open || orders) return;
    await wait(300);
    setOrders(['11077', '11076']);
  };
  return (
    <Content.Accordion
      onToggle={(id, open) => void load(id, open)}
      items={[
        { id: 'address', title: t('العنوان', 'Address'), open: true, content: t('الرياض، حي العليا', 'Olaya district, Riyadh') },
        { id: 'orders', title: t('آخر الطلبات', 'Last orders'), content: orders ? orders.map(id => <p key={id}><bdi className="lz-num">{id}</bdi></p>) : <L.Spinner label={t('جارٍ تحميل الطلبات', 'Loading the orders')} /> },
      ]}
    />
  );
};

export const ItemListMore: Sample = ({ t }) => {
  const [count, setCount] = useState(2);
  const [isLoading, setLoading] = useState(false);
  const all = [t('كرسي مكتب', 'Office chair'), t('مكتب خشبي', 'Wooden desk'), t('مصباح', 'Lamp'), t('خزانة ملفات', 'Filing cabinet')];
  const more = async () => {
    setLoading(true);
    await wait(300);
    setCount(all.length);
    setLoading(false);
  };
  return <Content.ItemList label={t('المنتجات', 'Products')} items={all.slice(0, count).map((title, at) => ({ id: String(at), title }))} loadingMore={isLoading} {...(count < all.length ? { onMore: () => void more() } : {})} />;
};

/* These stand on a helper that no application has, so their states show no code: the example of the component has it. */
/** The files of an order, with one answer of the storage that is not the usual one. */
function OrderFiles({ t, change, ...rest }: { t: Parameters<Sample>[0]['t']; change: Partial<Files.AttachmentStorage> } & Partial<Files.AttachmentManagerProps>) {
  const [storage] = useState((): Files.AttachmentStorage => ({ ...pageStorage(t, orderFiles(t), 0), ...change }));
  return <Files.AttachmentManager label={t('ملفات الطلب', 'Files of the order')} storage={storage} {...rest} />;
}
export const AttachmentsEmpty = (({ t }) => <OrderFiles t={t} change={{ list: async () => [] }} />) satisfies Sample;

export const AttachmentsLoading = (({ t }) => <OrderFiles t={t} change={{ list: unanswered }} />) satisfies Sample;

export const AttachmentsBroken = (({ t }) => <OrderFiles t={t} change={{ list: async () => { throw new Error(t('لا يوجد اتصال بالخادم', 'There is no connection to the server')); } }} />) satisfies Sample;

export const AttachmentsSlow = (({ t }) => <OrderFiles t={t} change={{ upload: async (_, { onProgress }) => { onProgress(0.4); return unanswered(); } }} />) satisfies Sample;

export const AttachmentsFail = (({ t }) => <OrderFiles t={t} change={{ upload: async () => { throw new Error(t('الصورة تالفة', 'The image is damaged')); } }} />) satisfies Sample;

export const AttachmentsDenied = (({ t }) => <OrderFiles t={t} rights={{ add: false, remove: false }} change={{ address: async () => { throw new Error(t('ليس لديك صلاحية لفتح هذا الملف', 'You do not have permission to open this file')); } }} />) satisfies Sample;

export const AttachmentsReadOnly = (({ t }) => <OrderFiles t={t} rights={{ add: false, remove: false }} change={{}} />) satisfies Sample;

export const SplitterClosed: Sample = ({ t }) => <Layout.Splitter height={160} panels={[{ id: 'orders', label: t('الطلبات', 'Orders'), size: 30, collapsible: true, collapsed: true, content: <p>{t('ثلاثة طلبات', 'Three orders')}</p> }, { id: 'order', label: t('الطلب', 'Order'), content: <p>{t('كرسيان ومكتب', 'Two chairs and a desk')}</p> }]} />;

export const SplitterFixed: Sample = ({ t }) => <Layout.Splitter disabled height={160} panels={[{ id: 'orders', label: t('الطلبات', 'Orders'), size: 30, content: <p>{t('ثلاثة طلبات', 'Three orders')}</p> }, { id: 'order', label: t('الطلب', 'Order'), content: <p>{t('كرسيان ومكتب', 'Two chairs and a desk')}</p> }]} />;

export const QrCodeEmpty: Sample = ({ t }) => <Codes.QrCode value="" label={t('رابط الطلب', 'Link of the order')} size={160} />;

export const QrCodeTooLong: Sample = ({ t }) => <Codes.QrCode value={'https://example.com/'.repeat(200)} label={t('رابط الطلب', 'Link of the order')} />;

export const ShortTextOpen: Sample = ({ t }) => <Reading.ShortText defaultOpen lines={1} text={t('اتصل العميل يوم الأحد وطلب تأجيل التسليم أسبوعًا لأن المكتب الجديد لم يجهز بعد. اتفقنا على أن يبقى الطلب في المستودع حتى نهاية الشهر دون رسوم تخزين. طلب أيضًا أن يصل المكتب مفككًا لأن المصعد ضيق.', 'The customer called on Sunday and asked to move the delivery by a week, because the new office is not ready. We agreed to keep the order in the warehouse until the end of the month without a storage fee. The desk should arrive in parts, because the lift is narrow.')} />;

export const AvatarGroupEmpty: Sample = ({ t }) => <L.Field group label={t('المسؤولون', 'Responsible')}><Reading.AvatarGroup label={t('المسؤولون', 'Responsible')} people={[]} /></L.Field>;

export const TimeRangeWrong: Sample = ({ t }) => {
  const [hours, setHours] = useState<Fields.TimeRange>({ from: '17:00', to: '09:00' });
  return <L.Field group label={t('ساعات العمل', 'Working hours')}><Fields.TimeRangePicker value={hours} onChange={setHours} /></L.Field>;
};

export const TimeRangeOff: Sample = ({ t }) => <L.Field group label={t('ساعات العمل', 'Working hours')}><Fields.TimeRangePicker disabled value={{ from: '09:00', to: '17:30' }} onChange={nothing} /></L.Field>;

export const TimeRangeRead: Sample = ({ t }) => <L.Field group label={t('ساعات العمل', 'Working hours')}><Fields.TimeRangePicker readOnly value={{ from: '09:00', to: '17:30' }} onChange={nothing} /></L.Field>;

export const QuantityWrong: Sample = ({ t }) => {
  const [weight, setWeight] = useState<{ value: number | null; unit: string }>({ value: 45, unit: 'kg' });
  return <L.Field label={t('وزن الطرد', 'Weight of the parcel')}><Fields.QuantityInput units={[{ id: 'g', text: t('جم', 'g'), factor: 1 }, { id: 'kg', text: t('كجم', 'kg'), factor: 1000 }]} max={30_000} value={weight.value} unit={weight.unit} onChange={(value, unit) => setWeight({ value, unit })} /></L.Field>;
};

export const QuantityOff: Sample = ({ t }) => <L.Field label={t('وزن الطرد', 'Weight of the parcel')}><Fields.QuantityInput disabled units={[{ id: 'g', text: t('جم', 'g'), factor: 1 }, { id: 'kg', text: t('كجم', 'kg'), factor: 1000 }]} value={2} unit="kg" onChange={nothing} /></L.Field>;

export const QuantityRead: Sample = ({ t }) => <L.Field label={t('وزن الطرد', 'Weight of the parcel')}><Fields.QuantityInput readOnly units={[{ id: 'g', text: t('جم', 'g'), factor: 1 }, { id: 'kg', text: t('كجم', 'kg'), factor: 1000 }]} value={2} unit="kg" onChange={nothing} /></L.Field>;

/** A drawn barcode in place of a camera. No code is shown here either. */
function Barcode({ t, source }: { t: Parameters<Sample>[0]['t']; source: () => Promise<MediaStream> }) {
  const [code, setCode] = useState<string | null>(null);
  return <L.Field label={t('باركود المنتج', 'Barcode of the product')}><Fields.BarcodeInput source={source} value={code} onChange={setCode} /></L.Field>;
}
export const BarcodeWrong: Sample = ({ t }) => {
  const [code, setCode] = useState<string | null>('2001234567890');
  return <L.Field label={t('باركود المنتج', 'Barcode of the product')}><Fields.BarcodeInput value={code} onChange={setCode} /></L.Field>;
};

export const BarcodeOff: Sample = ({ t }) => <L.Field label={t('باركود المنتج', 'Barcode of the product')}><Fields.BarcodeInput disabled value="2001234567893" onChange={nothing} /></L.Field>;

/** Without a barcode in the picture, so that it stays open. */
export const BarcodeAims = (({ t }) => <Barcode t={t} source={async () => barcodeStream('')} />) satisfies Sample;

export const BarcodeReads = (({ t }) => <Barcode t={t} source={async () => barcodeStream('2001234567893')} />) satisfies Sample;

export const BarcodeDenied = (({ t }) => <Barcode t={t} source={async () => { throw new DOMException('', 'NotAllowedError'); }} />) satisfies Sample;

export const AddressWrong: Sample = ({ t }) => {
  const [address, setAddress] = useState<Fields.Address>({ country: 'SA', building: '29', street: t('شارع العليا', 'Olaya Street'), short: 'RRRD29' });
  return <L.Field group label={t('عنوان الشحن', 'Shipping address')}><Fields.AddressEditor showProblems value={address} onChange={setAddress} /></L.Field>;
};

export const AddressOff: Sample = ({ t }) => <L.Field group label={t('عنوان الشحن', 'Shipping address')}><Fields.AddressEditor disabled value={{ country: 'EG', region: 'EG-C', city: t('مدينة نصر', 'Nasr City'), street: t('شارع مكرم عبيد', 'Makram Ebeid Street'), building: '14', floor: '3', unit: '12', landmark: t('بجوار الصيدلية', 'Beside the pharmacy') }} onChange={nothing} /></L.Field>;

export const AddressRead: Sample = ({ t }) => <L.Field group label={t('عنوان الشحن', 'Shipping address')}><Fields.AddressEditor readOnly value={{ country: 'EG', region: 'EG-C', city: t('مدينة نصر', 'Nasr City'), street: t('شارع مكرم عبيد', 'Makram Ebeid Street'), building: '14', floor: '3', unit: '12', landmark: t('بجوار الصيدلية', 'Beside the pharmacy') }} onChange={nothing} /></L.Field>;

export const RuleEmpty: Sample = ({ t }) => {
  const [rule, setRule] = useState<Rules.Rule>(Rules.emptyRule);
  return <Rules.RuleBuilder value={rule} onChange={setRule} events={[{ id: 'low', text: t('قلّ مخزون منتج', 'stock of a product is low'), fields: [{ name: 'Quantity', text: t('الكمية', 'Quantity'), type: 'number' }] }]} actions={[{ id: 'notify', text: t('أبلغ شخصًا', 'tell a person'), inputs: [{ name: 'to', label: t('الشخص', 'Person'), type: 'text' }] }]} />;
};

export const RuleWrong: Sample = ({ t }) => {
  const [rule, setRule] = useState<Rules.Rule>({ event: 'low', conditions: { match: 'all', rules: [] }, steps: [{ action: 'notify', values: {} }, { action: null, values: {} }] });
  return <Rules.RuleBuilder showProblems value={rule} onChange={setRule} events={[{ id: 'low', text: t('قلّ مخزون منتج', 'stock of a product is low'), fields: [{ name: 'Quantity', text: t('الكمية', 'Quantity'), type: 'number' }] }]} actions={[{ id: 'notify', text: t('أبلغ شخصًا', 'tell a person'), inputs: [{ name: 'to', label: t('الشخص', 'Person'), type: 'text' }] }]} />;
};

export const RuleOff: Sample = ({ t }) => <Rules.RuleBuilder disabled value={{ event: 'low', conditions: { match: 'all', rules: [{ field: 'Quantity', operator: 'less', value: 5 }] }, steps: [{ action: 'notify', values: { to: t('سارة', 'Sara') } }] }} onChange={nothing} events={[{ id: 'low', text: t('قلّ مخزون منتج', 'stock of a product is low'), fields: [{ name: 'Quantity', text: t('الكمية', 'Quantity'), type: 'number' }] }]} actions={[{ id: 'notify', text: t('أبلغ شخصًا', 'tell a person'), inputs: [{ name: 'to', label: t('الشخص', 'Person'), type: 'text' }] }]} />;

export const RecurrenceWrong: Sample = ({ t }) => {
  const [rule, setRule] = useState<Rules.Recurrence>({ start: '2026-12-27', every: 1, unit: 'week', weekdays: [], until: null });
  return <L.FormSection title={t('جرد المخزن', 'Stock count')}><Rules.RecurrenceEditor showProblems value={rule} onChange={setRule} /></L.FormSection>;
};

export const RecurrenceOff: Sample = ({ t }) => <L.FormSection title={t('جرد المخزن', 'Stock count')}><Rules.RecurrenceEditor disabled preview={0} value={{ start: '2026-12-27', every: 1, unit: 'day' }} onChange={nothing} /></L.FormSection>;

export const RecurrenceMonthly: Sample = ({ t }) => {
  const [rule, setRule] = useState<Rules.Recurrence>({ start: '2026-12-31', every: 1, unit: 'month', times: 4 });
  return <L.FormSection title={t('إغلاق الحسابات', 'Closing the books')}><Rules.RecurrenceEditor value={rule} onChange={setRule} /></L.FormSection>;
};

export const ComparisonSame: Sample = ({ t }) => <Compared.ComparisonViewer label={t('نسختان من الطلب', 'Two versions of the order')} records={[{ id: '1', title: t('النسخة 1', 'Version 1') }, { id: '2', title: t('النسخة 2', 'Version 2') }]} fields={[{ id: 'city', label: t('المدينة', 'City'), values: [t('جدة', 'Jeddah'), t('جدة', 'Jeddah')] }, { id: 'total', label: t('الإجمالي', 'Total'), values: [840, 840] }]} />;

export const ComparisonLoading: Sample = ({ t }) => <Compared.ComparisonViewer loading label={t('نسختان من الطلب', 'Two versions of the order')} records={[]} fields={[]} />;

export const ComparisonEmpty: Sample = ({ t }) => <Compared.ComparisonViewer label={t('نسختان من الطلب', 'Two versions of the order')} records={[]} fields={[]} />;

export const HeatmapTones: Sample = ({ t }) => <Heat.Heatmap numbers={false} title={t('الزيارات حسب الأسبوع', 'Visits by week')} rows={[{ id: 'web', text: t('الموقع', 'Website') }, { id: 'app', text: t('التطبيق', 'App') }]} columns={[1, 2, 3, 4].map(week => ({ id: String(week), text: String(week) }))} values={[[120, 180, 260, 410], [90, 60, 300, 520]]} />;

export const HeatmapLoading: Sample = ({ t }) => <Heat.Heatmap loading title={t('الزيارات حسب الأسبوع', 'Visits by week')} rows={[]} columns={[]} values={[]} />;

export const HeatmapEmpty: Sample = ({ t }) => <Heat.Heatmap title={t('الزيارات حسب الأسبوع', 'Visits by week')} rows={[]} columns={[]} values={[]} empty={t('لا زيارات في هذا الشهر بعد', 'No visits in this month yet')} />;

export const ArrangeGrid: Sample = ({ t }) => {
  const [order, setOrder] = useState(['cover', 'front', 'side', 'back', 'size']);
  const names: Record<string, string> = { cover: t('الغلاف', 'Cover'), front: t('من الأمام', 'Front'), side: t('من الجانب', 'Side'), back: t('من الخلف', 'Back'), size: t('المقاسات', 'Sizes') };
  return <Arranged.Arrange layout="grid" label={t('صور المنتج', 'Pictures of the product')} items={order.map(id => ({ id, label: names[id]!, fixed: id === 'cover' }))} onChange={setOrder} />;
};

export const ArrangeOff: Sample = ({ t }) => <Arranged.Arrange disabled label={t('خطوات الموافقة', 'Steps of the approval')} items={[{ id: 'lead', label: t('المدير المباشر', 'Direct manager') }, { id: 'finance', label: t('المالية', 'Finance') }]} onChange={nothing} />;

export const ArrangeEmpty: Sample = ({ t }) => <Arranged.Arrange label={t('خطوات الموافقة', 'Steps of the approval')} items={[]} onChange={nothing} empty={t('لا خطوات بعد', 'No steps yet')} />;

export const SchedulerWeek: Sample = ({ t }) => {
  const [date, setDate] = useState('2026-12-22');
  const [view, setView] = useState<Plans.SchedulerView>('week');
  const rooms = [{ id: 'large', text: t('القاعة الكبيرة', 'Large room'), detail: t('20 مقعدًا', '20 seats') }, { id: 'small', text: t('القاعة الصغيرة', 'Small room'), detail: t('6 مقاعد', '6 seats') }];
  const [events, setEvents] = useState<readonly Plans.SchedulerEvent[]>([
    { id: 'daily', title: t('اجتماع يومي', 'Daily meeting'), row: 'small', start: '2026-12-20T06:00:00Z', end: '2026-12-20T06:30:00Z', days: ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24'], tone: 'info', fixed: true },
    { id: 'offer', title: t('عرض للعميل', 'Offer to a customer'), row: 'large', start: '2026-12-22T10:00:00Z', end: '2026-12-22T11:30:00Z', tone: 'success' },
  ]);
  return <Plans.Scheduler label={t('حجز القاعات', 'Room bookings')} rows={rooms} events={events} view={view} onViewChange={setView} date={date} onDateChange={setDate} work={{ from: '08:00', to: '16:00', days: [0, 1, 2, 3, 4] }} onChange={({ event, start, end, row }) => setEvents(events.map(one => (one.id === event.id ? { ...one, start, end, row } : one)))} />;
};

export const SchedulerMonth: Sample = ({ t }) => {
  const [date, setDate] = useState('2026-12-22');
  const [view, setView] = useState<Plans.SchedulerView>('month');
  const [events, setEvents] = useState<readonly Plans.SchedulerEvent[]>([
    { id: 'count', title: t('جرد المخزن', 'Stock count'), row: 'sara', start: '2026-12-20T05:00:00Z', end: '2026-12-22T13:00:00Z', tone: 'info' },
    { id: 'visit', title: t('زيارة عميل', 'Customer visit'), row: 'sara', start: '2026-12-22T09:00:00Z', end: '2026-12-22T10:00:00Z', tone: 'success' },
    { id: 'repair', title: t('صيانة الرافعة', 'Forklift service'), row: 'omar', start: '2026-12-22T07:00:00Z', end: '2026-12-23T12:00:00Z', tone: 'warning' },
    { id: 'move', title: t('نقل الأرفف', 'Move the shelves'), row: 'huda', start: '2026-12-23T06:00:00Z', end: '2026-12-24T12:00:00Z', tone: 'info', fixed: true },
  ]);
  return (
    <Plans.Scheduler
      label={t('خطة الفريق', 'Plan of the team')}
      rows={[{ id: 'sara', text: t('سارة', 'Sara'), detail: t('الاستلام', 'Receiving') }, { id: 'omar', text: t('عمر', 'Omar'), detail: t('التجهيز', 'Packing') }, { id: 'huda', text: t('هدى', 'Huda'), detail: t('من الأحد إلى الأربعاء', 'Sunday to Wednesday'), work: { from: '09:00', to: '14:00', days: [0, 1, 2, 3] } }]}
      events={events}
      views={['day', 'week', 'month']}
      view={view}
      onViewChange={setView}
      date={date}
      onDateChange={setDate}
      work={{ from: '08:00', to: '16:00', days: [0, 1, 2, 3, 4] }}
      specialDays={[{ date: '2026-12-24', text: t('عطلة رسمية', 'Public holiday') }, { date: '2026-12-20', text: t('إجازة', 'Leave'), row: 'omar' }, { date: '2026-12-21', text: t('إجازة', 'Leave'), row: 'omar' }]}
      legend={[{ tone: 'info', text: t('عمل داخلي', 'Work inside') }, { tone: 'success', text: t('مع العملاء', 'With customers') }, { tone: 'warning', text: t('صيانة', 'Service') }]}
      onChange={({ event, start, end, row }) => setEvents(events.map(one => (one.id === event.id ? { ...one, start, end, row } : one)))}
      onCopy={({ event, start, end, row }) => setEvents([...events, { ...event, id: `copy-${events.length}`, start, end, row, days: undefined, fixed: undefined }])}
    />
  );
};

export const SchedulerHours: Sample = ({ t }) => {
  const [events, setEvents] = useState<readonly Plans.SchedulerEvent[]>([
    { id: 'desk', title: t('استقبال الزوار', 'Front desk'), row: 'mona', start: '2026-12-22T06:00:00Z', end: '2026-12-22T09:00:00Z', tone: 'info' },
    { id: 'calls', title: t('متابعة الاتصالات', 'Follow up calls'), row: 'ali', start: '2026-12-22T12:00:00Z', end: '2026-12-22T14:00:00Z' },
  ]);
  return (
    <Plans.Scheduler
      label={t('ورديات الاستقبال', 'Shifts of the front desk')}
      rows={[{ id: 'mona', text: t('منى', 'Mona'), detail: t('صباحًا', 'Mornings'), work: { from: '08:00', to: '13:00' } }, { id: 'ali', text: t('علي', 'Ali'), detail: t('مساءً', 'Afternoons'), work: { from: '13:00', to: '18:00' } }, { id: 'nour', text: t('نور', 'Nour'), detail: t('طوال اليوم', 'All day') }]}
      events={events}
      view="day"
      onViewChange={nothing}
      date="2026-12-22"
      onDateChange={nothing}
      specialDays={[{ date: '2026-12-22', text: t('تدريب الإخلاء 11:00', 'Fire drill at 11:00'), open: true }, { date: '2026-12-22', text: t('إجازة', 'Leave'), row: 'nour' }]}
      onChange={({ event, start, end, row }) => setEvents(events.map(one => (one.id === event.id ? { ...one, start, end, row } : one)))}
    />
  );
};

export const SchedulerLocked: Sample = ({ t }) => {
  const [date, setDate] = useState('2026-12-22');
  return <Plans.Scheduler readOnly label={t('حجز القاعات', 'Room bookings')} rows={[{ id: 'large', text: t('القاعة الكبيرة', 'Large room') }]} events={[{ id: 'offer', title: t('عرض للعميل', 'Offer to a customer'), row: 'large', start: '2026-12-22T10:00:00Z', end: '2026-12-22T11:30:00Z' }]} view="day" onViewChange={nothing} date={date} onDateChange={setDate} />;
};

export const SchedulerLoading: Sample = ({ t }) => <Plans.Scheduler loading label={t('حجز القاعات', 'Room bookings')} rows={[]} events={[]} view="day" onViewChange={nothing} date="2026-12-22" onDateChange={nothing} />;

export const SchedulerEmpty: Sample = ({ t }) => <Plans.Scheduler label={t('حجز القاعات', 'Room bookings')} rows={[]} events={[]} view="day" onViewChange={nothing} date="2026-12-22" onDateChange={nothing} empty={t('لا قاعات بعد', 'No rooms yet')} />;

export const GanttTooEarly: Sample = ({ t }) => {
  const [tasks, setTasks] = useState<readonly Plans.GanttTask[]>([
    { id: 'order', text: t('طلب الأجهزة', 'Order the devices'), start: '2026-12-20', end: '2026-12-26', progress: 60 },
    { id: 'train', text: t('تدريب الفريق', 'Train the team'), start: '2026-12-24', end: '2026-12-30', after: ['order'] },
  ]);
  return <Plans.GanttChart label={t('نظام المخزن', 'Stock system')} tasks={tasks} scale="days" onChange={({ id, start, end }) => setTasks(tasks.map(task => (task.id === id ? { ...task, start, end } : task)))} />;
};

export const GanttLinks: Sample = ({ t }) => {
  const [tasks, setTasks] = useState<readonly Plans.GanttTask[]>([
    { id: 'write', text: t('كتابة الدليل', 'Write the guide'), start: '2026-12-20', end: '2026-12-26', progress: 70, daysOff: [5] },
    { id: 'translate', text: t('ترجمته', 'Translate it'), start: '2026-12-23', end: '2026-12-29', after: [{ id: 'write', kind: 'startToStart', days: 3 }, { id: 'write', kind: 'endToEnd', days: 2 }] },
    { id: 'print', text: t('الطباعة', 'Printing'), start: '2027-01-01', end: '2027-01-03', after: [{ id: 'translate', days: 2 }] },
    { id: 'support', text: t('الدعم القديم', 'The old support'), start: '2026-12-21', end: '2027-01-02', after: [{ id: 'print', kind: 'startToEnd' }] },
  ]);
  return <Plans.GanttChart label={t('دليل المستخدم', 'User guide')} tasks={tasks} scale="days" daysOff={[5, 6]} onChange={({ id, start, end }) => setTasks(tasks.map(task => (task.id === id ? { ...task, start, end } : task)))} onLinksChange={({ id, after }) => setTasks(tasks.map(task => (task.id === id ? { ...task, after } : task)))} />;
};

export const GanttNewDates: Sample = ({ t }) => {
  const [tasks, setTasks] = useState<readonly (Plans.GanttTask & Plan.PlanTask)[]>([
    { id: 'empty', text: t('إخلاء المكتب', 'Empty the office'), start: '2026-12-20', end: '2026-12-24' },
    { id: 'paint', text: t('الطلاء', 'Paint the walls'), start: '2026-12-22', end: '2026-12-24', after: ['empty'] },
    { id: 'desks', text: t('تركيب المكاتب', 'Set up the desks'), start: '2026-12-27', end: '2026-12-28', after: ['paint'], notAfter: '2026-12-31' },
    { id: 'sign', text: t('لوحة المدخل', 'Sign at the door'), start: '2026-12-23', end: '2026-12-24' },
  ]);
  const [plan, setPlan] = useState<Plan.DatePlan | null>(null);
  const reader = L.useReader();
  const name = (id: string) => tasks.find(task => task.id === id)?.text ?? id;
  const names = (ids: readonly string[]) => ids.map(name).join(t('، ثم ', ', then '));
  const apply = () => {
    setTasks(tasks.map(task => ({ ...task, ...plan?.changes.filter(one => one.id === task.id).map(({ start, end }) => ({ start, end }))[0] })));
    setPlan(null);
  };
  return (
    <>
      <p><L.Button icon="calendar" onClick={() => setPlan(Plan.planDates(tasks, { daysOff: [5, 6] }))}>{t('اقترح تواريخ جديدة', 'Propose new dates')}</L.Button></p>
      <Plans.GanttChart label={t('تجهيز المكتب', 'Setting up the office')} tasks={tasks} scale="days" daysOff={[5, 6]} onChange={({ id, start, end }) => setTasks(tasks.map(task => (task.id === id ? { ...task, start, end } : task)))} />
      <L.Dialog
        open={plan !== null} onClose={() => setPlan(null)} title={t('التواريخ المقترحة', 'Proposed dates')}
        footer={<><L.CloseButton>{t('إلغاء', 'Cancel')}</L.CloseButton>{plan?.changes.length ? <L.Button variant="main" onClick={apply}>{t('انقل المهام', 'Move the tasks')}</L.Button> : null}</>}
      >
        {plan?.circle.length ? <p>{t('مهام ينتظر بعضها بعضًا، ولا يمكن حساب تواريخها: ', 'Tasks that wait for each other, so there are no dates for them: ')}<bdi>{names(plan.circle)}</bdi></p> : null}
        {plan && !plan.circle.length && !plan.changes.length ? <p>{t('كل المهام في مواعيدها.', 'Every task is where it should be.')}</p> : null}
        <ul>{plan?.changes.map(one => <li key={one.id}><strong><bdi>{name(one.id)}</bdi></strong> {t('من', 'from')} {formatDate(one.was.start, reader)} {t('إلى', 'to')} {formatDate(one.start, reader)}{t('، وتنتهي', ', and ends')} {formatDate(one.end, reader)}</li>)}</ul>
        {plan?.problems.map(one => <p key={`${one.id} ${one.kind}`}>{one.kind === 'tooLate' ? t('تنتهي بعد آخر موعد لها: ', 'Ends after its last day: ') : t('لا يمكن نقلها: ', 'Cannot be moved: ')}<bdi>{name(one.id)}</bdi> ({formatDate(one.day, reader)})</p>)}
        {plan?.chain.length ? <p className="lz-muted">{t('ما يحدد نهاية الخطة: ', 'What sets the end of the plan: ')}<bdi>{names(plan.chain)}</bdi></p> : null}
      </L.Dialog>
    </>
  );
};

export const GanttLocked: Sample = ({ t }) => <Plans.GanttChart readOnly label={t('خطة العام', 'Plan of the year')} scale="months" tasks={[{ id: 'a', text: t('الدراسة', 'Research'), start: '2026-09-01', end: '2026-10-15', progress: 100, tone: 'success' }, { id: 'b', text: t('البناء', 'Building'), start: '2026-10-16', end: '2027-02-28', progress: 45, after: ['a'] }]} />;

export const GanttLoading: Sample = ({ t }) => <Plans.GanttChart loading label={t('خطة العام', 'Plan of the year')} tasks={[]} />;

export const GanttEmpty: Sample = ({ t }) => <Plans.GanttChart label={t('خطة العام', 'Plan of the year')} tasks={[]} empty={t('لا مهام في هذه الخطة بعد', 'No tasks in this plan yet')} />;

export const LoadWeeks: Sample = ({ t }) => <Load.ResourceLoad label={t('عمل الفريق', 'Work of the team')} people={[{ id: 'sara', text: t('سارة', 'Sara') }, { id: 'omar', text: t('عمر', 'Omar'), hours: 6 }]} daysOff={[5, 6]} tasks={[{ id: 'a', text: t('الفحص', 'Checking'), start: '2026-12-06', end: '2026-12-17' }, { id: 'b', text: t('الإصلاح', 'Repairs'), start: '2026-12-17', end: '2027-01-07' }]} work={[{ task: 'a', person: 'sara', hours: 6 }, { task: 'b', person: 'sara', hours: 3 }, { task: 'b', person: 'omar' }]} />;

export const LoadMonths: Sample = ({ t }) => <Load.ResourceLoad scale="months" label={t('عمل العام', 'Work of the year')} people={[{ id: 'sara', text: t('سارة', 'Sara') }, { id: 'omar', text: t('عمر', 'Omar'), hours: 6 }]} daysOff={[5, 6]} tasks={[{ id: 'a', text: t('الدراسة', 'Research'), start: '2026-09-01', end: '2026-10-15' }, { id: 'b', text: t('البناء', 'Building'), start: '2026-10-16', end: '2027-02-28' }]} work={[{ task: 'a', person: 'sara' }, { task: 'b', person: 'sara', hours: 2 }, { task: 'b', person: 'omar', hours: 7 }]} />;

export const LoadLoading: Sample = ({ t }) => <Load.ResourceLoad loading label={t('عمل الفريق', 'Work of the team')} people={[]} tasks={[]} work={[]} />;

export const LoadEmpty: Sample = ({ t }) => <Load.ResourceLoad label={t('عمل الفريق', 'Work of the team')} people={[]} tasks={[]} work={[]} empty={t('أضف أول شخص إلى الفريق', 'Add the first person to the team')} />;

/* ---------- days in one row, and a month in a card ---------- */
export const DateStripDays: Sample = ({ t }) => {
  const [days, setDays] = useState<readonly string[]>(['2026-12-22', '2026-12-24']);
  return <Days.DateStrip pick="days" label={t('أيام المناوبة', 'Days on duty')} value={days} onChange={setDays} />;
};

export const DateStripPeriod: Sample = ({ t }) => {
  const [days, setDays] = useState<readonly string[]>(['2026-12-23', '2026-12-26']);
  return <Days.DateStrip pick="period" label={t('أيام الإجازة', 'Days of the holiday')} value={days} onChange={setDays} />;
};

export const DateStripClosed: Sample = ({ t }) => {
  const [days, setDays] = useState<readonly string[]>(['2026-12-23']);
  return <Days.DateStrip most={7} min="2026-12-22" closed={day => (day === '2026-12-25' ? t('المخزن مغلق', 'The warehouse is closed') : false)} label={t('يوم الاستلام', 'Day to collect')} value={days} onChange={setDays} />;
};

export const CalendarCardFree: Sample = ({ t }) => {
  const [day, setDay] = useState('2026-12-24');
  return <Days.CalendarCard title={t('مواعيد المخزن', 'Events of the warehouse')} events={[{ id: 'count', title: t('جرد', 'Stock count'), start: '2026-12-28', end: '2026-12-30' }]} day={day} onDayChange={setDay} />;
};

export const CalendarCardBusy: Sample = ({ t }) => {
  const [day, setDay] = useState('2026-12-24');
  return <Days.CalendarCard busy title={t('مواعيد المخزن', 'Events of the warehouse')} events={[]} day={day} onDayChange={setDay} />;
};

/* ---------- more that a component can do ---------- */
export const ButtonIconEnd: Sample = ({ t }) => <L.Button variant="main" iconEnd="next">{t('التالي', 'Next')}</L.Button>;

export const ComboboxFree: Sample = ({ t }) => {
  const [reason, setReason] = useState<string | null>(t('تأخر الشحن', 'Late delivery'));
  const items = [t('تأخر الشحن', 'Late delivery'), t('غيّر العميل رأيه', 'The customer changed their mind'), t('مقاس غير مناسب', 'Wrong size')].map(text => ({ value: text, text }));
  return <L.Field label={t('سبب الإرجاع', 'Reason for the return')} hint={t('اختر سببًا أو اكتب غيره', 'Choose a reason or write another one')}><L.Combobox free clearable items={items} value={reason} onChange={setReason} /></L.Field>;
};

export const MultiSelectAll: Sample = ({ t }) => {
  const items = [t('مكاتب', 'Desks'), t('كراسي', 'Chairs'), t('إضاءة', 'Lamps'), t('خزائن', 'Cabinets'), t('كنب', 'Couches')].map((text, at) => ({ value: String(at), text }));
  const [chosen, setChosen] = useState<string[]>([]);
  return <L.Field label={t('الفئات', 'Categories')}><L.MultiSelect all items={items} value={chosen} onChange={setChosen} /></L.Field>;
};

export const ComboboxGroups: Sample = ({ t }) => {
  const [city, setCity] = useState<string | null>('jeddah');
  const [saudi, egypt] = [t('السعودية', 'Saudi Arabia'), t('مصر', 'Egypt')];
  const items = [{ value: 'riyadh', text: t('الرياض', 'Riyadh'), group: saudi }, { value: 'cairo', text: t('القاهرة', 'Cairo'), group: egypt }, { value: 'jeddah', text: t('جدة', 'Jeddah'), group: saudi }, { value: 'alexandria', text: t('الإسكندرية', 'Alexandria'), group: egypt }];
  return <L.Field label={t('المدينة', 'City')}><L.Combobox items={items} value={city} onChange={setCity} /></L.Field>;
};

export const MultiSelectGroups: Sample = ({ t }) => {
  const [chosen, setChosen] = useState<string[]>(['desks']);
  const [office, home] = [t('المكتب', 'Office'), t('المنزل', 'Home')];
  const items = [{ value: 'desks', text: t('مكاتب', 'Desks'), group: office }, { value: 'chairs', text: t('كراسي', 'Chairs'), group: office }, { value: 'carpets', text: t('سجاد', 'Carpets'), group: home }, { value: 'couches', text: t('كنب', 'Couches'), group: home }];
  return <L.Field label={t('الفئات', 'Categories')}><L.MultiSelect all items={items} value={chosen} onChange={setChosen} /></L.Field>;
};

export const ItemListGroups: Sample = ({ t }) => {
  const [today, before] = [t('اليوم', 'Today'), t('أمس', 'Yesterday')];
  return <Content.ItemList label={t('آخر الطلبات', 'Latest orders')} items={[{ id: '1', title: t('الطلب 11077', 'Order 11077'), href: '#11077', group: today }, { id: '2', title: t('الطلب 11076', 'Order 11076'), href: '#11076', group: today }, { id: '3', title: t('الطلب 11075', 'Order 11075'), href: '#11075', group: before }]} />;
};

export const CalendarWeeks: Sample = ({ t }) => {
  const [day, setDay] = useState<string | null>('2026-12-22');
  return <L.LozemaProvider language={t('ar', 'en') as 'ar' | 'en'} dates={{ weekNumbers: true, weekStart: 1, now: '2026-12-22T09:00:00Z' }}><L.Calendar value={day} onChange={setDay} /></L.LozemaProvider>;
};

export const DatePickerClearable: Sample = ({ t }) => {
  const [day, setDay] = useState<string | null>('2026-12-22');
  return <L.Field label={t('تاريخ الانتهاء', 'End date')}><L.DatePicker clearable value={day} onChange={setDay} /></L.Field>;
};

export const DateRangeTwoMonths: Sample = ({ t }) => {
  const [period, setPeriod] = useState<L.DateRange>({ from: '2026-12-22', to: '2027-01-05' });
  return <L.Field label={t('الإجازة', 'Holiday')} group><L.DateRangePicker twoMonths value={period} onChange={setPeriod} /></L.Field>;
};

export const WizardVertical: Sample = ({ t }) => {
  const [step, setStep] = useState(2);
  const names = [t('الشركة', 'Company'), t('العنوان', 'Address'), t('الضرائب', 'Taxes'), t('الشحن', 'Shipping'), t('الدفع', 'Payment'), t('المراجعة', 'Review')];
  return <L.Wizard vertical label={t('إعداد المتجر', 'Set up the store')} current={step} onStep={setStep} onFinish={nothing} steps={names.map((title, at) => ({ id: String(at), title, content: <L.Field label={title}><L.TextInput /></L.Field> }))} />;
};

export const ItemListChosen: Sample = ({ t }) => {
  const [chosen, setChosen] = useState(['1']);
  return <Content.ItemList label={t('المنتجات', 'Products')} chosen={chosen} onChoose={setChosen} items={[t('كرسي مكتب', 'Office chair'), t('مصباح', 'Lamp'), t('خزانة', 'Cabinet')].map((title, at) => ({ id: String(at), title }))} />;
};

export const SliderMarks: Sample = ({ t }) => {
  const [stock, setStock] = useState(20);
  return <L.Field label={t('حد إعادة الطلب', 'Reorder level')}><Advanced.Slider value={stock} onChange={setStock} marks={[{ value: 0 }, { value: 20, text: t('المعتاد', 'Usual') }, { value: 75, text: t('موسم', 'Season') }]} /></L.Field>;
};

export const RangeSliderMarks: Sample = ({ t }) => {
  const [price, setPrice] = useState<[number, number]>([200, 600]);
  return <L.Field group label={t('السعر', 'Price')}><Advanced.RangeSlider value={price} onChange={setPrice} max={1000} step={50} marks={[{ value: 0 }, { value: 500, text: t('المتوسط', 'Average') }, { value: 1000 }]} /></L.Field>;
};

export const LineChartNotes: Sample = ({ t }) => <Charts.LineChart title={t('الطلبات', 'Orders')} summary={t('قفزت الطلبات يوم العرض.', 'Orders jumped on the day of the offer.')} axis={t('اليوم', 'Day')} categories={['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22']} series={[{ id: 'orders', name: t('الطلبات', 'Orders'), values: [31, 29, 74, 40, 38] }]} notes={[{ at: 2, text: t('بدأ عرض نهاية السنة', 'The offer of the year\'s end began') }]} />;

export const ColumnChartNotes: Sample = ({ t }) => <Charts.ColumnChart title={t('المبيعات', 'Sales')} summary={t('ديسمبر هو الأعلى.', 'December is the highest.')} axis={t('الشهر', 'Month')} categories={[t('أكتوبر', 'October'), t('نوفمبر', 'November'), t('ديسمبر', 'December')]} series={[{ id: 'sales', name: t('المبيعات', 'Sales'), values: [310, 290, 740] }]} notes={[{ at: 2, text: t('فُتح الفرع الثاني', 'The second branch opened') }]} />;

export const RichTextPlaceholders: Sample = ({ t }) => {
  const [text, setText] = useState(`<p>${t('مرحبًا {{customer}}، طلبك في الطريق.', 'Hello {{customer}}, your order is on its way.')}</p>`);
  return <L.Field label={t('رسالة الشحن', 'Message about the delivery')}><Rich.RichTextEditor value={text} onChange={setText} placeholders={[{ name: 'customer', text: t('اسم العميل', 'Name of the customer') }, { name: 'order', text: t('رقم الطلب', 'Number of the order') }]} /></L.Field>;
};

export const RichTextPictures: Sample = ({ t }) => {
  const address = new URL(pictures.chairFront, document.baseURI).pathname;
  const [text, setText] = useState(`<p>${t('كرسي بظهر شبكي وارتفاع يتغير.', 'A chair with a mesh back and a height that changes.')}</p><img src="${address}" alt="${t('الكرسي من الأمام', 'The chair from the front')}" data-size="small" data-place="start"><p data-align="center">${t('الضمان سنتان.', 'Two years of warranty.')}</p>`);
  /* The application saves the file and answers with its address. */
  const upload = async () => {
    await wait(600);
    return address;
  };
  return <L.Field label={t('وصف المنتج', 'Description of the product')}><Rich.RichTextEditor value={text} onChange={setText} pictures={RichPictures.textPictures({ upload, maxSize: 5_242_880 })} /></L.Field>;
};

export const RichTextFewTools: Sample = ({ t }) => {
  const [text, setText] = useState(`<p>${t('اتصل بالعميل قبل التسليم.', 'Call the customer before the delivery.')}</p>`);
  return <L.Field label={t('ملاحظة', 'Note')}><Rich.RichTextEditor value={text} onChange={setText} tools={['bold', 'bullets', 'link', 'undo']} /></L.Field>;
};

export const CommentThreadKept: Sample = ({ t }) => {
  const [gone, setGone] = useState<string[]>(['1']);
  const said = [
    { id: '1', author: { name: 'Mona Ali' }, at: '2026-12-20T09:00:00Z', text: t('رقم خاطئ', 'Wrong number') },
    { id: '2', author: { name: 'Sami Omar' }, at: '2026-12-20T10:00:00Z', text: t('هذا إيصال التسليم.', 'This is the receipt of the delivery.'), own: true, files: [{ id: 'receipt', name: 'receipt-1042.pdf', size: 184_320, href: '#receipt' }] },
  ];
  return <Records.CommentThread comments={said.map(one => ({ ...one, deleted: gone.includes(one.id) }))} onAdd={async () => undefined} onDelete={async id => setGone([...gone, id])} attach={{ accept: '.pdf,image/*', maxFiles: 5, upload: async file => file.name }} />;
};

/* ---------- special charts ---------- */
export const SankeyEmpty: Sample = ({ t }) => <Special.SankeyChart title={t('حركة البضاعة', 'How goods move')} summary={t('لا حركة بعد.', 'Nothing has moved yet.')} nodes={[]} links={[]} />;

export const TreeMapPlain: Sample = ({ t }) => (
  <Special.TreeMap
    height={200}
    title={t('الطلبات حسب المدينة', 'Orders by city')}
    summary={t('الرياض وجدة أكثر من النصف.', 'Riyadh and Jeddah are more than half.')}
    items={[{ id: 'riyadh', name: t('الرياض', 'Riyadh'), value: 420 }, { id: 'jeddah', name: t('جدة', 'Jeddah'), value: 310 }, { id: 'dammam', name: t('الدمام', 'Dammam'), value: 180 }, { id: 'cairo', name: t('القاهرة', 'Cairo'), value: 160 }, { id: 'abha', name: t('أبها', 'Abha'), value: 60 }, { id: 'tabuk', name: t('تبوك', 'Tabuk'), value: 25 }, { id: 'hail', name: t('حائل', 'Hail'), value: 8 }]}
  />
);

export const TreeMapEmpty: Sample = ({ t }) => <Special.TreeMap title={t('الطلبات حسب المدينة', 'Orders by city')} summary={t('لا طلبات بعد.', 'No orders yet.')} items={[]} />;

export const PolarHours: Sample = ({ t }) => (
  <Special.PolarChart
    type="bars"
    title={t('الطلبات حسب الساعة', 'Orders by hour')}
    summary={t('أكثر الطلبات بين الثامنة والعاشرة مساءً.', 'Most orders come between eight and ten in the evening.')}
    axis={t('الساعة', 'Hour')}
    categories={['0', '2', '4', '6', '8', '10', '12', '14', '16', '18', '20', '22']}
    series={[{ id: 'orders', name: t('الطلبات', 'Orders'), values: [18, 6, 2, 5, 22, 41, 48, 39, 44, 61, 86, 57] }]}
  />
);

export const PolarGap: Sample = ({ t }) => (
  <Special.PolarChart
    height={240}
    title={t('تقييم مورد جديد', 'Rating of a new supplier')}
    summary={t('لم يُقيَّم الدعم بعد.', 'The support is not rated yet.')}
    axis={t('المعيار', 'Criterion')}
    categories={[t('الجودة', 'Quality'), t('السرعة', 'Speed'), t('السعر', 'Price'), t('الدعم', 'Support'), t('الالتزام', 'Reliability')]}
    series={[{ id: 'new', name: t('التقييم', 'Rating'), values: [7, 8, 6, null, 9] }]}
  />
);

export const PolarEmpty: Sample = ({ t }) => <Special.PolarChart title={t('الطلبات حسب الساعة', 'Orders by hour')} summary={t('لا طلبات بعد.', 'No orders yet.')} axis={t('الساعة', 'Hour')} categories={[]} series={[]} />;

export const RangePlain: Sample = ({ t }) => {
  const [range, setRange] = useState<readonly [number, number]>([1, 3]);
  return <Special.RangeSelector label={t('مراحل المشروع', 'Phases of the project')} categories={[t('دراسة', 'Research'), t('تصميم', 'Design'), t('بناء', 'Building'), t('اختبار', 'Testing'), t('تشغيل', 'Launch')]} value={range} onChange={setRange} />;
};

export const RangeOff: Sample = ({ t }) => <Special.RangeSelector disabled label={t('فترة التقرير', 'Period of the report')} categories={['2026-01-01', '2026-02-01', '2026-03-01', '2026-04-01', '2026-05-01', '2026-06-01']} values={[3, 5, 4, 8, 7, 9]} value={[2, 4]} onChange={nothing} />;

export const FlowDown: Sample = ({ t }) => (
  <Flow.FlowDiagram
    direction="down"
    label={t('اعتماد المصروف', 'Approval of an expense')}
    nodes={[
      { id: 'sent', name: t('إرسال المصروف', 'Expense sent'), kind: 'end' },
      { id: 'large', name: t('أكثر من 5,000؟', 'More than 5,000?'), kind: 'decision' },
      { id: 'manager', name: t('المدير المباشر', 'Line manager'), note: t('وافق اليوم', 'Agreed today'), tone: 'success' },
      { id: 'finance', name: t('المدير المالي', 'Finance manager'), note: t('ينتظر منذ يومين', 'Waiting for two days'), tone: 'warning' },
      { id: 'paid', name: t('الدفع', 'Payment'), kind: 'end' },
    ]}
    links={[
      { from: 'sent', to: 'manager' }, { from: 'manager', to: 'large' }, { from: 'large', to: 'finance', name: t('نعم', 'Yes') },
      { from: 'large', to: 'paid', name: t('لا', 'No') }, { from: 'finance', to: 'paid' }, { from: 'finance', to: 'sent', name: t('إعادة', 'Return') },
    ]}
  />
);

export const FlowEmpty: Sample = ({ t }) => <Flow.FlowDiagram label={t('مسار جديد', 'A new process')} nodes={[]} links={[]} onChange={nothing} />;

const FormulaScene = ({ t, value, ...rest }: Pick<Parameters<Sample>[0], 't'> & Partial<Formulas.FormulaEditorProps>) => {
  const [formula, setFormula] = useState(value ?? '');
  return (
    <L.Field label={t('سعر الوحدة', 'Unit price')}>
      <Formulas.FormulaEditor fields={[{ id: 'total', name: t('الإجمالي', 'Total'), type: 'number', example: 960 }, { id: 'count', name: t('العدد', 'Quantity'), type: 'number', example: 0 }]} gives="number" value={formula} onChange={setFormula} {...rest} />
    </L.Field>
  );
};
export const FormulaText = (({ t }) => <FormulaScene t={t} gives="text" value={`IF([total] > 500, "${t('كبير', 'large')}", "${t('صغير', 'small')}")`} />) satisfies Sample;
export const FormulaYesNo = (({ t }) => <FormulaScene t={t} gives="yesno" value="[total] > 500" />) satisfies Sample;
export const FormulaDate = (({ t }) => <FormulaScene t={t} gives="date" value="DATE(2026, 12, 22)" />) satisfies Sample;
export const FormulaWrong = (({ t }) => <FormulaScene t={t} value="ROUND([total] / ([count] + 1, 2)" />) satisfies Sample;
export const FormulaZero = (({ t }) => <FormulaScene t={t} value="[total] / [count]" />) satisfies Sample;
export const FormulaOff = (({ t }) => <FormulaScene t={t} disabled value="[total] / 2" />) satisfies Sample;
export const FormulaRead = (({ t }) => <FormulaScene t={t} readOnly value="[total] / 2" />) satisfies Sample;

/* As for the files of an order: one answer of the storage is not the usual one. */
function Project({ t, change = {}, first, ...rest }: { t: Parameters<Sample>[0]['t']; change?: Partial<Folders.FileStorage>; first?: ReturnType<typeof projectFiles> } & Partial<Folders.FileManagerProps>) {
  const [storage] = useState((): Folders.FileStorage => ({ ...treeStorage(t, first, 0), ...change }));
  return <Folders.FileManager label={t('ملفات المشروع', 'Files of the project')} storage={storage} {...rest} />;
}
export const FolderCards = (({ t }) => <Project t={t} view="cards" />) satisfies Sample;
export const FolderEmpty = (({ t }) => <Project t={t} first={[]} />) satisfies Sample;
export const FolderLoading = (({ t }) => <Project t={t} change={{ open: unanswered }} />) satisfies Sample;
export const FolderBroken = (({ t }) => <Project t={t} change={{ open: async () => { throw new Error(t('لا يوجد اتصال بالخادم', 'There is no connection to the server')); } }} />) satisfies Sample;
export const FolderSlow = (({ t }) => <Project t={t} change={{ upload: async (_file, _folder, { onProgress }) => { onProgress(0.4); return unanswered(); } }} />) satisfies Sample;
export const FolderFail = (({ t }) => <Project t={t} change={{ upload: async () => { throw new Error(t('لا توجد مساحة كافية', 'There is not enough room')); } }} />) satisfies Sample;
export const FolderDenied = (({ t }) => <Project t={t} change={{ remove: async () => { throw new Error(t('ليس لديك صلاحية لهذا الإجراء', 'You may not do this')); } }} />) satisfies Sample;
export const FolderReadOnly = (({ t }) => {
  const nothingElse = { rename: false, move: false, remove: false };
  return <Project t={t} change={{ open: async (folder, tools) => {
    const found = await treeStorage(t, undefined, 0).open(folder, tools);
    return { ...found, can: { addFiles: false, addFolders: false }, entries: found.entries.map(entry => ({ ...entry, can: nothingElse })) };
  } }} />;
}) satisfies Sample;

/* The files stand on a helper of the examples, as those of the storages do. */
const Viewed = ({ make, ...rest }: Omit<Documents.DocumentViewerProps, 'src'> & { make: () => string | Blob }) => {
  const [file] = useState(make);
  return <Documents.DocumentViewer src={file} height={460} {...rest} />;
};
/** A file that is lost on its way the first time. */
const unsteady = (text: string) => {
  const file = new Blob([text]);
  let tries = 0;
  file.stream = () => (tries++ ? new Blob([text]).stream() : new ReadableStream({ start: control => control.error(new Error('lost')) }));
  return file;
};
export const DocumentSheets = (({ t }) => <Viewed name={t('قائمة الأسعار.xlsx', 'Price list.xlsx')} make={() => prices(t)} />) satisfies Sample;
export const DocumentSlides = (({ t }) => <Viewed name={t('خطة الافتتاح.pptx', 'Opening plan.pptx')} make={() => launch(t)} />) satisfies Sample;

export const DocumentPicture: Sample = ({ t }) => <Documents.DocumentViewer name={t('الكرسي.jpg', 'Chair.jpg')} src={pictures.chairFront} height={460} />;

export const DocumentText = (({ t }) => <Viewed name={t('ملاحظات.txt', 'Notes.txt')} make={() => new Blob([t('اجتماع الأربعاء\n\n- مراجعة عقد التوريد\n- موعد التسليم 20 يناير', 'Meeting on Wednesday\n\n- Look at the supply contract\n- Delivery on 20 January')])} />) satisfies Sample;
export const DocumentLoading = (({ t }) => <Viewed name={t('العقد.docx', 'Contract.docx')} download={null} make={() => { const held = new Blob([]); held.stream = () => new ReadableStream(); return held; }} />) satisfies Sample;
export const DocumentBroken = (({ t }) => <Viewed name={t('العقد.docx', 'Contract.docx')} make={() => new Blob(['PK damaged'])} />) satisfies Sample;
export const DocumentGone = (({ t }) => <Viewed name={t('ملاحظات.txt', 'Notes.txt')} make={() => unsteady(t('وصل الملف في المحاولة الثانية', 'The file came at the second try'))} />) satisfies Sample;
export const DocumentLarge = (({ t }) => <Viewed name={t('التقرير السنوي.docx', 'Annual report.docx')} download="#report" maxSize={10} make={() => new Blob(['more than ten bytes'])} />) satisfies Sample;

export const DocumentUnknown: Sample = ({ t }) => <Documents.DocumentViewer name={t('المخطط.dwg', 'Floor plan.dwg')} src="#plan" height={460} />;

export const DocumentEmpty = (({ t }) => <Viewed name={t('جديد.txt', 'New.txt')} make={() => new Blob([])} />) satisfies Sample;

const PeriodScene = ({ t, value, ...rest }: Pick<Parameters<Sample>[0], 't'> & Partial<Dates.DynamicDateRangeProps>) => {
  const [period, setPeriod] = useState(value ?? null);
  return <L.Field group label={t('تاريخ الطلب', 'Order date')}><Dates.DynamicDateRange value={period} onChange={setPeriod} {...rest} /></L.Field>;
};
export const DynamicQuarter = (({ t }) => <PeriodScene t={t} value={{ kind: 'this', unit: 'quarter' }} />) satisfies Sample;
export const DynamicAround = (({ t }) => <PeriodScene t={t} value={{ kind: 'around', before: 3, after: 10 }} />) satisfies Sample;
export const DynamicBetween = (({ t }) => <PeriodScene t={t} value={{ kind: 'between', from: '2026-12-01', to: '2026-12-22' }} />) satisfies Sample;
export const DynamicOwn = (({ t }) => <PeriodScene t={t} value={{ kind: 'between', from: '2026-07-01', to: '2027-06-30' }} own={[{ text: t('السنة المالية 2026/2027', 'Fiscal year 2026/2027'), rule: { kind: 'between', from: '2026-07-01', to: '2027-06-30' } }]} offers={['this-month', 'toDate-year', 'last']} />) satisfies Sample;
export const DynamicOff = (({ t }) => <PeriodScene t={t} disabled value={{ kind: 'last', count: 3, unit: 'month' }} />) satisfies Sample;
export const DynamicRead = (({ t }) => <PeriodScene t={t} readOnly value={{ kind: 'last', count: 3, unit: 'month' }} />) satisfies Sample;

const FilterScene = ({ t, start, shown }: Pick<Parameters<Sample>[0], 't'> & { start: readonly Filters.FilterCondition[]; shown: readonly string[] }) => {
  const [conditions, setConditions] = useState(start);
  const [ids, setIds] = useState(shown);
  const filters = Filters.useConditionFilters([{ name: 'City', text: t('المدينة', 'City'), type: 'text' }, { name: 'Total', text: t('الإجمالي', 'Total'), type: 'number' }], conditions, setConditions);
  return <Filters.FilterSet filters={filters} shown={ids} usual={['City', 'Total']} onShown={setIds} search="" onSearch={nothing} onClear={() => setConditions([])} />;
};
export const FiltersHidden = (({ t }) => <FilterScene t={t} shown={['City']} start={[{ field: 'City', operator: 'without', value: t('الرياض', 'Riyadh') }, { field: 'Total', operator: 'more', value: 1500 }]} />) satisfies Sample;
export const FiltersNone = (({ t }) => <FilterScene t={t} shown={['City', 'Total']} start={[]} />) satisfies Sample;
const ConditionScene = ({ t, value, disabled }: Pick<Parameters<Sample>[0], 't'> & { value: Filters.FilterCondition | null; disabled?: boolean }) => (
  <L.Field group label={t('الإجمالي', 'Total')}><Filters.ConditionFilter disabled={disabled} field={{ name: 'Total', text: t('الإجمالي', 'Total'), type: 'number' }} value={value} onChange={nothing} /></L.Field>
);
export const ConditionEmpty = (({ t }) => <ConditionScene t={t} value={null} />) satisfies Sample;
export const ConditionBetween = (({ t }) => <ConditionScene t={t} value={{ field: 'Total', operator: 'between', value: [500, 1500] }} />) satisfies Sample;
export const ConditionOff = (({ t }) => <ConditionScene t={t} disabled value={{ field: 'Total', operator: 'more', value: 1500 }} />) satisfies Sample;
export const FilterButtonOff = (({ t }) => <L.Field group label={t('المخزون', 'Stock')}><Filters.FilterButton disabled label={t('المخزون', 'Stock')} active={null}>{null}</Filters.FilterButton></L.Field>) satisfies Sample;

export const PickerMore: Sample = ({ t }) => {
  const [open, setOpen] = useState(false);
  const products = [{ id: '001', name: t('مضخة', 'Pump') }, { id: '002', name: t('خرطوم', 'Hose') }, { id: '003', name: t('صمام', 'Valve') }];
  const fields: Pickers.FilterField[] = [{ name: 'Name', text: t('الاسم', 'Name'), type: 'text' }];
  return (
    <>
      <L.Button onClick={() => setOpen(true)}>{t('اختيار منتجات', 'Choose products')}</L.Button>
      <Pickers.RecordPicker<(typeof products)[number]>
        open={open} title={t('اختيار منتجات', 'Choose products')} onClose={() => setOpen(false)} onAnswer={() => setOpen(false)}
        columns={[{ id: 'id', title: t('الرمز', 'Code'), show: one => one.id }, { id: 'name', title: t('الاسم', 'Name'), show: one => one.name }]}
        keyOf={one => one.id} nameOf={one => one.name}
        onLoad={({ skip, take }) => Promise.resolve({ records: products.slice(skip, skip + take), total: products.length })}
        onFindCodes={codes => Promise.resolve(products.filter(one => codes.includes(one.id)).map(one => ({ code: one.id, record: one })))}
        filterFields={fields} ruleFields={fields}
      />
    </>
  );
};

export const MessagesErrors = (({ t }) => (
  <>
    <Messages.MessageCenter messages={[{ message: t('اكتب اسم المنتج.', 'Enter the name of the product.'), fieldId: 'only-name' }, { message: t('اختر التصنيف.', 'Choose a category.') }]} />
    <L.Field id="only-name" label={t('الاسم', 'Name')} error={t('اكتب اسم المنتج.', 'Enter the name of the product.')}><L.TextInput defaultValue="" /></L.Field>
  </>
)) satisfies Sample;
export const MessagesGood = (({ t }) => {
  const [messages, setMessages] = useState<readonly Messages.PageMessage[]>([{ tone: 'success', message: t('تم استيراد 38 منتجًا.', '38 products were imported.') }, { tone: 'info', message: t('تُحدَّث الأسعار الليلة.', 'The prices are updated tonight.') }]);
  return <Messages.MessageCenter messages={messages} onDismiss={gone => setMessages(messages.filter(one => one.message !== gone.message))} />;
}) satisfies Sample;
export const MessagesDialog = (({ t }) => {
  const [isOpen, setOpen] = useState(false);
  const [code, setCode] = useState('A-7');
  const { messages, put, remove } = Messages.useMessages();
  /* Each source replaces only what it said itself. */
  const save = () => {
    put('form', code ? [] : [{ message: t('اكتب الكود.', 'Enter the code.'), fieldId: 'warehouse-code' }]);
    put('server', [{ tone: 'warning', message: t('المخزن المجاور فيه أصناف بلا كود.', 'The next warehouse has items without a code.') }]);
  };
  return (
    <>
      <L.Button onClick={() => setOpen(true)}>{t('مخزن جديد', 'New warehouse')}</L.Button>
      <L.Dialog open={isOpen} title={t('مخزن جديد', 'New warehouse')} onClose={() => setOpen(false)} footer={<><Messages.MessageCenter messages={messages} onDismiss={remove} /><L.Button variant="main" onClick={save}>{t('حفظ', 'Save')}</L.Button></>}>
        <L.Field id="warehouse-code" label={t('الكود', 'Code')} {...Messages.fieldMessage(messages, 'warehouse-code')}><L.TextInput value={code} onChange={setCode} /></L.Field>
      </L.Dialog>
    </>
  );
}) satisfies Sample;
export const WorkDialogSizes: Sample = ({ t }) => {
  const [size, setSize] = useState<'sm' | 'md' | 'lg' | null>(null);
  return (
    <>
      <L.ButtonGroup label={t('المقاس عند الفتح', 'Size at first')} joined>
        <L.Button onClick={() => setSize('sm')}>{t('صغير', 'Small')}</L.Button>
        <L.Button onClick={() => setSize('md')}>{t('متوسط', 'Medium')}</L.Button>
        <L.Button onClick={() => setSize('lg')}>{t('كبير', 'Large')}</L.Button>
      </L.ButtonGroup>
      <Work.WorkDialog open={size !== null} size={size ?? 'md'} movable resizable title={t('الشروط', 'Terms')} onClose={() => setSize(null)} footer={<L.CloseButton />}>{t('يمكن الإرجاع خلال 14 يومًا.', 'Returns are possible for 14 days.')}</Work.WorkDialog>
    </>
  );
};

/* ---------- charts for reports ---------- */
export const ComboStacked: Sample = ({ t }) => (
  <Reports.ComboChart
    stacked title={t('الطلبات حسب القناة', 'Orders by channel')} summary={t('أكثر الطلبات من المتجر، وارتفع متوسط الطلب.', 'Most orders come from the shop, and the average order rose.')}
    categoryName={t('الشهر', 'Month')} categories={[t('يناير', 'Jan'), t('فبراير', 'Feb'), t('مارس', 'Mar'), t('أبريل', 'Apr')]}
    first={{ title: t('عدد الطلبات', 'Number of orders'), format: value => t(`${value} طلبًا`, `${value} orders`) }}
    second={{ title: t('متوسط الطلب بالريال', 'Average order in SAR'), format: value => t(`${value} ر.س`, `SAR ${value}`) }}
    series={[
      { id: 'shop', name: t('المتجر', 'Shop'), values: [120, 140, 150, 170], goals: [200, 210, 220, 230] },
      { id: 'phone', name: t('الهاتف', 'Phone'), values: [60, 55, 70, 80] },
      { id: 'average', name: t('متوسط الطلب', 'Average order'), as: 'line', axis: 'second', values: [310, 330, 325, 360] },
    ]}
  />
);

export const ComboOneAxis: Sample = ({ t }) => (
  <Reports.ComboChart
    title={t('الإيراد والتكلفة', 'Income and cost')} summary={t('التكلفة تحت الإيراد كل شهر.', 'The cost is below the income in every month.')}
    categoryName={t('الشهر', 'Month')} categories={[t('يناير', 'Jan'), t('فبراير', 'Feb'), t('مارس', 'Mar'), t('أبريل', 'Apr')]} first={{ title: t('بالألف ر.س', 'In thousand SAR'), format: value => t(`${value} ألف ر.س`, `SAR ${value}K`) }}
    series={[{ id: 'income', name: t('الإيراد', 'Income'), values: [80, 95, 90, 120] }, { id: 'cost', name: t('التكلفة', 'Cost'), as: 'line', values: [60, 71, 74, null] }]}
    notes={[{ at: 3, text: t('التكلفة لم تُقفل بعد.', 'The cost is not closed yet.') }]}
  />
);

export const ComboBelowZero: Sample = ({ t }) => (
  <Reports.ComboChart
    title={t('التغير في المخزون', 'Change of the stock')} summary={t('نقص المخزون في فبراير ومارس.', 'The stock fell in February and March.')}
    categoryName={t('الشهر', 'Month')} categories={[t('يناير', 'Jan'), t('فبراير', 'Feb'), t('مارس', 'Mar'), t('أبريل', 'Apr')]}
    first={{ title: t('قطع', 'Pieces'), format: value => t(`${value} قطعة`, `${value} pieces`) }} second={{ title: t('نسبة التغير', 'Change in percent'), format: value => `${value}%` }}
    series={[{ id: 'pieces', name: t('القطع', 'Pieces'), values: [40, -25, -60, 80] }, { id: 'share', name: t('النسبة', 'Share'), as: 'line', axis: 'second', values: [4, -2.5, -6.2, 8.8] }]}
  />
);

export const ComboCut: Sample = ({ t }) => (
  <Reports.ComboChart
    title={t('جودة التسليم', 'Quality of delivery')} summary={t('تحسنت النسبة نقطتين.', 'The share is two points better.')}
    categoryName={t('الشهر', 'Month')} categories={[t('يناير', 'Jan'), t('فبراير', 'Feb'), t('مارس', 'Mar'), t('أبريل', 'Apr')]}
    first={{ title: t('عدد الشحنات', 'Number of shipments'), format: value => t(`${value} شحنة`, `${value} shipments`) }} second={{ title: t('سُلّم في موعده', 'Delivered in time'), format: value => `${value}%`, cut: true }}
    series={[{ id: 'sent', name: t('الشحنات', 'Shipments'), values: [420, 460, 455, 510] }, { id: 'share', name: t('في الموعد', 'In time'), as: 'line', axis: 'second', values: [96.4, 97.1, 97.9, 98.6], goals: [97, 97, 98, 98] }]}
  />
);

/* For people who are used to time from left to right in Arabic too. */
export const ComboLtr: Sample = ({ t }) => (
  <L.LozemaProvider language={t('ar', 'en') as 'ar' | 'en'} dates={{ chartsLtr: true }}>
    <Reports.ComboChart
      time title={t('المبيعات اليومية', 'Sales by day')} summary={t('ارتفعت المبيعات في آخر يومين.', 'Sales rose in the last two days.')}
      categoryName={t('اليوم', 'Day')} categories={['2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22']}
      first={{ title: t('ر.س', 'SAR'), format: value => t(`${value} ر.س`, `SAR ${value}`) }} second={{ title: t('طلبات', 'Orders'), format: value => t(`${value} طلبًا`, `${value} orders`) }}
      series={[{ id: 'sales', name: t('المبيعات', 'Sales'), values: [900, 850, 1200, 1350] }, { id: 'orders', name: t('الطلبات', 'Orders'), as: 'line', axis: 'second', values: [11, 12, 15, 16] }]}
    />
  </L.LozemaProvider>
);

export const ComboEmpty: Sample = ({ t }) => <Reports.ComboChart title={t('المبيعات', 'Sales')} summary="" categoryName={t('الشهر', 'Month')} categories={[]} first={{ title: t('ر.س', 'SAR'), format: String }} series={[]} />;

export const WaterfallBelowZero: Sample = ({ t }) => (
  <Reports.WaterfallChart
    title={t('النقد في الربع الأول', 'Cash in the first quarter')} summary={t('نزل الرصيد تحت الصفر بعد الإيجار ثم عاد.', 'The balance fell below zero after the rent and came back.')} format={value => t(`${value} ألف ر.س`, `SAR ${value}K`)}
    steps={[{ id: 'start', name: t('أول الربع', 'Start of the quarter'), value: 40 }, { id: 'pay', name: t('الرواتب', 'Salaries'), value: -65 }, { id: 'rent', name: t('الإيجار', 'Rent'), value: -30 }, { id: 'low', name: t('الرصيد في فبراير', 'Balance in February'), total: true }, { id: 'in', name: t('تحصيل العملاء', 'Paid by customers'), value: 90 }, { id: 'end', name: t('آخر الربع', 'End of the quarter'), total: true }]}
  />
);

export const WaterfallCosts: Sample = ({ t }) => (
  <Reports.WaterfallChart
    better="down" title={t('تكلفة الشحن هذا العام', 'Cost of shipping this year')} summary={t('خفّض العقد الجديد التكلفة أكثر مما زادها الوقود.', 'The new contract saved more than the fuel added.')} format={value => t(`${value} ألف ر.س`, `SAR ${value}K`)}
    steps={[{ id: 'before', name: t('العام الماضي', 'Last year'), value: 120 }, { id: 'fuel', name: t('الوقود', 'Fuel'), value: 14 }, { id: 'contract', name: t('العقد الجديد', 'New contract'), value: -31 }, { id: 'now', name: t('هذا العام', 'This year'), total: true }]}
  />
);

export const WaterfallOpens: Sample = ({ t }) => {
  const [step, setStep] = useState('');
  return (
    <>
      <Reports.WaterfallChart onSelect={setStep} title={t('حركة المخزون', 'Movements of the stock')} summary={t('زاد المخزون بعد الاستلام.', 'The stock grew after the delivery.')} steps={[{ id: 'open', name: t('الرصيد الأول', 'Opening stock'), value: 300 }, { id: 'in', name: t('استلام', 'Received'), value: 180 }, { id: 'out', name: t('صرف', 'Sold'), value: -140 }, { id: 'close', name: t('الرصيد الأخير', 'Closing stock'), total: true }]} />
      <output>{step ? t(`فُتح البند ${step}`, `Opened ${step}`) : t('لم يُفتح بند بعد', 'Nothing is open yet')}</output>
    </>
  );
};

export const WaterfallEmpty: Sample = ({ t }) => <Reports.WaterfallChart title={t('الربح', 'Profit')} summary="" steps={[]} />;

export const BulletUnits: Sample = ({ t }) => (
  <Reports.BulletChart
    scale="row" title={t('مؤشرات المتجر', 'Figures of the shop')} summary={t('التسليم أبطأ من الهدف، وبقية المؤشرات عنده أو أفضل.', 'Delivery is slower than its target, the other figures are on it or better.')}
    rows={[{ id: 'orders', name: t('الطلبات', 'Orders'), value: 1240, target: 1200 }, { id: 'days', name: t('أيام التسليم', 'Days to deliver'), value: 3.4, target: 2.5, better: 'down', format: value => t(`${value} يوم`, `${value} days`) }, { id: 'returns', name: t('المرتجعات', 'Returns'), value: 38, target: 50, better: 'down' }, { id: 'rating', name: t('تقييم العملاء', 'Rating of customers'), value: 4.5, target: 4.5 }]}
  />
);

export const BulletBelowZero: Sample = ({ t }) => (
  <Reports.BulletChart
    title={t('ربح الأقسام', 'Profit of the departments')} summary={t('قسم الإلكترونيات خاسر هذا الشهر.', 'Electronics made a loss this month.')} comparison={t('الشهر الماضي', 'Last month')} format={value => t(`${value} ألف ر.س`, `SAR ${value}K`)}
    rows={[{ id: 'home', name: t('المنزل', 'Home'), value: 42, target: 40, compare: 35 }, { id: 'tech', name: t('الإلكترونيات', 'Electronics'), value: -18, target: 15, compare: -5 }, { id: 'toys', name: t('الألعاب', 'Toys'), value: 9, compare: 12 }]}
  />
);

export const BulletOpens: Sample = ({ t }) => {
  const [row, setRow] = useState('');
  return (
    <>
      <Reports.BulletChart onSelect={setRow} title={t('زيارات المندوبين', 'Visits of the sales team')} summary={t('سارة أقرب إلى هدفها.', 'Sara is closer to her target.')} rows={[{ id: 'sara', name: t('سارة', 'Sara'), value: 46, target: 50 }, { id: 'omar', name: t('عمر', 'Omar'), value: 31, target: 50 }]} />
      <output>{row ? t(`فُتح الصف ${row}`, `Opened ${row}`) : t('لم يُفتح صف بعد', 'Nothing is open yet')}</output>
    </>
  );
};

export const BulletEmpty: Sample = ({ t }) => <Reports.BulletChart title={t('الأهداف', 'Targets')} summary="" rows={[]} />;

export const ScatterBubbles: Sample = ({ t }) => (
  <Reports.ScatterChart
    title={t('العملاء', 'Customers')} summary={t('أكبر العملاء يطلب كثيرًا ويتأخر في السداد.', 'The largest customer orders often and pays late.')} pointName={t('العميل', 'Customer')}
    x={{ title: t('الطلبات في السنة', 'Orders in a year') }} y={{ title: t('أيام السداد', 'Days until paid'), format: value => t(`${value} يومًا`, `${value} days`) }} size={{ title: t('المبيعات بالألف ر.س', 'Sales in thousand SAR') }}
    points={[{ id: 'a', name: t('الأفق', 'Horizon'), x: 48, y: 52, size: 900 }, { id: 'b', name: t('النخبة', 'Elite'), x: 30, y: 28, size: 400 }, { id: 'c', name: t('الواحة', 'Oasis'), x: 22, y: 31, size: 225 }, { id: 'd', name: t('المدار', 'Orbit'), x: 12, y: 18, size: 100 }, { id: 'e', name: t('السنابل', 'Harvest'), x: 28, y: 26, size: 36 }]}
  />
);

export const ScatterTogether: Sample = ({ t }) => (
  <Reports.ScatterChart
    title={t('تقييم الموردين', 'Rating of the suppliers')} summary={t('ثلاثة موردين لهم التقييم والالتزام نفسه.', 'Three suppliers have the same rating and the same reliability.')} pointName={t('المورد', 'Supplier')}
    x={{ title: t('في الموعد', 'In time'), format: value => `${value}%`, tick: value => `${value}%` }} y={{ title: t('التقييم من 5', 'Rating out of 5') }}
    points={[{ id: 'a', name: t('الشرق', 'East'), x: 92, y: 4.5 }, { id: 'b', name: t('الغرب', 'West'), x: 92, y: 4.5 }, { id: 'c', name: t('الشمال', 'North'), x: 92, y: 4.5 }, { id: 'd', name: t('الجنوب', 'South'), x: 81, y: 3.9 }, { id: 'e', name: t('الوسط', 'Center'), x: 97, y: 4.8 }]}
  />
);

export const ScatterOpens: Sample = ({ t }) => {
  const [point, setPoint] = useState('');
  return (
    <>
      <Reports.ScatterChart
        height={220} onSelect={setPoint} title={t('الفروع', 'Branches')} summary={t('الفرع الأكبر أكثر ربحًا.', 'The larger branch earns more.')} pointName={t('الفرع', 'Branch')} x={{ title: t('المساحة بالمتر المربع', 'Area in square meters') }} y={{ title: t('الربح بالألف ر.س', 'Profit in thousand SAR') }}
        points={[{ id: 'riyadh', name: t('الرياض', 'Riyadh'), x: 420, y: 96 }, { id: 'jeddah', name: t('جدة', 'Jeddah'), x: 310, y: 61 }, { id: 'abha', name: t('أبها', 'Abha'), x: 150, y: -12 }]}
      />
      <output>{point ? t(`فُتح الفرع ${point}`, `Opened ${point}`) : t('لم يُفتح فرع بعد', 'Nothing is open yet')}</output>
    </>
  );
};

/* As many as it takes. The numbers are always the same ones. */
export const ScatterMany: Sample = ({ t }) => {
  const many = Array.from({ length: 1000 }, (_, at) => ({ id: String(at), name: `#${at + 1}`, x: 20 + ((at * 7919) % 997) / 2, y: 10 + ((at * at * 31 + at * 17) % 401) / 4 + ((at * 7919) % 997) / 12, group: at % 3 ? 'open' : 'paid' }));
  return (
    <Reports.ScatterChart
      title={t('ألف فاتورة', 'A thousand invoices')} summary={t('الفواتير الأكبر تُسدد متأخرة.', 'Larger invoices are paid later.')} pointName={t('الفاتورة', 'Invoice')} x={{ title: t('المبلغ بالألف ر.س', 'Amount in thousand SAR') }} y={{ title: t('أيام السداد', 'Days until paid') }}
      groups={[{ id: 'open', name: t('مفتوحة', 'Open') }, { id: 'paid', name: t('مسددة', 'Paid') }]} points={many}
    />
  );
};

export const ScatterEmpty: Sample = ({ t }) => <Reports.ScatterChart title={t('المنتجات', 'Products')} summary="" pointName={t('المنتج', 'Product')} x={{ title: t('السعر', 'Price') }} y={{ title: t('المبيعات', 'Sales') }} points={[]} />;

/* ---------- the frame of a chart ---------- */
/* The chart takes the height that the screen gives it. */
export const FrameLine: Sample = ({ t }) => (
  <Frames.ChartFrame title={t('الطلبات كل شهر', 'Orders by month')} level={2} tools={<L.Button size="sm" icon="download">{t('تصدير', 'Export')}</L.Button>}>
    {({ height }) => (
      <Charts.ColumnChart
        height={height} title={t('الطلبات', 'Orders')} summary={t('ارتفعت الطلبات في مارس.', 'Orders rose in March.')} axis={t('الشهر', 'Month')} categories={[t('يناير', 'Jan'), t('فبراير', 'Feb'), t('مارس', 'Mar')]}
        series={[{ id: 'shop', name: t('المتجر', 'Shop'), values: [120, 132, 188] }, { id: 'phone', name: t('الهاتف', 'Phone'), values: [60, 55, 70] }]}
      />
    )}
  </Frames.ChartFrame>
);

/* Each step in is a step of the browser, so its Back button leads out again. */
export const FrameLevels: Sample = ({ t }) => {
  const [path, setPath] = useState<readonly Frames.ChartLevel[]>([]);
  useEffect(() => {
    const back = (event: PopStateEvent) => setPath((event.state as { path?: Frames.ChartLevel[] } | null)?.path ?? []);
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  const go = (next: readonly Frames.ChartLevel[]) => {
    window.history.pushState({ path: next }, '');
    setPath(next);
  };
  const levels = [
    { title: t('المخزون حسب الفئة', 'Stock by category'), items: [{ id: 'home', name: t('المنزل', 'Home'), value: 420 }, { id: 'tech', name: t('إلكترونيات', 'Electronics'), value: 310 }, { id: 'kids', name: t('أطفال', 'Children'), value: 160 }] },
    { title: t('حسب المستودع', 'By warehouse'), items: [{ id: 'riyadh', name: t('مستودع الرياض', 'Riyadh warehouse'), value: 260 }, { id: 'jeddah', name: t('مستودع جدة', 'Jeddah warehouse'), value: 160 }] },
    { title: t('حسب المنتج', 'By product'), items: [{ id: 'lamp', name: t('مصباح', 'Lamp'), value: 150 }, { id: 'towel', name: t('منشفة', 'Towel'), value: 110 }] },
  ];
  const shown = levels[path.length]!;
  return (
    <Frames.ChartFrame title={t('المخزون', 'Stock')} start={t('كل الفئات', 'All categories')} path={path} onPath={go}>
      <Special.TreeMap height={200} title={shown.title} summary={t('الأكبر أولًا.', 'The largest first.')} items={shown.items} onSelect={path.length < 2 ? id => go([...path, { id, name: shown.items.find(one => one.id === id)!.name }]) : undefined} />
    </Frames.ChartFrame>
  );
};

export const FrameLoading: Sample = ({ t }) => (
  <Frames.ChartFrame loading title={t('الزيارات', 'Visits')} path={[{ id: 'may', name: t('مايو', 'May') }]} start={t('كل السنة', 'The whole year')} onPath={nothing}>
    <Charts.BarChart title={t('الزيارات', 'Visits')} summary={t('الأسبوع الأول أعلاها.', 'The first week is the highest.')} axis={t('الأسبوع', 'Week')} categories={[t('الأول', 'First'), t('الثاني', 'Second')]} series={[{ id: 'visits', name: t('الزيارات', 'Visits'), values: [900, 720] }]} />
  </Frames.ChartFrame>
);

/* ---------- a tree that people change ---------- */
export const TreeOnes: Sample = ({ t }) => {
  const [chosen, setChosen] = useState<readonly string[]>(['chairs']);
  return <Trees.WorkTree label={t('أقسام تصلها الرسالة', 'Departments that get the message')} chooses="one" defaultOpen={['sales']} chosen={chosen} onChosen={setChosen} nodes={[{ id: 'sales', text: t('المبيعات', 'Sales'), nodes: [{ id: 'chairs', text: t('فريق الرياض', 'Riyadh team') }, { id: 'jeddah', text: t('فريق جدة', 'Jeddah team') }] }, { id: 'stock', text: t('المخازن', 'Warehouses') }]} />;
};

/* The server says no, so the page keeps the tree as it was and gives back the reason. */
export const TreeRefuses: Sample = ({ t }) => (
  <Trees.WorkTree
    label={t('التصنيفات', 'Categories')} onMove={async () => t('التصنيف مقفل حتى نهاية الجرد.', 'The category is locked until the stock count ends.')}
    nodes={[{ id: 'chairs', text: t('كراسي', 'Chairs') }, { id: 'desks', text: t('مكاتب', 'Desks') }]}
  />
);

export const TreeLoads: Sample = ({ t }) => {
  const [nodes, setNodes] = useState<readonly Trees.WorkNode[]>([{ id: 'cities', text: t('المدن', 'Cities'), more: true, someChosen: true }]);
  const load = async () => setNodes(now => Trees.withBelow(now, 'cities', [{ id: 'riyadh', text: t('الرياض', 'Riyadh') }, { id: 'jeddah', text: t('جدة', 'Jeddah') }]));
  const [chosen, setChosen] = useState<readonly string[]>(['jeddah']);
  return <Trees.WorkTree label={t('المناطق', 'Regions')} nodes={nodes} onLoad={load} chosen={chosen} onChosen={setChosen} />;
};

export const TreeMany: Sample = ({ t }) => {
  const [nodes] = useState(() => Array.from({ length: 100 }, (_, branch) => ({ id: `b${branch}`, text: t(`فرع ${branch + 1}`, `Branch ${branch + 1}`), nodes: Array.from({ length: 100 }, (_item, at) => ({ id: `b${branch}-${at}`, text: t(`حساب ${branch * 100 + at + 1}`, `Account ${branch * 100 + at + 1}`) })) })));
  return <Trees.WorkTree label={t('الحسابات', 'Accounts')} nodes={nodes} height={320} />;
};

/* ---------- charts of one line ---------- */
export const MicroTable: Sample = ({ t }) => {
  const stages = [t('طُلب', 'Ordered'), t('شُحن', 'Shipped'), t('وصل', 'Arrived')];
  const cities = [
    { id: 'riyadh', name: t('الرياض', 'Riyadh'), sales: 312, goal: 280, change: 0.12, at: 2, late: false },
    { id: 'jeddah', name: t('جدة', 'Jeddah'), sales: 158, goal: 200, change: -0.08, at: 1, late: true },
    { id: 'dammam', name: t('الدمام', 'Dammam'), sales: 171, goal: 160, change: 0.03, at: 3, late: false },
  ];
  const rows = cities.map(({ id, name, sales, goal, change, at, late }) => ({
    id, name,
    sales: <Micro.MicroBullet value={sales} target={goal} max={320} />,
    change: <Micro.MicroDelta value={change} most={0.12} />,
    stage: <Micro.MicroSteps steps={stages.map((stage, index) => ({ name: stage, state: index < at ? 'done' : index > at ? 'todo' : late ? 'late' : 'current' }))} />,
  }));
  return (
    <Tables.SimpleTable
      label={t('المبيعات حسب المدينة', 'Sales by city')} hasCaption density="compact" rows={rows} rowId={row => row.id} rowName={row => row.name}
      columns={[
        { id: 'name', title: t('المدينة', 'City'), cell: row => row.name },
        { id: 'sales', title: t('المبيعات والهدف', 'Sales and target'), cell: row => row.sales },
        { id: 'change', title: t('التغير', 'Change'), cell: row => row.change },
        { id: 'stage', title: t('آخر شحنة', 'Last delivery'), cell: row => row.stage },
      ]}
    />
  );
};

export const MicroQuiet: Sample = ({ t }) => <p>{t('الزيارات: 640', 'Visits: 640')} <Micro.MicroBullet quiet value={640} max={900} /></p>;

export const MicroCosts: Sample = ({ t }) => <p>{t('تكلفة الشحن', 'Shipping costs')} <Micro.MicroDelta value={-0.07} most={0.1} better="down" /></p>;

/* ---------- list of notices ---------- */
export const NoticesFail = (({ t }) => (
  <section className="lz-notices" aria-label={t('الإشعارات', 'Notices')}>
    <Notices.NoticeList notices={[{ id: '1', icon: 'check', href: '#order', time: '2026-12-22T11:40:00Z', unread: true, text: t('ينتظر الطلب 11077 موافقتك', 'Order 11077 waits for your approval'), actions: [{ id: 'approve:1', text: t('موافقة', 'Approve'), variant: 'main' }] }]} onAct={() => Promise.reject(new Error(t('ليس لديك صلاحية الموافقة.', 'You do not have the right to approve.')))} />
  </section>
)) satisfies Sample;

export const NoticesLate = (({ t }) => (
  <section className="lz-notices" aria-label={t('الإشعارات', 'Notices')}>
    <Notices.NoticeList notices={[{ id: '1', icon: 'check', href: '#order', time: '2026-12-22T11:40:00Z', unread: true, text: t('ينتظر الطلب 11077 موافقتك', 'Order 11077 waits for your approval'), actions: [{ id: 'approve:1', text: t('موافقة', 'Approve'), variant: 'main' }] }]} onAct={() => Promise.resolve(t('سبق سامي إلى هذا القرار، ولم يتغير شيء.', 'Sami decided this before. Nothing changed.'))} />
  </section>
)) satisfies Sample;

export const NoticesPlain = (({ t }) => (
  <section className="lz-notices" aria-label={t('الإشعارات', 'Notices')}>
    <Notices.NoticeList
      notices={[
        { id: '2', icon: 'cart', href: '#order', time: '2026-12-22T11:55:00Z', unread: true, text: t('طلب جديد من شركة النور', 'A new order from Al Noor') },
        { id: '1', icon: 'alert', href: '#mail', time: '2026-12-22T09:00:00Z', priority: 'high', text: t('توقف إرسال البريد', 'Email is no longer sent') },
      ]}
    />
  </section>
)) satisfies Sample;

export const NoticesEmpty = (({ t }) => (
  <section className="lz-notices" aria-label={t('الإشعارات', 'Notices')}><Notices.NoticeList notices={[]} empty={t('لا شيء ينتظرك.', 'Nothing waits for you.')} /></section>
)) satisfies Sample;

/* ---------- timeline ---------- */
export const TimelineBeside: Sample = ({ t }) => (
  <Times.Timeline
    label={t('خطوات الطلب 11077', 'Steps of order 11077')} layout="horizontal"
    entries={[
      { id: '1', time: '2026-12-18T08:10:00Z', icon: 'cart', text: t('وصل الطلب', 'The order came in') },
      { id: '2', time: '2026-12-18T09:00:00Z', icon: 'check', text: t('تأكد الدفع', 'The payment was confirmed') },
      { id: '3', time: '2026-12-19T12:30:00Z', icon: 'box', text: t('جُهّز في المخزن', 'Packed in the warehouse'), detail: <p className="lz-muted">{t('3 طرود', '3 parcels')}</p> },
      { id: '4', time: '2026-12-20T07:45:00Z', icon: 'mail', text: t('أُرسل رقم التتبع', 'The tracking number was sent') },
      { id: '5', time: '2026-12-21T10:20:00Z', icon: 'refresh', text: t('وصل إلى مركز التوزيع', 'Reached the distribution center') },
      { id: '6', time: '2026-12-22T09:15:00Z', icon: 'check', text: t('تسلّمه العميل', 'The customer received it') },
    ]}
  />
);

export const TimelineMonth: Sample = ({ t }) => (
  <Times.Timeline
    label={t('سجل العقد', 'History of the contract')} groupBy="month"
    entries={[
      { id: '3', time: '2026-12-02T09:00:00Z', actor: t('سارة أحمد', 'Sara Ahmed'), text: t('جددت سارة أحمد العقد', 'Sara Ahmed renewed the contract') },
      { id: '2', time: '2026-11-20T09:00:00Z', icon: 'mail', text: t('أُرسل تذكير بالتجديد', 'A reminder to renew was sent') },
      { id: '1', time: '2026-11-03T09:00:00Z', actor: t('محمد علي', 'Mohamed Ali'), text: t('أرفق محمد علي نسخة موقعة', 'Mohamed Ali attached a signed copy') },
    ]}
  />
);

export const TimelineKinds: Sample = ({ t }) => (
  <Times.Timeline
    label={t('سجل الطلب 11077', 'History of order 11077')} groupBy="kind" kinds={[{ id: 'state', text: t('الحالة', 'State'), icon: 'refresh' }, { id: 'mail', text: t('الرسائل', 'Messages'), icon: 'mail' }]}
    entries={[
      { id: '3', kind: 'mail', time: '2026-12-22T09:21:00Z', text: t('أُرسلت رسالة الشحن', 'The message about the shipping was sent') },
      { id: '2', kind: 'state', time: '2026-12-22T09:20:00Z', text: t('شُحن الطلب', 'The order was shipped') },
      { id: '1', kind: 'state', time: '2026-12-20T07:42:00Z', text: t('أُنشئ الطلب', 'The order was made') },
    ]}
  />
);

export const TimelineOneList: Sample = ({ t }) => {
  const [count, setCount] = useState(3);
  const entries = Array.from({ length: count }, (_, at) => ({ id: String(at), time: new Date(Date.UTC(2026, 11, 22, 9) - at * 5_400_000).toISOString(), text: t(`وصلت قراءة رقم ${40 - at}`, `Reading ${40 - at} arrived`) }));
  return <Times.Timeline label={t('قراءات الميزان', 'Readings of the scale')} groupBy="none" total={40} entries={entries} onMore={count < 40 ? () => setCount(count + 3) : undefined} />;
};

export const TimelineLoading: Sample = ({ t }) => <Times.Timeline loading label={t('سجل الطلب 11077', 'History of order 11077')} entries={[]} />;

export const TimelineFailed: Sample = ({ t }) => <Times.Timeline label={t('سجل الطلب 11077', 'History of order 11077')} entries={[]} onRetry={nothing} />;

export const TimelineEmpty: Sample = ({ t }) => <Times.Timeline label={t('سجل الطلب 11078', 'History of order 11078')} entries={[]} />;

/* ---------- quick view ---------- */
export const QuickSlow: Sample = ({ t }) => <div><Quick.QuickView record="11077" href="#order" load={unanswered}>{t('الطلب 11077', 'Order 11077')}</Quick.QuickView></div>;

export const QuickFail: Sample = ({ t }) => <div><Quick.QuickView record="11077" href="#order" load={() => Promise.reject(new TypeError('Failed to fetch'))}>{t('الطلب 11077', 'Order 11077')}</Quick.QuickView></div>;

export const QuickRefused: Sample = ({ t }) => (
  <div>
    <Quick.QuickView
      record="11077" href="#order" onAct={() => Promise.reject(new Error(t('ليس لديك صلاحية الموافقة.', 'You do not have the right to approve.')))}
      load={() => Promise.resolve({ title: t('الطلب 11077', 'Order 11077'), groups: [{ facts: [{ label: t('المبلغ', 'Amount'), value: t('1,250.00 ر.س', '1,250.00 SAR') }] }], actions: [{ id: 'approve:11077', text: t('موافقة', 'Approve'), variant: 'main' }] })}
    >{t('الطلب 11077', 'Order 11077')}</Quick.QuickView>
  </div>
);

/* ---------- color panel ---------- */
export const ColorOfTheme: Sample = ({ t }) => {
  const [color, setColor] = useState('var(--lozema-accent)');
  return <Colors.ColorPicker value={color} onChange={setColor} tokens={[{ name: 'accent', text: t('اللون الأساسي', 'Main color') }, { name: 'danger-text', text: t('الخطأ', 'Danger') }]} against={{ value: 'var(--lozema-bg-surface)', text: t('خلفية البطاقة', 'the card') }} />;
};

export const ColorOpaque: Sample = ({ t }) => {
  const [color, setColor] = useState('#ffda6a');
  return <Colors.ColorPicker value={color} onChange={setColor} presets={[{ value: '#138296', text: t('أزرق مخضر', 'Teal') }, { value: '#ffda6a', text: t('أصفر', 'Yellow') }]} against={{ value: '#ffffff', text: t('الأبيض', 'white') }} />;
};

export const ColorFromField: Sample = ({ t }) => {
  const [color, setColor] = useState<string | null>('#138296');
  return <L.Field label={t('لون العلامة التجارية', 'Color of the brand')}><Advanced.ColorInput value={color} onChange={setColor} picker={Colors.anyColor()} /></L.Field>;
};

/* ---------- work calendar ---------- */
export const CalendarOfWeeks: Sample = () => {
  const [week, setWeek] = useState({ from: '2026-12-20', to: '2026-12-26' });
  return <Cal.WorkCalendar pick="week" value={week.from} onChange={(from, to) => setWeek({ from, to })} />;
};

export const CalendarWithHijri: Sample = ({ t }) => {
  const [day, setDay] = useState('2026-12-22');
  return <L.LozemaProvider language={t('ar', 'en') as 'ar' | 'en'} dates={{ hijri: true, weekNumbers: true, now: '2026-12-22T09:00:00Z' }}><Cal.WorkCalendar value={day} onChange={setDay} /></L.LozemaProvider>;
};

export const CalendarInHijri: Sample = ({ t }) => {
  const [day, setDay] = useState('2026-12-22');
  return <Cal.WorkCalendar calendar="hijri" value={day} onChange={setDay} kinds={[{ id: 'white', text: t('الأيام البيض', 'White days') }]} marks={[{ from: '2026-12-22', to: '2026-12-24', kind: 'white', text: t('الأيام البيض', 'White days') }]} />;
};

export const CalendarOfTwo: Sample = ({ t }) => {
  const [day, setDay] = useState('2026-12-22');
  return <Cal.WorkCalendar twoMonths value={day} onChange={setDay} min="2026-12-06" closed={date => (new Date(date).getUTCDay() === 5 ? t('المخزن مغلق يوم الجمعة', 'The warehouse is closed on Fridays') : false)} />;
};

export const CalendarInField: Sample = ({ t }) => {
  const [day, setDay] = useState<string | null>('2026-12-22');
  return <L.LozemaProvider language={t('ar', 'en') as 'ar' | 'en'} dates={{ calendar: Cal.HijriCalendar, now: '2026-12-22T09:00:00Z' }}><L.Field label={t('تاريخ العقد', 'Date of the contract')}><L.DatePicker value={day} onChange={setDay} /></L.Field></L.LozemaProvider>;
};

export const ClockPlain: Sample = ({ t }) => {
  const [time, setTime] = useState<string | null>('08:15');
  return <L.Field label={t('وقت الوصول', 'Time of arrival')}><Cal.ClockInput value={time} onChange={setTime} /></L.Field>;
};

/* ---------- amounts ---------- */
export const MoneyAlone: Sample = ({ t }) => <p>{t('المستحق', 'Due')}: <Money.MoneyText amount={18_250.5} currency="EGP" /></p>;

export const MoneyUnknown: Sample = ({ t }) => <p>{t('المستحق', 'Due')}: <Money.MoneyText amount={null} currency="KWD" /></p>;

export const MoneyInTable: Sample = ({ t }) => {
  const orders = [{ id: '1042', amount: 18_250.5, currency: 'EGP' }, { id: '1043', amount: 412.375, currency: 'KWD' }, { id: '1044', amount: 96_000, currency: 'JPY' }, { id: '1046', amount: 1_749.5, currency: 'EGP' }];
  const written = (order: (typeof orders)[number]) => <Money.MoneyText {...order} digits={6} />;
  return (
    <Tables.SimpleTable
      label={t('طلبات الشراء', 'Purchase orders')} rows={orders} rowId={order => order.id} rowName={order => order.id} view="table"
      columns={[{ id: 'id', title: t('الرقم', 'Number'), cell: order => order.id }, { id: 'amount', title: t('المبلغ', 'Amount'), number: true, cell: written }]}
      totals={{ label: t('مجموع هذه الصفحة', 'Total of this page'), cells: { amount: <Money.MoneyTotals amounts={orders} digits={6} /> } }}
    />
  );
};

/* ---------- choosing in charts ---------- */
export const ChoiceMade: Sample = ({ t }) => {
  const names = [t('يوليو', 'July'), t('أغسطس', 'August'), t('سبتمبر', 'September'), t('أكتوبر', 'October'), t('نوفمبر', 'November'), t('ديسمبر', 'December')];
  const [chosen, setChosen] = useState<readonly string[]>([names[2]!, names[4]!]);
  return (
    <Choice.ChartChoice label={t('الأشهر', 'Months')} chosen={chosen} onChosen={setChosen}>
      <Charts.ColumnChart title={t('الطلبات في كل شهر', 'Orders by month')} summary={t('نوفمبر أعلى الأشهر.', 'November is the highest month.')} axis={t('الشهر', 'Month')} categories={names} series={[{ id: 'web', name: t('المتجر', 'Shop'), values: [62, 58, 71, 80, 96, 74] }, { id: 'phone', name: t('الهاتف', 'Phone'), values: [31, 35, 30, 28, 33, 21] }]} />
    </Choice.ChartChoice>
  );
};

export const ChoiceParts: Sample = ({ t }) => {
  const [chosen, setChosen] = useState<readonly string[]>(['card']);
  const parts = [{ id: 'card', name: t('بطاقة', 'Card'), value: 482 }, { id: 'bank', name: t('تحويل', 'Bank transfer'), value: 203 }, { id: 'cash', name: t('عند الاستلام', 'On delivery'), value: 117 }];
  return (
    <Choice.ChartChoice single label={t('طريقة الدفع', 'Way of payment')} chosen={chosen} onChosen={setChosen} nameOf={id => parts.find(one => one.id === id)!.name}>
      <Figures.DonutChart label={t('الطلبات حسب طريقة الدفع', 'Orders by way of payment')} parts={parts} />
      <Figures.ShareBar label={t('المبالغ حسب طريقة الدفع', 'Amounts by way of payment')} parts={parts.map(one => ({ ...one, value: one.value * (one.id === 'bank' ? 900 : 180) }))} />
    </Choice.ChartChoice>
  );
};

export const ChoiceRows: Sample = ({ t }) => {
  const cities = [t('الرياض', 'Riyadh'), t('جدة', 'Jeddah'), t('الدمام', 'Dammam'), t('أبها', 'Abha')];
  const [chosen, setChosen] = useState<readonly string[]>([cities[1]!]);
  return (
    <Choice.ChartChoice label={t('المدن', 'Cities')} chosen={chosen} onChosen={setChosen}>
      <Charts.BarChart title={t('الطلبات في كل مدينة', 'Orders by city')} summary={t('الرياض أعلى المدن.', 'Riyadh is first.')} axis={t('المدينة', 'City')} categories={cities} series={[{ id: 'orders', name: t('الطلبات', 'Orders'), values: [312, 158, 171, 43] }]} />
    </Choice.ChartChoice>
  );
};

export const ChoiceLine: Sample = ({ t }) => {
  /* The first day was chosen before the chart moved on. */
  const [chosen, setChosen] = useState<readonly string[]>(['2026-12-14', '2026-12-22']);
  return (
    <Choice.ChartChoice label={t('الأيام', 'Days')} chosen={chosen} onChosen={setChosen}>
      <Charts.LineChart title={t('الزيارات', 'Visits')} summary={t('الأعلى يوم 22 ديسمبر.', 'The highest is 22 December.')} axis={t('اليوم', 'Day')} categories={['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23']} series={[{ id: 'visits', name: t('الزيارات', 'Visits'), values: [820, 640, 910, 980, 1240, 1105] }]} />
    </Choice.ChartChoice>
  );
};

/* ---------- parts for pages ---------- */
export const CarouselOne: Sample = ({ t }) => (
  <Parts.Carousel most={1} label={t('آراء العملاء', 'What customers say')} items={[t('وصل الطلب قبل موعده.', 'The order came early.'), t('التغليف ممتاز.', 'The packing is excellent.'), t('سنطلب مرة أخرى.', 'We will order again.')].map((text, place) => ({ id: String(place), content: <Content.Card title={t('عميل', 'Customer')}>{text}</Content.Card> }))} />
);

export const CarouselMost: Sample = ({ t }) => {
  const branches = [t('الرياض', 'Riyadh'), t('جدة', 'Jeddah'), t('القاهرة', 'Cairo'), t('الكويت', 'Kuwait')].map(name => ({ id: name, content: <Content.Card title={name}>{t('فرع ومخزن', 'Branch and warehouse')}</Content.Card> }));
  return <><Parts.Carousel most={2} label={t('الفروع، اثنان معًا', 'Branches, two at a time')} items={branches} /><Parts.Carousel most={3} label={t('الفروع، ثلاثة معًا', 'Branches, three at a time')} items={branches} /></>;
};

export const CarouselFew: Sample = ({ t }) => (
  <Parts.Carousel label={t('الفروع', 'Branches')} items={[{ id: 'one', content: <Content.Card title={t('الرياض', 'Riyadh')}>{t('المخزن الرئيسي', 'The main warehouse')}</Content.Card> }]} />
);

export const WaitUnknown: Sample = ({ t }) => {
  const [isOpen, setOpen] = useState(false);
  return <><L.Button onClick={() => setOpen(true)}>{t('ترحيل القيد', 'Post the entry')}</L.Button><Parts.WaitDialog open={isOpen} delay={0} title={t('ترحيل القيد', 'Posting the entry')} step={t('يُراجع الأرصدة', 'Checking the balances')}>{t('لا تغلق الصفحة.', 'Do not close the page.')}</Parts.WaitDialog></>;
};

export const WaitStopping: Sample = ({ t }) => {
  const [isOpen, setOpen] = useState(false);
  return <><L.Button onClick={() => setOpen(true)}>{t('إرسال الفواتير', 'Send the invoices')}</L.Button><Parts.WaitDialog open={isOpen} delay={0} title={t('إرسال الفواتير', 'Sending the invoices')} step={t('الفاتورة 40 من 80', 'Invoice 40 of 80')} value={40} max={80} onCancel={() => new Promise(() => {})} /></>;
};

export const WaitNotStopped: Sample = ({ t }) => {
  const [isOpen, setOpen] = useState(false);
  return <><L.Button onClick={() => setOpen(true)}>{t('إرسال الفواتير', 'Send the invoices')}</L.Button><Parts.WaitDialog open={isOpen} delay={0} title={t('إرسال الفواتير', 'Sending the invoices')} value={79} max={80} onCancel={async () => { throw new Error(t('أُرسلت الفواتير كلها تقريبًا، ولا يمكن الإيقاف الآن.', 'Almost all invoices are sent, so it can no longer be stopped.')); }} /></>;
};

export const FigureTones: Sample = ({ t }) => (
  <div className="lib-row">
    <Parts.FigureTag label={t('الكل', 'All')} value={128}>{t('كل الطلبات المفتوحة.', 'All open orders.')}</Parts.FigureTag>
    <Parts.FigureTag label={t('جديدة', 'New')} value={12} tone="info">{t('وصلت اليوم.', 'They came today.')}</Parts.FigureTag>
    <Parts.FigureTag label={t('مدفوعة', 'Paid')} value={96} tone="success">{t('دُفعت كاملة.', 'Paid in full.')}</Parts.FigureTag>
    <Parts.FigureTag label={t('تنتظر', 'Waiting')} value={17} tone="warning">{t('تنتظر الموافقة.', 'They wait for approval.')}</Parts.FigureTag>
    <Parts.FigureTag label={t('المستحق', 'Due')} value={t('1,250.00 ر.س', '1,250.00 SAR')} tone="danger">{t('فاتورتان.', 'Two invoices.')}</Parts.FigureTag>
  </div>
);

/* ---------- marks on records ---------- */
export const MarksQuiet: Sample = ({ t }) => (
  <div className="lib-row"><strong>{t('عقد الصيانة', 'Maintenance contract')}</strong><Marks.RecordMark quiet kind="locked" by={t('سارة أحمد', 'Sara Ahmed')} /><Marks.RecordMark quiet kind="flagged" /></div>
);

export const MarksNameless: Sample = () => <Marks.RecordMark kind="locked" />;

export const MarksPlaces: Sample = ({ t }) => {
  const contracts = [{ id: '1', name: t('عقد الصيانة', 'Maintenance contract'), locked: true }, { id: '2', name: t('عقد التوريد', 'Supply contract'), locked: false }];
  const nameCell = (one: (typeof contracts)[number]) => <>{one.name}{' '}{one.locked ? <Marks.RecordMark quiet kind="locked" by={t('سارة أحمد', 'Sara Ahmed')} /> : null}</>;
  return (
    <>
      <L.PageHeader title={t('عقد الصيانة', 'Maintenance contract')} status={<Marks.RecordMark kind="locked" by={t('سارة أحمد', 'Sara Ahmed')} />} summary={t('شركة النور للتجارة', 'Al Noor Trading')} />
      <Content.Card title={t('عقد الصيانة', 'Maintenance contract')} href="#contract" actions={<Marks.RecordMark kind="locked" by={t('سارة أحمد', 'Sara Ahmed')} />}>{t('شركة النور للتجارة', 'Al Noor Trading')}</Content.Card>
      <Tables.SimpleTable
        label={t('العقود', 'Contracts')} rows={contracts} rowId={one => one.id} rowName={one => one.name}
        columns={[{ id: 'name', title: t('العقد', 'Contract'), cell: nameCell }]}
      />
    </>
  );
};

export const MarksPicker: Sample = ({ t }) => {
  const [open, setOpen] = useState(false);
  const contracts = [{ id: '1', name: t('عقد الصيانة', 'Maintenance contract'), locked: true }, { id: '2', name: t('عقد التوريد', 'Supply contract'), locked: false }];
  const nameCell = (one: (typeof contracts)[number]) => <>{one.name}{' '}{one.locked ? <Marks.RecordMark kind="locked" /> : null}</>;
  return (
    <>
      <L.Button onClick={() => setOpen(true)}>{t('اختيار عقد', 'Choose a contract')}</L.Button>
      <Pickers.RecordPicker<(typeof contracts)[number]>
        open={open} title={t('اختيار عقد', 'Choose a contract')} onClose={() => setOpen(false)} onAnswer={() => setOpen(false)}
        columns={[{ id: 'name', title: t('العقد', 'Contract'), show: nameCell }]}
        keyOf={one => one.id} nameOf={one => one.name} onLoad={() => Promise.resolve({ records: contracts, total: contracts.length })}
      />
    </>
  );
};

export const TogglesOff: Sample = () => (
  <div className="lib-row"><Marks.MarkToggle kind="favorite" on={false} onChange={nothing} /><Marks.MarkToggle kind="flag" on={false} onChange={nothing} /></div>
);

export const ToggleOff: Sample = () => (
  <div className="lib-row"><Marks.MarkToggle disabled kind="favorite" on onChange={nothing} /><Marks.MarkToggle disabled kind="flag" on={false} onChange={nothing} /></div>
);

export const ToggleFailed: Sample = ({ t }) => (
  <Marks.MarkToggle kind="favorite" on={false} onChange={() => Promise.reject(new Error(t('انقطع الاتصال. لم تُحفظ العلامة.', 'The connection was lost. The mark was not kept.')))} />
);

export const TogglesInList: Sample = ({ t }) => {
  const [stars, setStars] = useState(['2']);
  const products = [{ id: '1', name: t('كرسي مكتب', 'Office chair') }, { id: '2', name: t('مصباح', 'Lamp') }];
  const starCell = (one: (typeof products)[number]) => <Marks.MarkToggle size="sm" kind="favorite" of={one.name} on={stars.includes(one.id)} onChange={on => setStars(on ? [...stars, one.id] : stars.filter(id => id !== one.id))} />;
  return (
    <Tables.SimpleTable
      label={t('المنتجات', 'Products')} rows={products} rowId={one => one.id} rowName={one => one.name}
      columns={[{ id: 'star', title: t('مفضل', 'Favorite'), cell: starCell }, { id: 'name', title: t('الاسم', 'Name'), cell: one => one.name }]}
    />
  );
};

export const StatusesAll: Sample = () => {
  const statuses = Marks.defineStatuses([
    { id: 'new', name: { ar: 'جديد', en: 'New' }, tone: 'info', icon: 'plus' },
    { id: 'waiting', name: { ar: 'بانتظار الاعتماد', en: 'Waiting for approval' }, tone: 'warning', icon: 'clock' },
    { id: 'approved', name: { ar: 'معتمد', en: 'Approved' }, tone: 'success', icon: 'check' },
    { id: 'refused', name: { ar: 'مرفوض', en: 'Refused' }, tone: 'danger', icon: 'x' },
    { id: 'closed', name: { ar: 'مغلق', en: 'Closed' }, icon: 'stop' },
  ]);
  return <div className="lib-row">{statuses.all.map(({ id }) => <Marks.StatusMark key={id} statuses={statuses} value={id} />)}</div>;
};

export const StatusUnknown: Sample = () => {
  const statuses = Marks.defineStatuses([{ id: 'new', name: { ar: 'جديد', en: 'New' }, tone: 'info', icon: 'plus' }]);
  return <Marks.StatusMark statuses={statuses} value="archived" />;
};

/* ---------- filters as charts ---------- */
const VisualScene = ({ t, start = [], load }: Pick<Parameters<Sample>[0], 't'> & { start?: Filters.FilterCondition[]; load?: () => Promise<readonly Visual.FilterPart[]> }) => {
  const cities = [{ value: 'riyadh', text: t('الرياض', 'Riyadh') }, { value: 'jeddah', text: t('جدة', 'Jeddah') }, { value: 'dammam', text: t('الدمام', 'Dammam') }];
  const fields: Filters.FilterField[] = [{ name: 'City', text: t('المدينة', 'City'), type: 'choice', items: cities }, { name: 'Day', text: t('يوم الطلب', 'Day of the order'), type: 'date' }];
  const [conditions, setConditions] = useState<readonly Filters.FilterCondition[]>(start);
  const [look, setLook] = useState<'charts' | 'fields'>('charts');
  /* The marks let the tests count the questions. */
  const asked = (name: string, answer: () => Promise<readonly Visual.FilterPart[]>) => () => {
    performance.mark(`asked ${name}`);
    return (load ?? answer)();
  };
  const charts = [
    Visual.conditionChart(fields[0]!, fields, conditions, setConditions, { measure: t('الطلبات', 'Orders'), load: asked('City', () => Promise.resolve(cities.map(({ value, text }, at) => ({ id: value, name: text, value: [104, 59, 34][at]! })))) }),
    Visual.conditionChart(fields[1]!, fields, conditions, setConditions, { kind: 'line', measure: t('الطلبات', 'Orders'), load: asked('Day', () => Promise.resolve([86, 27, 58, 26].map((value, at) => ({ id: `2026-12-2${at + 1}`, value })))) }),
  ];
  return <Visual.VisualFilterBar filters={Filters.useConditionFilters(fields, conditions, setConditions)} charts={charts} look={look} onLook={setLook} shown={['City', 'Day']} usual={['City', 'Day']} onShown={nothing} search="" onSearch={nothing} onClear={() => setConditions([])} />;
};
export const VisualChosen = (({ t }) => <VisualScene t={t} start={[{ field: 'City', operator: 'oneOf', value: ['jeddah', 'dammam'] }, { field: 'Day', operator: 'on', value: '2026-12-23' }]} />) satisfies Sample;
export const VisualWaiting = (({ t }) => <VisualScene t={t} load={() => new Promise(() => {})} />) satisfies Sample;
export const VisualFailed = (({ t }) => <VisualScene t={t} load={() => Promise.reject(new Error('offline'))} />) satisfies Sample;

/* The chart explorer with a few numbers of its own. The mark lets the tests count the questions. */
const ExplorerScene = ({ t, start, load, level }: Parameters<Sample>[0] & { start: Partial<Explorer.Exploration>; load?: Explorer.ChartExplorerProps['load']; level?: 2 | 3 }) => {
  const days = ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24'];
  const cities: Record<string, string> = { riyadh: t('الرياض', 'Riyadh'), jeddah: t('جدة', 'Jeddah'), dammam: t('الدمام', 'Dammam') };
  const [value, setValue] = useState<Explorer.Exploration>({ measure: 'orders', by: 'day', split: null, kind: null, ...start });
  const answer: Explorer.ChartExplorerProps['load'] = ({ measure, by, split }) => {
    performance.mark(`explored ${measure} ${by} ${split}`);
    const rows = days.flatMap((day, d) => Object.keys(cities).map((city, c) => ({ day, city, value: (measure === 'average' ? 300 : 20) + d * 4 - c * 5 })));
    const asked = split ? rows : rows.filter(row => (by === 'day' ? row.city === 'riyadh' : row.day === days[0]));
    return Promise.resolve(asked.map(row => ({ by: row[by as 'day'], split: split && row[split as 'city'], value: row.value })));
  };
  return (
    <Explorer.ChartExplorer
      label={t('الطلبات', 'Orders')} value={value} onChange={setValue} load={load ?? answer} level={level} nameOf={(_, id) => cities[id]}
      measures={[{ id: 'orders', title: t('عدد الطلبات', 'Number of orders'), adds: true }, { id: 'average', title: t('متوسط الطلب', 'Average order'), adds: false }]}
      dimensions={[{ id: 'day', title: t('اليوم', 'Day'), type: 'time' }, { id: 'city', title: t('المدينة', 'City'), type: 'names' }]}
    />
  );
};
export const ExplorerLevels = (({ t }) => <><ExplorerScene t={t} start={{}} level={2} /><ExplorerScene t={t} start={{ by: 'city' }} level={3} /></>) satisfies Sample;
export const ExplorerDivided = (({ t }) => <ExplorerScene t={t} start={{ split: 'city', kind: 'heatmap' }} />) satisfies Sample;
export const ExplorerInstead = (({ t }) => <ExplorerScene t={t} start={{ measure: 'average', by: 'city', kind: 'donut' }} />) satisfies Sample;
export const ExplorerWaiting = (({ t }) => <ExplorerScene t={t} start={{}} load={() => new Promise(() => {})} />) satisfies Sample;
export const ExplorerFailed = (({ t }) => <ExplorerScene t={t} start={{}} load={() => Promise.reject(new Error('offline'))} />) satisfies Sample;

export const SmartFormErrors = (({ t }) => {
  const [values, setValues] = useState<Smart.FormValues>({ Name: '', Price: -5, Code: 'CH-1042' });
  return (
    <Smart.SmartForm
      description={{ version: 1, key: 'Shop.Product', fields: [
        { name: 'Name', label: t('الاسم', 'Name'), kind: 'text', required: true },
        { name: 'Price', label: t('السعر', 'Price'), kind: 'number', least: 0 },
        { name: 'Code', label: t('الرمز', 'Code'), kind: 'text' },
      ] }}
      values={values}
      onChange={(name, value) => setValues({ ...values, [name]: value })}
      errors={{ Name: t('هذا الحقل مطلوب', 'This field is required'), Price: t('أقل قيمة مسموحة هي 0', 'The smallest allowed value is 0'), Code: t('هذا الرمز لمنتج آخر', 'Another product has this code') }}
    />
  );
}) satisfies Sample;

export const SmartFormRead = (({ t }) => (
  <Smart.SmartForm
    readOnly
    description={{ version: 1, key: 'Shop.Product', fields: [
      { name: 'Name', label: t('الاسم', 'Name'), kind: 'text', required: true },
      { name: 'City', label: t('المخزن', 'Warehouse'), kind: 'choice' },
      { name: 'Price', label: t('السعر', 'Price'), kind: 'number', decimals: 2 },
      { name: 'Since', label: t('يُباع منذ', 'Sold since'), kind: 'date' },
      { name: 'Online', label: t('يظهر في المتجر', 'Shown in the shop'), kind: 'yesNo' },
      { name: 'Text', label: t('الوصف', 'Description'), kind: 'longText' },
    ] }}
    values={{ Name: t('كرسي مكتب', 'Office chair'), City: 1, Price: 1350, Since: '2026-11-02', Online: true, Text: t('بذراعين، وارتفاعه يتغيّر.', 'With arms, and its height can be changed.') }}
    choices={{ City: [{ value: 1, text: t('الرياض', 'Riyadh') }, { value: 2, text: t('جدة', 'Jeddah') }] }}
    onChange={nothing}
  />
)) satisfies Sample;

export const SmartFormReplaced = (({ t }) => {
  const [values, setValues] = useState<Smart.FormValues>({ Name: t('كرسي مكتب', 'Office chair'), Size: 'm' });
  return (
    <Smart.SmartForm
      description={{ version: 1, key: 'Shop.Product', fields: [
        { name: 'Name', label: t('الاسم', 'Name'), kind: 'text', required: true },
        { name: 'Size', label: t('المقاس', 'Size'), kind: 'other', control: 'size' },
      ] }}
      values={values}
      onChange={(name, value) => setValues({ ...values, [name]: value })}
      controls={{ size: ({ field, value, onChange }) => <L.SegmentedControl label={field.label} value={String(value)} onChange={onChange} items={[{ value: 's', text: t('صغير', 'Small') }, { value: 'm', text: t('وسط', 'Medium') }, { value: 'l', text: t('كبير', 'Large') }]} /> }}
    />
  );
}) satisfies Sample;

export const SmartFormNew = (({ t }) => {
  const [values, setValues] = useState<Smart.FormValues>({ Code: null, Email: null, English: null, Rank: null, Text: null });
  return (
    <Smart.SmartForm
      isNew
      description={{ version: 1, key: 'Shop.Supplier', fields: [
        { name: 'Code', label: t('الرمز', 'Code'), kind: 'text', required: true, readOnly: true, setOnce: true, shortest: 3, pattern: '[A-Z]+', patternHint: t('حروف لاتينية كبيرة فقط', 'Capital letters only') },
        { name: 'Email', label: t('البريد الإلكتروني', 'Email'), kind: 'text', shape: 'email' },
        { name: 'English', label: t('الاسم بالإنجليزية', 'Name in English'), kind: 'text', extensions: { writtenIn: 'en' } },
        { name: 'Rank', label: t('الترتيب', 'Rank'), kind: 'number', setLater: true, hint: t('يُحدد بعد الحفظ', 'Set after saving') },
        { name: 'Text', label: t('العنوان', 'Address'), kind: 'text', extensions: { wide: true } },
      ] }}
      values={values}
      onChange={(name, value) => setValues({ ...values, [name]: value })}
    />
  );
}) satisfies Sample;

export const SmartFormTooNew = (() => <Smart.SmartForm description={{ version: 2, key: 'Shop.Product', fields: [] }} values={{}} onChange={nothing} />) satisfies Sample;

function TableScene({ t, saved, load, version = 1 }: Parameters<Sample>[0] & { saved?: string; load?: () => Promise<Data.SmartAnswer<Product>>; version?: number }) {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    description: { ...productList(t), version }, pageSize: 4, firstView: 'one',
    load: load ?? (request => find(t, request, language)),
    choices: { Group: [{ value: 'office', text: t('المكتب', 'Office') }, { value: 'home', text: t('المنزل', 'Home') }] },
    views: [{ id: 'one', name: t('المكتب فقط', 'Office only'), content: saved ?? '' }],
  });
  const done = () => Promise.resolve();
  return <Data.SmartTable data={data} label={t('المنتجات', 'Products')} rowId={row => String(row.Id)} rowName={row => row.Name} views={{ onCreate: () => Promise.resolve('one'), onSave: done, onRename: done, onRemove: done }} />;
}

export const SmartTableView = (({ t }) => <TableScene t={t} saved='{"version":1,"filters":[{"field":"Group","operator":"oneOf","value":["office"]}],"sort":["Price desc"],"columns":[{"id":"Name","isShown":true},{"id":"Price","isShown":true},{"id":"State","isShown":true},{"id":"Group","isShown":false},{"id":"Stock","isShown":false},{"id":"Since","isShown":false},{"id":"Online","isShown":false}]}' />) satisfies Sample;
export const SmartTablePartial = (({ t }) => <TableScene t={t} saved='{"version":1,"filters":[{"field":"Cost","operator":"more","value":50}]}' />) satisfies Sample;
export const SmartTableNothing = (({ t }) => <TableScene t={t} saved='{"version":1,"filters":[{"field":"Price","operator":"more","value":5000}]}' />) satisfies Sample;
export const SmartTableLoading = (({ t }) => <TableScene t={t} load={() => new Promise(nothing)} />) satisfies Sample;
export const SmartTableFailed = (({ t }) => <TableScene t={t} load={() => Promise.reject(new Error(t('الخادم لا يرد.', 'The server does not answer.')))} />) satisfies Sample;
export const SmartTableTooNew = (({ t }) => <TableScene t={t} version={2} />) satisfies Sample;

const boxOf = () => <L.Icon name="box" />;
const onlineOf = (row: Product, text: string) => <L.Badge tone={row.Online ? 'success' : 'neutral'}>{text}</L.Badge>;
const editOf = (word: string) => (row: Product) => <L.IconButton icon="edit" size="sm" label={`${word} ${row.Name}`} onClick={nothing} />;

function ListScene({ t, fails = false }: Parameters<Sample>[0] & { fails?: boolean }) {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    description: productList(t), pageSize: 6,
    load: request => (fails ? Promise.reject(new Error(t('الخادم لا يرد. حاول بعد قليل.', 'The server does not answer. Try again in a moment.'))) : find(t, { ...request, sort: [{ field: 'State', isDown: false }], skip: 34 }, language)),
  });
  return <Data.SmartList data={data} label={t('المنتجات', 'Products')} rowId={row => String(row.Id)} group="State" text={['Stock']} value="Online" media={boxOf} cells={{ Online: onlineOf }} actions={editOf(t('تعديل', 'Edit'))} />;
}

export const SmartListGrouped = (({ t }) => <ListScene t={t} />) satisfies Sample;
export const SmartListFailed = (({ t }) => <ListScene t={t} fails />) satisfies Sample;

function CardScene({ t, saved, load, ...rest }: Parameters<Sample>[0] & { saved?: string; load?: () => Promise<Data.SmartAnswer<Product>> } & Partial<Data.SmartCardsProps<Product>>) {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    description: productList(t), pageSize: 2, firstView: 'one',
    load: load ?? (request => find(t, request, language)),
    views: [{ id: 'one', name: t('المكتب فقط', 'Office only'), content: saved ?? '' }],
  });
  return <Data.SmartCards data={data} label={t('المنتجات', 'Products')} rowId={row => String(row.Id)} {...rest} />;
}

export const SmartCardsActions = (({ t }) => <CardScene t={t} title="Name" fields={['Price', 'Online']} cells={{ Online: onlineOf }} actions={editOf(t('تعديل', 'Edit'))} />) satisfies Sample;
export const SmartCardsLevels = (({ t }) => <><CardScene t={t} level={2} fields={['Price']} /><CardScene t={t} level={3} fields={['Stock']} /><CardScene t={t} level={4} fields={['Since']} /></>) satisfies Sample;
export const SmartCardsNothing = (({ t }) => <CardScene t={t} saved='{"version":1,"filters":[{"field":"Price","operator":"more","value":5000}]}' />) satisfies Sample;
export const SmartCardsLoading = (({ t }) => <CardScene t={t} load={() => new Promise(nothing)} />) satisfies Sample;
export const SmartCardsFailed = (({ t }) => <CardScene t={t} load={() => Promise.reject(new Error(t('الخادم لا يرد.', 'The server does not answer.')))} />) satisfies Sample;

function SmartFilterScene({ t, saved }: Parameters<Sample>[0] & { saved: string }) {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    description: productList(t), firstView: 'one',
    load: request => find(t, request, language),
    choices: { Group: [{ value: 'office', text: t('المكتب', 'Office') }, { value: 'home', text: t('المنزل', 'Home') }] },
    views: [{ id: 'one', name: t('المكتب فقط', 'Office only'), content: saved }],
  });
  const done = () => Promise.resolve();
  return <Data.SmartFilters data={data} tools={<L.Button size="sm" onClick={data.reload}>{t('حدّث', 'Refresh')}</L.Button>} views={{ onCreate: () => Promise.resolve('one'), onSave: done, onRename: done, onRemove: done }} />;
}

export const SmartFiltersView = (({ t }) => <SmartFilterScene t={t} saved='{"version":1,"filters":[{"field":"Group","operator":"oneOf","value":["office"]}]}' />) satisfies Sample;
export const SmartFiltersPartial = (({ t }) => <SmartFilterScene t={t} saved='{"version":1,"filters":[{"field":"Cost","operator":"more","value":50}]}' />) satisfies Sample;

/** The answer for one letter comes late, after that for the next one. The address keeps what is asked. */
export const SmartTableAddress = (({ t }) => {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    description: productList(t), pageSize: 5, address: 'list',
    load: async request => { await new Promise(done => { setTimeout(done, request.search.length === 1 ? 900 : 0); }); return find(t, request, language); },
  });
  return <Data.SmartTable data={data} label={t('المنتجات', 'Products')} rowId={row => String(row.Id)} rowName={row => row.Name} />;
}) satisfies Sample;

export const SmartTableLooks: Sample = ({ t }) => {
  const { language } = L.useReader();
  const data = Data.useSmartData({ description: productList(t), pageSize: 2, load: request => find(t, request, language) });
  const label = t('المنتجات', 'Products');
  return (
    <>
      <Data.SmartTable data={data} label={label} rowId={row => String(row.Id)} rowName={row => row.Name} view="table" density="compact" />
      <Data.SmartTable data={data} label={label} rowId={row => String(row.Id)} rowName={row => row.Name} view="auto" density="comfortable" />
      <Data.SmartTable data={data} label={label} rowId={row => String(row.Id)} rowName={row => row.Name} view="cards" />
    </>
  );
};

const TableBelow = /* @__PURE__ -- a page without the chart leaves it out */ lazy(() => import('./groups/smart-chart/Below'));
function ChartScene({ t, value, level, load, below = false }: Parameters<Sample>[0] & { below?: boolean; value?: Graph.Exploration; level?: 2 | 3; load?: Graph.SmartChartProps<Product>['load'] }) {
  const { language } = L.useReader();
  const data = Data.useSmartData({
    description: productList(t), load: request => find(t, request, language), pageSize: 3,
    choices: { Group: [{ value: 'office', text: t('المكتب', 'Office') }, { value: 'home', text: t('المنزل', 'Home') }] },
  });
  return (
    <>
      <Graph.SmartChart data={data} label={t('المنتجات', 'Products')} value={value} level={level} load={load ?? (question => addUp(t, question))} />
      {below ? <Suspense><TableBelow data={data} /></Suspense> : null}
    </>
  );
}

export const SmartChartTable = (({ t }) => <ChartScene t={t} below />) satisfies Sample;
export const SmartChartMoney = (({ t }) => <ChartScene t={t} value={{ measure: 'average:Price', by: 'State', split: null, kind: null }} />) satisfies Sample;
export const SmartChartTime = (({ t }) => <ChartScene t={t} value={{ measure: 'sum:Stock', by: 'Since:month', split: 'State', kind: null }} />) satisfies Sample;
export const SmartChartFailed = (({ t }) => <ChartScene t={t} load={() => Promise.reject(new Error('offline'))} />) satisfies Sample;
export const SmartChartLevels = (({ t }) => <><ChartScene t={t} level={2} /><ChartScene t={t} level={3} /></>) satisfies Sample;

export const ConfigurableCardTable = (({ t }) => (
  <Cards.ConfigurableCard card={{
    kind: 'table', title: t('أقل المنتجات مخزونًا', 'Lowest stock'), columns: [{ title: t('المنتج', 'Product') }, { title: t('القطع', 'Pieces'), kind: 'number' }, { title: t('السعر', 'Price'), kind: 'number', currency: 'SAR' }, { title: t('آخر توريد', 'Last delivery'), kind: 'date' }],
    rows: [{ cells: [t('كرسي مكتب', 'Office chair'), 3, 420, '2026-12-01'], href: '#chair' }, { cells: [t('مصباح', 'Lamp'), 5, 95.5, null], href: '#lamp' }],
  }} />
)) satisfies Sample;
export const ConfigurableCardChart = (({ t }) => (
  <Cards.ConfigurableCard card={{
    kind: 'chart', look: 'columns', title: t('طلبات الأسبوع', 'Orders of the week'), summary: t('أكثرها يوم الثلاثاء.', 'Most of them on Tuesday.'), axis: t('اليوم', 'Day'),
    categories: [t('الأحد', 'Sunday'), t('الاثنين', 'Monday'), t('الثلاثاء', 'Tuesday')], series: [{ name: t('طلبات', 'Orders'), values: [12, 9, 21] }],
  }} />
)) satisfies Sample;
export const ConfigurableCardCalendar = (({ t }) => (
  <Cards.ConfigurableCard card={{ kind: 'calendar', title: t('مواعيد التوصيل', 'Deliveries'), day: '2026-12-22', events: [{ title: t('توصيل الطلب 1042', 'Deliver order 1042'), start: '2026-12-22T09:00:00Z', tone: 'info' }, { title: t('جرد المخزن', 'Stock count'), start: '2026-12-24', end: '2026-12-25', tone: 'warning' }] }} />
)) satisfies Sample;
export const ConfigurableCardTimeline = (({ t }) => (
  <Cards.ConfigurableCard card={{ kind: 'timeline', title: t('آخر ما حدث', 'What happened last'), entries: [{ time: '2026-12-22T09:00:00Z', text: t('شُحن الطلب 1042', 'Order 1042 was shipped'), actor: t('سارة', 'Sara') }, { time: '2026-12-21T15:30:00Z', text: t('أُضيف منتج جديد', 'A product was added') }] }} />
)) satisfies Sample;
export const ConfigurableCardEmpty = (({ t }) => <Cards.ConfigurableCard card={{ kind: 'list', title: t('طلبات متأخرة', 'Late orders'), items: [] }} />) satisfies Sample;
export const ConfigurableCardError = (({ t }) => (
  <div className="lz-cards">
    <Cards.ConfigurableCard card={{ kind: 'list', title: t('طلبات متأخرة', 'Late orders'), items: [{ title: '1042' }, { name: '1038' }] }} />
    <Cards.ConfigurableCard card={{ kind: 'list', title: t('طلبات جديدة', 'New orders'), items: [{ title: '1050', href: 'javascript:void 0' }] }} />
  </div>
)) satisfies Sample;
export const ConfigurableCardLevels = (({ t }) => <div className="lz-cards">{([2, 3, 4] as const).map(level => <Cards.ConfigurableCard key={level} level={level} card={{ kind: 'list', title: t('طلبات جديدة', 'New orders'), items: [{ title: '1050' }] }} />)}</div>) satisfies Sample;

export const AiNoticeOnly = (() => <Ai.AiNotice />) satisfies Sample;
export const AiMarkChecked = (({ t }) => <><p><Ai.AiMark checked /></p><p><Ai.AiMark>{t('تُرجم بالذكاء الاصطناعي', 'Translated by AI')}</Ai.AiMark></p></>) satisfies Sample;
const STATES = ['idle', 'waiting', 'writing', 'stopped', 'failed', 'done'] as const;
const AnswerScene = ({ t, state }: { t: Words; state: Ai.AiState }) => (
  <Ai.AiAnswer
    label={t('وصف المنتج', 'Description of the product')} state={state} onStop={nothing}
    text={state === 'done' ? t('كرسي مكتب مريح بظهر شبكي، وارتفاع قابل للتعديل.', 'A comfortable office chair with a mesh back and an adjustable height.') : state === 'waiting' || state === 'failed' ? '' : t('كرسي مكتب مريح بظهر', 'A comfortable office chair with a')}
    actions={state === 'done' ? <Ai.AiVersions count={2} at={1} onShow={nothing} onAgain={nothing} /> : undefined}
  />
);
export const AiAnswerWaiting = (({ t }) => <AnswerScene t={t} state="waiting" />) satisfies Sample;
export const AiAnswerWriting = (({ t }) => <AnswerScene t={t} state="writing" />) satisfies Sample;
export const AiAnswerDone = (({ t }) => <AnswerScene t={t} state="done" />) satisfies Sample;
export const AiAnswerStopped = (({ t }) => <AnswerScene t={t} state="stopped" />) satisfies Sample;
export const AiAnswerFailed = (({ t }) => <AnswerScene t={t} state="failed" />) satisfies Sample;
export const AiAnswerStates = (({ t }) => <>{STATES.map(state => <AnswerScene key={state} t={t} state={state} />)}</>) satisfies Sample;
export const AiButtonRunning = (({ t }) => <Ai.AiButton label={t('اكتب وصفًا', 'Write a description')} state="writing" onStop={nothing} />) satisfies Sample;
export const AiButtonStates = (({ t }) => <div className="lz-ai-prompts">{STATES.map(state => <Ai.AiButton key={state} label={t('اكتب', 'Write')} state={state} onStart={nothing} onStop={nothing} />)}</div>) satisfies Sample;
export const AiButtonMenus: Sample = ({ t }) => {
  const items = [{ text: t('أقصر', 'Shorter'), onSelect: () => undefined }, { text: t('أكثر رسمية', 'More formal'), onSelect: () => undefined }];
  return (
    <div className="lz-ai-prompts">
      <Ai.AiButton label={t('حسّن النص', 'Improve the text')} items={items} onStop={() => undefined} />
      <Ai.AiButton label={t('اكتب وصفًا', 'Write a description')} items={items} onStart={() => undefined} onStop={() => undefined} />
      <Ai.AiButton label={t('اكتب وصفًا', 'Write a description')} iconOnly onStart={() => undefined} onStop={() => undefined} />
    </div>
  );
};

export const AiButtonOff = (({ t }) => <Ai.AiButton label={t('اكتب وصفًا', 'Write a description')} disabled onStart={nothing} onStop={nothing} />) satisfies Sample;
const PromptScene = ({ t, ...rest }: { t: Words } & Partial<Ai.QuickPromptsProps>) => <Ai.QuickPrompts label={t('مساعدة في الوصف', 'Help with the description')} prompts={[{ id: 'shorter', text: t('اختصر النص', 'Make it shorter') }, { id: 'friendly', text: t('أسلوب ودود', 'Friendlier') }]} onChoose={nothing} {...rest} />;
export const QuickPromptsRunning = (({ t }) => <PromptScene t={t} state="writing" onStop={nothing} />) satisfies Sample;
export const QuickPromptsOff = (({ t }) => <PromptScene t={t} disabled />) satisfies Sample;
export const AiVersionsOne = (() => <Ai.AiVersions count={1} at={0} onShow={nothing} onAgain={nothing} />) satisfies Sample;
export const AiVersionsRunning = (() => <div className="lz-ai-actions"><Ai.AiVersions count={2} at={1} state="writing" onShow={nothing} onAgain={nothing} /></div>) satisfies Sample;
export const AiVersionsChanged = (() => <div className="lz-ai-actions"><Ai.AiVersions count={2} at={1} isChanged onShow={nothing} onAgain={nothing} /></div>) satisfies Sample;
const WritingEditor = /* @__PURE__ -- the editor is large */ lazy(() => import('./groups/ai/Editor'));
export const AiWritingEditor = (({ t }) => <Suspense><WritingEditor t={t} /></Suspense>) satisfies Sample;
export const AiWritingOff = (({ t }) => (
  <L.Field label={t('وصف المنتج', 'Description of the product')}>
    <AiWriting.AiWritingAssistant disabled prompts={[{ id: 'shorter', text: t('اختصر النص', 'Make it shorter') }]} ask={() => Promise.resolve('')}><L.TextArea value={t('كرسي مكتب.', 'An office chair.')} /></AiWriting.AiWritingAssistant>
  </L.Field>
)) satisfies Sample;
export const AiReviewShown = (({ t }) => <AiReviews.AiReview readOnly label={t('اقتراحات للمنتج', 'Suggestions for the product')} onSave={nothing} proposals={[{ id: 'title', label: t('الاسم', 'Name'), before: t('كرسي', 'Chair'), after: t('كرسي مكتب', 'Office chair') }, { id: 'day', label: t('يُباع منذ', 'Sold since'), type: 'date', before: null, after: '2026-12-22' }]} />) satisfies Sample;
export const AiReviewEmpty = (({ t }) => <AiReviews.AiReview label={t('اقتراحات للمنتج', 'Suggestions for the product')} proposals={[]} onSave={nothing} />) satisfies Sample;
