/* The frame of a page as plain HTML, as the server writes it. The pictures, the accessibility check and the tests use this page. */
const icon = name => `<i data-icon="${name}"></i>`;

const words = {
  ar: { skip: 'تجاوز إلى المحتوى', menu: 'القائمة الجانبية', back: 'الرجوع إلى الصفحة السابقة', search: 'ابحث عن صفحة أو منتج أو طلب', language: 'اللغة', theme: 'المظهر', notices: 'الإشعارات', fresh: 'الجديد: 3', account: 'حساب منى أحمد', initials: 'م أ', mine: 'حسابي', out: 'تسجيل الخروج', areas: 'مناطق التطبيق', admin: 'الإدارة', library: 'مكتبة المكونات', main: 'القائمة الرئيسية', home: 'لوحة التحكم', sales: 'المبيعات', products: 'المنتجات', orders: 'الطلبات', people: 'الأشخاص والصلاحيات', users: 'المستخدمون', audit: 'سجل التدقيق', settings: 'الإعدادات', device: 'مثل الجهاز', contrast: 'تباين عالٍ', path: 'مسار الصفحة', name: 'كرسي مكتب بظهر شبكي', sub: 'آخر تعديل اليوم', save: 'حفظ', preview: 'معاينة', text: 'محتوى الصفحة.' },
  en: { skip: 'Skip to content', menu: 'Side menu', back: 'Back to the previous page', search: 'Search pages, products, orders', language: 'Language', theme: 'Theme', notices: 'Notices', fresh: 'new: 3', account: 'Account of Mona Ahmed', initials: 'MA', mine: 'My account', out: 'Sign out', areas: 'Areas', admin: 'Administration', library: 'Component library', main: 'Main menu', home: 'Dashboard', sales: 'Sales', products: 'Products', orders: 'Orders', people: 'People and rights', users: 'Users', audit: 'Audit log', settings: 'Settings', device: 'Same as the device', contrast: 'High contrast', path: 'Where this page is', name: 'Office chair with a mesh back', sub: 'Last changed today', save: 'Save', preview: 'Preview', text: 'The content of the page.' },
};
const themes = { ar: [['haly', 'هالي تيل'], ['haly-red', 'هالي ريد'], ['azure-dark', 'هالي بلو دارك']], en: [['haly', 'Haly Teal'], ['haly-red', 'Haly Red'], ['azure-dark', 'Haly Blue Dark']] };

/** `current` is the page in the menu; `at` is the start of every address; `side` is the saved choice of the person. */
export const shellPage = (lang, { current = 'products', at = '#', side = 'open' } = {}) => {
  const w = words[lang];
  const link = (page, name, sign, badge = '') => `<a href="${at}${page}"${page === current ? ' aria-current="page"' : ''}>${icon(sign)}<span>${w[name]}</span>${badge}</a>`;
  const list = (id, name, sign, items, extra = '') => `<div class="${extra}"><button type="button" class="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn" popovertarget="${id}" data-lz-name><span class="lz-sr">${w[name]}</span>${sign}</button><div class="lz-pop lz-list-pop" id="${id}" popover>${items}</div></div>`;
  const languages = `<form method="post" action="${at}language"><button class="lz-item" name="language" value="ar" lang="ar" dir="rtl">العربية</button><button class="lz-item" name="language" value="en" lang="en" dir="ltr">English</button></form>`;
  const looks = [...themes[lang], ['device', w.device], ['contrast', w.contrast]].map(([id, name]) => `<button type="button" class="lz-item" data-lz-choose-theme="${id}" aria-pressed="${id === 'haly'}">${name}</button>`).join('');
  return `<body class="lz-app" data-lz-side="${side}">
<a class="lz-skip" href="#main">${w.skip}</a>
<header class="lz-top">
  <button type="button" class="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn" data-lz-toggle-side aria-expanded="false" aria-label="${w.menu}" data-lz-name>${icon('menu')}</button>
  <button type="button" class="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn" data-lz-back="${at}home" data-lz-back-skip="${at}sign-in" aria-label="${w.back}" data-lz-name>${icon('arrow')}</button>
  <a class="lz-logo lz-logo-header" href="${at}home" aria-label="Lozema"></a>
  <div class="lz-top-mid"><button type="button" class="lz-btn lz-search-btn">${icon('search')}<span>${w.search}</span><kbd>Ctrl K</kbd></button></div>
  <div class="lz-top-end">
    ${list('languages', 'language', icon('globe'), languages, 'lz-from-tablet')}
    ${list('looks', 'theme', icon('sun'), looks, 'lz-from-tablet')}
    <a class="lz-btn lz-btn-quiet lz-btn-icon lz-btn-counted lz-frame-btn" href="${at}notices" data-lz-name><span class="lz-sr">${w.notices} (${w.fresh})</span>${icon('bell')}<span class="lz-count" aria-hidden="true">3</span></a>
    ${list('account', 'account', `<span class="lz-avatar" aria-hidden="true">${w.initials}</span>`, `<a class="lz-item" href="${at}account">${icon('user')}${w.mine}</a><hr class="lz-menu-line">${languages}<hr class="lz-menu-line">${looks}<hr class="lz-menu-line"><form method="post" action="${at}sign-out"><button class="lz-item">${icon('out')}${w.out}</button></form>`)}
  </div>
</header>
<div class="lz-shell">
  <div class="lz-side">
    <nav class="lz-areas" aria-label="${w.areas}"><a class="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn" href="${at}home" aria-current="true" aria-label="${w.admin}" data-lz-name>${icon('panel')}</a><a class="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn" href="${at}library" aria-label="${w.library}" data-lz-name>${icon('book')}</a></nav>
    <nav class="lz-nav" aria-label="${w.main}">${link('home', 'home', 'home')}<h2>${w.sales}</h2>${link('products', 'products', 'box')}${link('orders', 'orders', 'cart', `<span class="lz-badge">12</span>`)}<h2>${w.people}</h2>${link('users', 'users', 'users')}${link('audit', 'audit', 'history')}${link('settings', 'settings', 'gear')}</nav>
    <div class="lz-side-end"><button type="button" class="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn" data-lz-toggle-side aria-expanded="false" aria-label="${w.menu}" data-lz-name>${icon('back')}${icon('back')}</button></div>
  </div>
  <main class="lz-main" id="main" tabindex="-1">
    <nav class="lz-crumbs" aria-label="${w.path}"><ol><li><a href="${at}products">${w.products}</a>${icon('next')}</li><li><span aria-current="page">${w.name}</span></li></ol></nav>
    <div class="lz-page-head"><div><h1>${w.name}</h1><p class="lz-soft">${w.sub}</p></div><div class="lz-page-actions"><button type="button" class="lz-btn lz-btn-main">${w.save}</button><button type="button" class="lz-btn">${w.preview}</button></div></div>
    <p>${w.text}</p>
  </main>
</div>
<script type="module">
import { iconMarkup, startShell } from '/src/Lozema.Core/dist/lozema-core.js';
for (const place of document.querySelectorAll('[data-icon]')) place.outerHTML = iconMarkup(place.dataset.icon);
globalThis.stopShell = startShell();
</script></body>`;
};
