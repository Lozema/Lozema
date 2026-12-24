/** @jsxImportSource react */
/* The frame of an admin page around an example: header, side menu, drawer and content, as src/Lozema.Core/components/shell/shell.md asks for.
   The markup is the one a server writes. Nothing in it leaves the page: links stay, forms are not sent, and the theme and the side menu
   that somebody chose for this site are not touched. */
import { startShell, type IconName } from '@lozema/core';
import { Badge, Icon, showToast } from '@lozema/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { themeNames } from '../../themes.mjs';

export type Words = (ar: string, en: string) => string;
type Both = readonly [ar: string, en: string];

/** A page in the side menu. `other` words are only for the quick search. */
interface MenuPage { id: string; icon: IconName; name: Both; words?: string; count?: number }
const menu: readonly { title?: Both; pages: readonly MenuPage[] }[] = [
  { pages: [{ id: 'dashboard', icon: 'home', name: ['لوحة التحكم', 'Dashboard'], words: 'أرقام مبيعات figures home' }] },
  { title: ['المبيعات', 'Sales'], pages: [
    { id: 'products', icon: 'box', name: ['المنتجات', 'Products'], words: 'أصناف مخزون items stock' },
    { id: 'orders', icon: 'cart', name: ['الطلبات', 'Orders'], words: 'فواتير شحن invoices shipping', count: 12 },
    { id: 'customers', icon: 'user', name: ['العملاء', 'Customers'], words: 'شركات زبائن companies clients' },
    { id: 'reports', icon: 'chart', name: ['التقارير', 'Reports'], words: 'تحليل analysis' },
  ] },
  { title: ['الإدارة', 'Administration'], pages: [
    { id: 'users', icon: 'users', name: ['المستخدمون', 'Users'], words: 'حسابات موظفون accounts staff' },
    { id: 'roles', icon: 'key', name: ['الأدوار والصلاحيات', 'Roles and rights'], words: 'وصول access permissions' },
    { id: 'texts', icon: 'globe', name: ['اللغات والنصوص', 'Languages and texts'], words: 'ترجمة translations' },
    { id: 'jobs', icon: 'refresh', name: ['العمليات المجدولة', 'Background jobs'], words: 'مهام خلفية tasks scheduled' },
    { id: 'audit', icon: 'history', name: ['سجل التدقيق', 'Audit log'], words: 'تغييرات changes' },
    { id: 'settings', icon: 'gear', name: ['الإعدادات', 'Settings'], words: 'خيارات options' },
  ] },
];
export type PageId = 'dashboard' | 'products' | 'orders' | 'customers' | 'reports' | 'users' | 'roles' | 'texts' | 'jobs' | 'audit' | 'settings' | 'account';

const notices: readonly { id: string; icon: IconName; text: Both; time: Both }[] = [
  { id: 'order', icon: 'cart', text: ['طلب جديد من شركة النور للتجارة، بقيمة أعلى من المعتاد', 'New order from Al Noor Trading, larger than usual'], time: ['قبل 5 دقائق', '5 minutes ago'] },
  { id: 'stock', icon: 'box', text: ['نفد مخزون كرسي مكتب بظهر شبكي', 'Office chair with a mesh back is out of stock'], time: ['قبل ساعة', '1 hour ago'] },
  { id: 'import', icon: 'check', text: ['اكتمل استيراد الأسعار', 'The import of prices is complete'], time: ['أمس', 'yesterday'] },
];

export interface FrameProps {
  t: Words;
  /** The page that is marked in the menu. */
  current?: PageId | undefined;
  /** The side menu on a wide screen. */
  side?: 'open' | 'closed' | undefined;
  /** The narrow strip of areas beside the menu. */
  areas?: boolean | undefined;
  /** How many notices are unread. */
  unread?: number | undefined;
  /** What stands open when the example starts. */
  open?: 'languages' | 'looks' | 'notices' | 'account' | 'drawer' | undefined;
  /** Pages that this person may not open are not in the menu at all. */
  without?: readonly PageId[] | undefined;
  search?: boolean | undefined;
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

const useShell = ({ t, side, open }: Pick<FrameProps, 't' | 'side' | 'open'>) => {
  const words = useRef(t);
  useEffect(() => { words.current = t; });
  useEffect(() => {
    const root = document.documentElement;
    const theme = root.dataset['lzTheme'];
    document.body.classList.add('lz-app');
    const giveBack = keepCookies();
    const stop = startShell();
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
    document.body.dataset['lzSide'] = side ?? 'open';
    for (const button of document.querySelectorAll('[data-lz-toggle-side]')) button.setAttribute('aria-expanded', String(side !== 'closed' && matchMedia('(min-width: 1200px)').matches));
  }, [side]);
  useEffect(() => {
    if (!open) return undefined;
    const button = document.querySelector<HTMLElement>(open === 'drawer' ? '.lz-top [data-lz-toggle-side]' : `[popovertarget="frame-${open}"]`);
    button?.click();
    return () => {
      if (open === 'drawer') document.querySelector<HTMLDialogElement>('dialog[open]')?.close();
      else document.getElementById(`frame-${open}`)?.hidePopover();
    };
  }, [open]);
};

export function Frame({ t, current, side, areas = false, unread = 3, open, without = [], search = true, noNotices = false, children }: FrameProps) {
  useShell({ t, side, open });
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
      <Icon name={icon} /><span>{t(...name)}</span>{count ? <Badge><bdi className="lz-num">{count}</bdi></Badge> : null}
    </a>
  );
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
          {list('account', t('حساب منى أحمد', 'Account of Mona Ahmed'), <span className="lz-avatar" aria-hidden="true">{t('م أ', 'MA')}</span>, (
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
        <div className="lz-side">
          {areas ? (
            <nav className="lz-areas" aria-label={t('مناطق التطبيق', 'Areas')}>
              <a className={frameButton} href="#administration" aria-current="true" aria-label={t('الإدارة', 'Administration')} data-lz-name=""><Icon name="panel" /></a>
              <a className={frameButton} href="#store" aria-label={t('المتجر', 'Store')} data-lz-name=""><Icon name="cart" /></a>
              <a className={frameButton} href="#library" aria-label={t('مكتبة المكونات', 'Component library')} data-lz-name=""><Icon name="book" /></a>
            </nav>
          ) : null}
          <nav className="lz-nav" aria-label={t('القائمة الرئيسية', 'Main menu')}>
            {menu.flatMap(({ title, pages }) => {
              const allowed = pages.filter(({ id }) => !without.includes(id as PageId));
              return allowed.length ? [title ? <h2 key={title[1]}>{t(...title)}</h2> : null, ...allowed.map(link)] : [];
            })}
          </nav>
          <div className="lz-side-end"><button type="button" className={frameButton} data-lz-toggle-side="" aria-expanded="false" aria-label={t('القائمة الجانبية', 'Side menu')} data-lz-name=""><Icon name="back" /><Icon name="back" /></button></div>
        </div>
        <main className="lz-main" id="main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}

function Notices({ t, unread, isEmpty }: { t: Words; unread: number; isEmpty: boolean }) {
  const number = (Part: 'span' | 'bdi') => <Part data-lz-unread={unread}>{unread}</Part>;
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
              <li key={id}><a className={`lz-item lz-notice${at < unread ? ' lz-notice-new' : ''}`} data-lz-notice={id} href={`#notice-${id}`}><Icon name={icon} /><span><span>{t(...text)}</span><span className="lz-muted">{t(...time)}<span className="lz-notice-state"> · {t('غير مقروء', 'Unread')}</span></span></span></a></li>
            ))}
          </ul>
        )}
        <hr className="lz-menu-line" />
        <a className="lz-item" href="#notices">{t('كل الإشعارات', 'All notices')}</a>
      </section>
    </div>
  );
}
