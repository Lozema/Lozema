/* The code to copy. The markup comes from docs/library/examples/shell.mjs, the page that the tests of the frame open,
   and the C# from the example application, so neither can grow old here. */
import fs from 'node:fs';
import { shellPage } from '../../../examples/shell.mjs';

const admin = address => fs.readFileSync(new URL(`../../../../../examples/Lozema.Admin/${address}`, import.meta.url), 'utf8').replace(/^\uFEFF/, '');
const razor = address => `@* examples/Lozema.Admin/${address} *@\n${admin(address)}`;
const csharp = address => `// examples/Lozema.Admin/${address}\n${admin(address)}`;

const OPEN = /^<(?!\/|!|input|hr|img|br)[a-z]/;
/** Markup with one element on each line, so that it can be read. */
const lines = markup => {
  let depth = 0;
  return markup.replaceAll(' class=""', '').replace(/<i data-icon="([\w-]+)"><\/i>/g, '<!-- $1 -->').replace(/>\s*\n\s*</g, '><').replace(/(<\/(?:a|button|div|form|header|h2|hr|li|nav|ul|main|ol|p|section)>|<hr[^>]*>|<(?:div|header|nav|ul|form|main|li|section|ol)(?: [^>]*)?>)(?=<)/g, '$1\n').split('\n').map(line => {
    const opened = (line.match(/<[a-z][^>]*>/g) ?? []).filter(tag => OPEN.test(tag)).length;
    const closed = (line.match(/<\/[a-z]/g) ?? []).length;
    const starts = line.startsWith('</') ? 1 : 0;
    const text = `${'  '.repeat(Math.max(0, depth - starts))}${line}`;
    depth += opened - closed;
    return text;
  }).join('\n');
};
const cut = (markup, start, end) => {
  const at = markup.indexOf(start);
  if (at < 0) throw new Error(`docs/library/examples/shell.mjs no longer has ${start}`);
  return markup.slice(at, markup.indexOf(end, at) + end.length);
};
const START = `<script type="module">
  import { startShell } from './lozema-core.js';
  startShell();
</script>
`;
const NOTE = '<!-- A name in a comment is an icon, which the server writes: @LozemaIcons.Of("menu") -->\n';
const whole = lang => shellPage(lang, { at: '/', find: '/search' });
const skip = lang => cut(whole(lang), '<a class="lz-skip"', '</a>');
const top = lang => cut(whole(lang), '<header class="lz-top"', '</div>\n</header>');
const side = lang => cut(whole(lang), '<div class="lz-side lz-side-areas">', '</button></div>\n  </div>');
const toggle = lang => cut(whole(lang), '<button type="button" class="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn" data-lz-toggle-side', '</button>');
/** One list of the header with its button. */
const list = id => lang => {
  const markup = whole(lang);
  const button = markup.indexOf(`popovertarget="${id}"`);
  const start = markup.lastIndexOf('<div', button);
  const next = markup.indexOf('\n    ', button);
  const end = markup.indexOf('\n  </div>\n</header>', button);
  /* The notices are written on two lines. */
  const last = id === 'notices' ? markup.indexOf('\n    ', markup.indexOf('</div></div>', button)) : next < 0 || next > end ? end : next;
  return `${NOTE}${lines(markup.slice(start, last))}\n${START}`;
};

const react = lang => {
  const one = (ar, en) => (lang === 'ar' ? ar : en);
  return `import { startShell, type IconName } from '@lozema/core';
import { Icon } from '@lozema/react';
import { useEffect, type ReactNode } from 'react';

interface MenuPage { href: string; icon: IconName; name: string }
interface Section { id: string; icon: IconName; name: string; pages: readonly MenuPage[] }
/* Your server sends only the pages that this person may open, and no section without pages. */
const home: MenuPage = { href: '/', icon: 'chart', name: '${one('لوحة التحكم', 'Dashboard')}' };
const sections: readonly Section[] = [
  { id: 'sales', icon: 'cart', name: '${one('المبيعات', 'Sales')}', pages: [{ href: '/products', icon: 'box', name: '${one('المنتجات', 'Products')}' }, { href: '/orders', icon: 'cart', name: '${one('الطلبات', 'Orders')}' }] },
  { id: 'settings', icon: 'gear', name: '${one('الإعدادات', 'Settings')}', pages: [{ href: '/settings', icon: 'gear', name: '${one('إعدادات النظام', 'System settings')}' }] },
];
const button = 'lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn';

/** The frame around every page. startShell() brings the drawer, the lists, the back arrow and the quick search. */
export function AppFrame({ current, account, children }: { current: string; account: ReactNode; children: ReactNode }) {
  const own = sections.find(({ pages }) => pages.some(({ href }) => href === current));
  const shown = own ?? sections[0];
  useEffect(() => {
    document.body.classList.add('lz-app');
    /* A page that is a section by itself, such as the dashboard, has the full width. */
    document.body.dataset.lzSide = own ? 'open' : 'none';
    return startShell();
  }, [own]);
  const opener = (section: Section) => (
    <button key={section.id} type="button" className={button} data-lz-area="" aria-controls={section.id} aria-expanded="false" aria-current={section === own || undefined} data-lz-name=""><span className="lz-sr">{section.name}</span><Icon name={section.icon} /></button>
  );
  return (
    <>
      <a className="lz-skip" href="#main">${one('تجاوز إلى المحتوى', 'Skip to content')}</a>
      <header className="lz-top">
        <button type="button" className={button} data-lz-toggle-side="" aria-expanded="false" aria-label="${one('القائمة الجانبية', 'Side menu')}" data-lz-name=""><Icon name="menu" /></button>
        <button type="button" className={button} data-lz-back="/" aria-label="${one('الرجوع إلى الصفحة السابقة', 'Back to the previous page')}" data-lz-name=""><Icon name="arrow" /></button>
        <a className="lz-logo lz-logo-header" href="/" aria-label="Lozema" />
        <div className="lz-top-mid">
          <button type="button" className="lz-btn lz-search-btn" data-lz-search="/search" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K"><Icon name="search" /><span>${one('ابحث عن صفحة', 'Search pages')}</span><kbd aria-hidden="true">Ctrl K</kbd></button>
        </div>
        <div className="lz-top-end">
          <div>
            <button type="button" className={button} popoverTarget="account" data-lz-name=""><span className="lz-sr">${one('حساب منى أحمد', 'Account of Mona Ahmed')}</span><span className="lz-avatar" aria-hidden="true">${one('م أ', 'MA')}</span></button>
            <div className="lz-pop lz-list-pop" id="account" popover="auto">{account}</div>
          </div>
        </div>
      </header>
      <div className="lz-shell">
        <div className="lz-side lz-side-areas">
          <nav className="lz-areas" aria-label="${one('أقسام التطبيق', 'Sections')}">
            <a className={button} href={home.href} aria-current={home.href === current ? 'page' : undefined} data-lz-name=""><span className="lz-sr">{home.name}</span><Icon name={home.icon} /></a>
            {sections.slice(0, -1).map(opener)}
          </nav>
          <nav className="lz-nav" aria-label="${one('القائمة الرئيسية', 'Main menu')}">
            {sections.map(section => (
              <div key={section.id} className="lz-area" id={section.id} hidden={section !== shown}>
                <header>
                  <div><h2>{section.name}</h2><p>${one('عدد الصفحات', 'Pages')}: {section.pages.length}</p></div>
                  <button type="button" className="lz-btn lz-btn-quiet lz-btn-icon lz-btn-sm" data-lz-toggle-side="" aria-expanded="false" aria-label="${one('إغلاق القائمة', 'Close the menu')}"><Icon name="back" /></button>
                </header>
                <div className="lz-box"><Icon name="search" /><input className="lz-input" dir="auto" autoComplete="off" placeholder="${one('ابحث في الصفحات', 'Find a page')}" aria-label="${one('ابحث في الصفحات', 'Find a page')}" data-lz-find-page="" /></div>
                {section.pages.map(({ href, icon, name }) => <a key={href} href={href} aria-current={href === current ? 'page' : undefined}><Icon name={icon} /><span>{name}</span></a>)}
                <p aria-live="polite" data-lz-no-page="${one('لا توجد صفحة بهذا الاسم', 'No page has this name')}" />
              </div>
            ))}
          </nav>
          <div className="lz-side-end">
            <button type="button" className={button} data-lz-toggle-side="" aria-expanded="false" aria-label="${one('القائمة الجانبية', 'Side menu')}" data-lz-name=""><Icon name="back" /><Icon name="back" /></button>
            {sections.slice(-1).map(opener)}
          </div>
        </div>
        <main className="lz-main" id="main" tabIndex={-1}>{children}</main>
      </div>
    </>
  );
}
`;
};

export const code = {
  AppShell: {
    react,
    html: lang => `${NOTE}<body class="lz-app" data-lz-side="open">\n${lines(skip(lang))}\n${lines(top(lang))}\n<div class="lz-shell">\n${lines(side(lang))}\n<main class="lz-main" id="main" tabindex="-1">...</main>\n</div>\n${START}</body>\n`,
    csharp: razor('Host/Views/_Shell.cshtml'),
  },
  HeaderBar: { html: lang => `${NOTE}${lines(top(lang))}\n${START}` },
  Sidebar: { html: lang => `${NOTE}${lines(side(lang))}\n${START}`, csharp: csharp('Host/MainMenu.cs') },
  IconRail: { html: lang => `<!-- The server writes "closed" when the cookie lozema-side says so. -->\n<body class="lz-app" data-lz-side="closed">\n...\n${lines(cut(side(lang), '<div class="lz-side-end">', '</div>'))}\n...\n${START}</body>\n` },
  MobileDrawer: { html: lang => `<!-- Below 1200 pixels this button opens the side menu as a drawer. The menu itself is the same. -->\n${lines(toggle(lang))}\n${START}` },
  SkipLink: { html: lang => `<!-- The first element of the page. -->\n${skip(lang)}\n...\n<main class="lz-main" id="main" tabindex="-1">...</main>\n` },
  UserMenu: { html: list('account') },
  LanguageSwitch: { html: list('languages') },
  ThemeSwitch: { html: list('looks'), csharp: csharp('Modules/Settings/AppearanceController.cs') },
  QuickSearch: {
    react: lang => {
      const one = (ar, en) => (lang === 'ar' ? ar : en);
      return `import type { FoundGroup } from '@lozema/core/search';
import { Button } from '@lozema/react';

/* The page frame opens the search with its own button and with Ctrl K, see the HTML code. This opens it from another place. */
async function findRecords(query: string): Promise<FoundGroup[]> {
  const answer = await fetch(\`/search?q=\${encodeURIComponent(query)}\`);
  if (!answer.ok) throw new Error('The search did not answer');
  return answer.json() as Promise<FoundGroup[]>;
}
/* The script loads when somebody needs it. */
const open = async () => {
  const { openSearch } = await import('@lozema/core/search');
  openSearch({ find: findRecords, suggest: () => ['${one('الطلبات', 'orders')}'], recent: 'shop-searches' });
};
export const OpenSearch = () => <Button icon="search" onClick={() => void open()}>${one('ابحث في كل شيء', 'Search everything')}</Button>;
`;
    },
    html: lang => `${NOTE}<!-- The search asks this address with ?q= and gets JSON: [{ "name": "${lang === 'ar' ? 'الطلبات' : 'Orders'}", "items": [{ "title": "10760", "url": "/orders/10760" }] }] -->\n${lines(cut(whole(lang), '<button type="button" class="lz-btn lz-search-btn"', '</button>'))}\n${START}`,
  },
  NotificationCenter: { html: list('notices'), csharp: `${razor('Modules/Notices/_Bell.cshtml')}\n${razor('Modules/Notices/_Notices.cshtml')}` },
  PropertyForm: {
    serenity: `import { EntityDialog } from '@serenity-is/corelib';

interface Product { Id?: number; Name?: string; Code?: string; Price?: number }

/** The dialog needs no field of its own: the form comes from the class in C#. */
export class ProductDialog extends EntityDialog<Product> {
  static override [Symbol.typeInfo] = this.registerClass('Shop.Products.ProductDialog');

  protected override getFormKey() { return 'Shop.Product'; }
  protected override getIdProperty() { return 'Id'; }
  protected override getNameProperty() { return 'Name'; }
  protected override getLocalTextPrefix() { return 'Shop.Product'; }
  protected override getService() { return 'Shop/Product'; }
}
`,
  },
};
