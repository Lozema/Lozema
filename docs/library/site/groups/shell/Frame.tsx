/** @jsxImportSource react */
/* The frame of an admin page around an example: header, side menu, drawer and content, as src/Lozema.Core/components/shell/shell.md asks for.
   The markup is the one a server writes. Nothing in it leaves the page: links stay, forms are not sent, and the theme and the side menu
   that somebody chose for this site are not touched. */
import { formatAgo, formatNumber, matches, startShell, type IconName } from '@lozema/core';
import type { FoundGroup } from '@lozema/core/search';
import { Badge, Icon, showToast, useReader } from '@lozema/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { dates } from '../../dates';
import { themeNames } from '../../themes.mjs';

export type Words = (ar: string, en: string) => string;
type Both = readonly [ar: string, en: string];

/** A page in the side menu. `other` words are only for the quick search. */
interface MenuPage { id: string; icon: IconName; name: Both; words?: string; count?: number }
/* A page without a title above it is a section by itself. */
const menu: readonly { id: string; title?: Both; icon: IconName; pages: readonly MenuPage[] }[] = [
  { id: 'start', icon: 'chart', pages: [{ id: 'dashboard', icon: 'chart', name: ['لوحة التحكم', 'Dashboard'], words: 'أرقام مبيعات figures home' }] },
  { id: 'sales', icon: 'cart', title: ['المبيعات', 'Sales'], pages: [
    { id: 'products', icon: 'box', name: ['المنتجات', 'Products'], words: 'أصناف مخزون items stock' },
    { id: 'orders', icon: 'cart', name: ['الطلبات', 'Orders'], words: 'فواتير شحن invoices shipping', count: 12 },
    { id: 'customers', icon: 'user', name: ['العملاء', 'Customers'], words: 'شركات زبائن companies clients' },
    { id: 'reports', icon: 'chart', name: ['التقارير', 'Reports'], words: 'تحليل analysis' },
  ] },
  { id: 'administration', icon: 'users', title: ['الإدارة', 'Administration'], pages: [
    { id: 'users', icon: 'users', name: ['المستخدمون', 'Users'], words: 'حسابات موظفون accounts staff' },
    { id: 'roles', icon: 'key', name: ['الأدوار والصلاحيات', 'Roles and rights'], words: 'وصول access permissions' },
    { id: 'jobs', icon: 'refresh', name: ['العمليات المجدولة', 'Background jobs'], words: 'مهام خلفية tasks scheduled' },
    { id: 'audit', icon: 'history', name: ['سجل التدقيق', 'Audit log'], words: 'تغييرات changes' },
  ] },
  { id: 'preferences', icon: 'gear', title: ['الإعدادات', 'Settings'], pages: [
    { id: 'settings', icon: 'gear', name: ['إعدادات النظام', 'System settings'], words: 'خيارات options' },
    { id: 'texts', icon: 'globe', name: ['اللغات والنصوص', 'Languages and texts'], words: 'ترجمة translations' },
    { id: 'account', icon: 'user', name: ['حسابي', 'My account'], words: 'ملف شخصي profile' },
  ] },
];
export type PageId = 'dashboard' | 'products' | 'orders' | 'customers' | 'reports' | 'users' | 'roles' | 'texts' | 'jobs' | 'audit' | 'settings' | 'account';

const notices: readonly { id: string; icon: IconName; text: Both; time: string }[] = [
  { id: 'order', icon: 'cart', text: ['طلب جديد من شركة النور للتجارة، بقيمة أعلى من المعتاد', 'New order from Al Noor Trading, larger than usual'], time: '2026-12-22T11:55:00Z' },
  { id: 'stock', icon: 'box', text: ['نفد مخزون كرسي مكتب بظهر شبكي', 'Office chair with a mesh back is out of stock'], time: '2026-12-22T11:00:00Z' },
  { id: 'import', icon: 'check', text: ['اكتمل استيراد الأسعار', 'The import of prices is complete'], time: '2026-12-21T12:00:00Z' },
];

export interface FrameProps {
  t: Words;
  /** The page that is marked in the menu. */
  current?: PageId | undefined;
  /** The side menu on a wide screen. */
  side?: 'open' | 'closed' | undefined;
  /** An icon for each section. Without them all pages stand in one list, for a small application. */
  sections?: boolean | undefined;
  /** How many notices are unread. */
  unread?: number | undefined;
  /** What stands open when the example starts. */
  open?: 'languages' | 'looks' | 'notices' | 'account' | 'drawer' | 'search' | 'skip' | undefined;
  /** Pages that this person may not open are not in the menu at all. */
  without?: readonly PageId[] | undefined;
  search?: boolean | undefined;
  /** What the server answers when the quick search asks for records. Without it, pages and commands are found. */
  records?: 'found' | 'slow' | 'failed' | undefined;
  noNotices?: boolean | undefined;
  children: ReactNode;
}

/** The language of a preview stands in its address. An application posts the choice instead. */
export const chooseLanguage = (language: string) => {
  const words = new URLSearchParams(location.hash.slice(1));
  words.set('language', language);
  location.hash = words.toString();
};

/* The choices belong to this site and not to the example, so an example puts them back. */
const keepCookies = () => {
  const names = ['lozema-theme', 'lozema-side'];
  const before = new Map(names.map(name => [name, document.cookie.split('; ').find(one => one.startsWith(`${name}=`))]));
  const restore = () => {
    for (const [name, value] of before) document.cookie = `${value ?? `${name}=`}; path=/; samesite=lax; max-age=${value ? 31_536_000 : 0}`;
  };
  document.addEventListener('lozema:theme', restore);
  document.addEventListener('lozema:side', restore);
  return () => {
    document.removeEventListener('lozema:theme', restore);
    document.removeEventListener('lozema:side', restore);
  };
};

/** Marks the theme that the page shows, however it was chosen. */
const markTheme = () => {
  const shown = document.documentElement.dataset['lzTheme'];
  for (const button of document.querySelectorAll<HTMLElement>('[data-lz-choose-theme]')) button.setAttribute('aria-pressed', String(button.dataset['lzChooseTheme'] === shown));
};

/* In the place of the server: the pages of the menu and four invented records. */
const records: readonly { title: Both; detail?: string; where: Both; url: string; icon: IconName }[] = [
  { title: ['شركة النور للتجارة', 'Al Noor Trading'], detail: '10760', where: ['طلب، قيد التجهيز', 'Order, processing'], url: '#order-10760', icon: 'cart' },
  { title: ['مؤسسة البيان', 'Albayan Company'], detail: '10761', where: ['طلب، تم الشحن', 'Order, shipped'], url: '#order-10761', icon: 'cart' },
  { title: ['كرسي مكتب بظهر شبكي', 'Office chair with a mesh back'], detail: 'CH-204', where: ['منتج، نفد المخزون', 'Product, out of stock'], url: '#product-204', icon: 'box' },
  { title: ['مكتب خشب بلوط', 'Oak desk'], detail: 'DS-118', where: ['منتج', 'Product'], url: '#product-118', icon: 'box' },
];
const answerOf = async (query: string, t: Words, how: 'found' | 'slow' | 'failed'): Promise<FoundGroup[]> => {
  const pages = menu.flatMap(({ title, pages: all }) => all.map(page => ({ ...page, section: title }))).filter(({ name, words }) => matches(query, ...name, words ?? ''));
  if (how === 'slow') await new Promise(done => { setTimeout(done, 2000); });
  if (how === 'failed') throw new Error('The server did not answer');
  return [
    { name: t('الصفحات', 'Pages'), items: pages.map(({ id, icon, name, section }) => ({ title: t(...name), other: t(name[1], name[0]), url: `#${id}`, icon, ...(section ? { where: t(...section) } : {}) })) },
    { name: t('السجلات', 'Records'), items: records.filter(({ title, detail }) => matches(query, ...title, detail ?? '')).map(({ title, where, ...one }) => ({ ...one, title: t(...title), other: t(title[1], title[0]), where: t(...where) })) },
  ];
};

const useShell = ({ t, side, open, records: how }: Pick<FrameProps, 't' | 'open' | 'records'> & { side: 'open' | 'closed' | 'none' }) => {
  const words = useRef(t);
  const server = useRef(how);
  useEffect(() => { words.current = t; server.current = how; });
  useEffect(() => {
    const root = document.documentElement;
    const theme = root.dataset['lzTheme'];
    document.body.classList.add('lz-app');
    const giveBack = keepCookies();
    const stop = startShell(server.current ? { search: { find: query => answerOf(query, words.current, server.current ?? 'found'), suggest: () => [words.current('الطلبات', 'orders'), '10760'] } } : {});
    /* The start of the frame shows the saved theme of the site. This page shows the one it was asked for. */
    if (theme) root.dataset['lzTheme'] = theme;
    markTheme();
    const watching = new MutationObserver(markTheme);
    watching.observe(root, { attributeFilter: ['data-lz-theme'] });
    /* The arrow would leave the example. A page with unsaved changes still asks first, and then does this instead of leaving. */
    const leave = (event: Event) => {
      const say = () => showToast(words.current('سهم الرجوع يعيد إلى الصفحة السابقة في التطبيق', 'The arrow goes to the page before this one in the application'));
      event.preventDefault();
      Object.defineProperty(event, 'detail', { value: say });
      setTimeout(() => { if (!document.querySelector('dialog[open]')) say(); });
    };
    document.addEventListener('lozema:leave', leave);
    return () => {
      document.removeEventListener('lozema:leave', leave);
      watching.disconnect();
      stop();
      giveBack();
      document.body.classList.remove('lz-app');
    };
  }, []);
  useEffect(() => {
    document.body.dataset['lzSide'] = side;
    const isBeside = side === 'open' && matchMedia('(min-width: 1200px)').matches;
    for (const button of document.querySelectorAll('[data-lz-toggle-side]')) button.setAttribute('aria-expanded', String(isBeside));
    for (const button of document.querySelectorAll('[data-lz-area]')) button.setAttribute('aria-expanded', String(isBeside && button.hasAttribute('aria-current')));
  }, [side]);
  useEffect(() => {
    if (!open) return undefined;
    if (open === 'skip') {
      const link = document.querySelector<HTMLElement>('.lz-skip');
      link?.focus();
      return () => link?.blur();
    }
    const button = document.querySelector<HTMLElement>(open === 'drawer' ? '.lz-top [data-lz-toggle-side]' : open === 'search' ? '[data-lz-search]' : `[popovertarget="frame-${open}"]`);
    button?.click();
    return () => {
      if (open === 'drawer' || open === 'search') document.querySelector<HTMLDialogElement>('dialog[open]')?.close();
      else document.getElementById(`frame-${open}`)?.hidePopover();
    };
  }, [open]);
};

export function Frame({ t, current, side = 'open', sections = true, unread = 3, open, without = [], search = true, records: answers, noNotices = false, children }: FrameProps) {
  const reader = useReader();
  const allowed = menu.map(section => ({ ...section, pages: section.pages.filter(({ id }) => !without.includes(id as PageId)) })).filter(({ pages }) => pages.length > 0);
  const withPanel = allowed.filter(({ title }) => title);
  const isHere = ({ pages }: { pages: readonly MenuPage[] }) => pages.some(({ id }) => id === current);
  const shown = withPanel.find(isHere) ?? withPanel[0];
  useShell({ t, side: sections && !withPanel.some(isHere) ? 'none' : side, open, records: answers });
  const frameButton = 'lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn';
  const languages = (
    <form method="post" action="/account/language">
      {(['ar', 'en'] as const).map(one => (
        <button key={one} type="button" className="lz-item" lang={one} dir={one === 'ar' ? 'rtl' : 'ltr'} aria-pressed={t('ar', 'en') === one} onClick={() => chooseLanguage(one)}>{one === 'ar' ? 'العربية' : 'English'}</button>
      ))}
    </form>
  );
  const looks = [...Object.entries(themeNames), ['device', ['مثل الجهاز', 'Same as the device']] as const, ['contrast', ['تباين عالٍ', 'High contrast']] as const].map(([id, [ar, en]]) => (
    <button key={id} type="button" className="lz-item" data-lz-choose-theme={id} data-lz-command={`${t('المظهر', 'Theme')}: ${t(ar, en)}`}>{t(ar, en)}</button>
  ));
  const list = (id: string, name: string, sign: ReactNode, items: ReactNode, className?: string) => (
    <div className={className}>
      <button type="button" className={frameButton} popoverTarget={`frame-${id}`} data-lz-name=""><span className="lz-sr">{name}</span>{sign}</button>
      <div className="lz-pop lz-list-pop" id={`frame-${id}`} popover="auto">{items}</div>
    </div>
  );
  const link = ({ id, icon, name, words, count }: MenuPage) => (
    <a key={id} href={`#${id}`} data-lz-other={t(name[1], name[0])} data-lz-words={words} aria-current={id === current ? 'page' : undefined}>
      <Icon name={icon} /><span>{t(...name)}</span>{count ? <Badge><bdi className="lz-num">{formatNumber(count, reader)}</bdi></Badge> : null}
    </a>
  );
  const opener = (section: (typeof allowed)[number]) => {
    const { id, name: page, words } = section.pages[0]!;
    const name = <span className="lz-sr">{t(...(section.title ?? page))}</span>;
    return section.title ? (
      <button key={section.id} type="button" className={frameButton} data-lz-area="" aria-controls={`frame-area-${section.id}`} aria-expanded="false" aria-current={isHere(section) || undefined} data-lz-name="">{name}<Icon name={section.icon} /></button>
    ) : (
      <a key={section.id} className={frameButton} href={`#${id}`} data-lz-other={t(page[1], page[0])} data-lz-words={words} aria-current={isHere(section) ? 'page' : undefined} data-lz-name="">{name}<Icon name={section.icon} /></a>
    );
  };
  const arrows = <button type="button" className={frameButton} data-lz-toggle-side="" aria-expanded="false" aria-label={t('القائمة الجانبية', 'Side menu')} data-lz-name=""><Icon name="back" /><Icon name="back" /></button>;
  return (
    <div className="frame" onSubmit={event => event.preventDefault()}>
      <a className="lz-skip" href="#main" onClick={() => document.getElementById('main')?.focus()}>{t('تجاوز إلى المحتوى', 'Skip to content')}</a>
      <header className="lz-top">
        <button type="button" className={frameButton} data-lz-toggle-side="" aria-expanded="false" aria-label={t('القائمة الجانبية', 'Side menu')} data-lz-name=""><Icon name="menu" /></button>
        <button type="button" className={frameButton} data-lz-back="back" aria-label={t('الرجوع إلى الصفحة السابقة', 'Back to the previous page')} data-lz-name=""><Icon name="arrow" /></button>
        <a className="lz-logo lz-logo-header" href="#dashboard" aria-label="Lozema">{null}</a>
        {search ? <div className="lz-top-mid"><button type="button" className="lz-btn lz-search-btn" data-lz-search="" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K"><Icon name="search" /><span>{t('ابحث عن صفحة', 'Search pages')}</span><kbd aria-hidden="true">Ctrl K</kbd></button></div> : null}
        <div className="lz-top-end">
          {list('languages', t('اللغة', 'Language'), <Icon name="globe" />, languages, 'lz-from-tablet')}
          {list('looks', t('المظهر', 'Theme'), <Icon name="sun" />, looks, 'lz-from-tablet')}
          <Notices key={`${unread} ${noNotices}`} t={t} unread={noNotices ? 0 : unread} isEmpty={noNotices} />
          {list('account', t('حساب منى أحمد', 'Account of Mona Ahmed'), <span className="lz-avatar" aria-hidden="true">{reader.language === 'ar' ? 'م أ' : 'MA'}</span>, (
            <>
              <a className="lz-item" href="#account"><Icon name="user" />{t('حسابي', 'My account')}</a>
              <hr className="lz-menu-line" />
              <div className="frame-phone">{languages}<hr className="lz-menu-line" />{looks}<hr className="lz-menu-line" /></div>
              <form method="post" action="/account/sign-out"><button type="submit" className="lz-item" data-lz-command="" onClick={() => showToast(t('يرسل هذا الزر طلب POST يُنهي الجلسة', 'This button sends a POST request that ends the session'))}><Icon name="out" />{t('تسجيل الخروج', 'Sign out')}</button></form>
            </>
          ))}
        </div>
      </header>
      <div className="lz-shell">
        {sections ? (
          <div className="lz-side lz-side-areas">
            <nav className="lz-areas" aria-label={t('أقسام التطبيق', 'Sections')}>
              {allowed.filter(({ id }) => id !== 'preferences').map(opener)}
            </nav>
            <nav className="lz-nav" aria-label={t('القائمة الرئيسية', 'Main menu')}>
              {withPanel.map(section => (
                <div key={section.id} className="lz-area" id={`frame-area-${section.id}`} hidden={section !== shown}>
                  <header>
                    <div><h2>{t(...section.title!)}</h2><p>{t('عدد الصفحات', 'Pages')}: <bdi className="lz-num">{formatNumber(section.pages.length, reader)}</bdi></p></div>
                    <button type="button" className="lz-btn lz-btn-quiet lz-btn-icon lz-btn-sm" data-lz-toggle-side="" aria-expanded="false" aria-label={t('إغلاق القائمة', 'Close the menu')}><Icon name="back" /></button>
                  </header>
                  <div className="lz-box"><Icon name="search" /><input className="lz-input" dir="auto" autoComplete="off" placeholder={t('ابحث في الصفحات', 'Find a page')} aria-label={t('ابحث في الصفحات', 'Find a page')} data-lz-find-page="" /></div>
                  {section.pages.map(link)}
                  <p aria-live="polite" data-lz-no-page={t('لا توجد صفحة بهذا الاسم', 'No page has this name')} />
                </div>
              ))}
            </nav>
            <div className="lz-side-end">{arrows}{allowed.filter(({ id }) => id === 'preferences').map(opener)}</div>
          </div>
        ) : (
          <div className="lz-side">
            <nav className="lz-nav" aria-label={t('القائمة الرئيسية', 'Main menu')}>
              {allowed.flatMap(({ title, pages }) => [title ? <h2 key={title[1]}>{t(...title)}</h2> : null, ...pages.map(link)])}
            </nav>
            <div className="lz-side-end">{arrows}</div>
          </div>
        )}
        <main className="lz-main" id="main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}

function Notices({ t, unread, isEmpty }: { t: Words; unread: number; isEmpty: boolean }) {
  const reader = useReader();
  const number = (Part: 'span' | 'bdi') => <Part data-lz-unread={unread}>{formatNumber(unread, reader)}</Part>;
  return (
    <div>
      <button type="button" className="lz-btn lz-btn-quiet lz-btn-icon lz-btn-counted lz-frame-btn" popoverTarget="frame-notices" data-lz-name="">
        <span className="lz-sr">{t('الإشعارات', 'Notices')}<span data-lz-when-unread="" hidden={unread === 0}> ({t('الجديد:', 'new:')} {number('bdi')})</span></span>
        <Icon name="bell" />
        <span className="lz-count" aria-hidden="true" data-lz-when-unread="" hidden={unread === 0}>{number('span')}</span>
      </button>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- it takes the focus when "Mark all as read" turns off */}
      <section className="lz-pop lz-list-pop lz-notices" id="frame-notices" popover="auto" tabIndex={-1} aria-label={t('الإشعارات', 'Notices')}>
        <header><h2>{t('الإشعارات', 'Notices')}</h2><button type="button" className="lz-btn lz-btn-quiet lz-btn-sm" data-lz-read-all="" disabled={unread === 0}>{t('تحديد الكل كمقروء', 'Mark all as read')}</button></header>
        {isEmpty ? <p className="lz-muted frame-none">{t('لا إشعارات بعد', 'No notices yet')}</p> : (
          <ul>
            {notices.map(({ id, icon, text, time }, at) => (
              <li key={id}><a className={`lz-item lz-notice${at < unread ? ' lz-notice-new' : ''}`} data-lz-notice={id} href={`#notice-${id}`}><Icon name={icon} /><span><span>{t(...text)}</span><span className="lz-muted">{formatAgo(time, dates.now, reader)}<span className="lz-notice-state"> · {t('غير مقروء', 'Unread')}</span></span></span></a></li>
            ))}
          </ul>
        )}
        <hr className="lz-menu-line" />
        <a className="lz-item" href="#notices">{t('كل الإشعارات', 'All notices')}</a>
      </section>
    </div>
  );
}
