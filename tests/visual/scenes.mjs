/* What is photographed on every change. Each scene is drawn from the source of one checkout, so the same code draws
   the target branch and the change on the same machine. No picture is stored in the repository.
   Later tasks add their component pages to this list. */
import fs from 'node:fs';
import path from 'node:path';

export const THEMES = ['haly', 'haly-red', 'lozema-white', 'azure-accessible', 'azure-classic', 'azure-dark', 'contrast'];
export const LANGUAGES = [{ lang: 'ar', dir: 'rtl' }, { lang: 'en', dir: 'ltr' }];
export const SIZES = [{ name: 'desktop', width: 1440, height: 900 }, { name: 'tablet', width: 768, height: 1024 }, { name: 'phone', width: 390, height: 844 }];

const text = {
  ar: { title: 'الطلبات', body: 'اختبار الخط والأرقام: ‎1,250.00‎ ج.م', button: 'حفظ التغييرات', second: 'إلغاء', field: 'اسم المنتج', ok: 'تم الدفع', bad: 'مرفوض', wait: 'قيد المراجعة' },
  en: { title: 'Orders', body: 'Type and numbers: EGP 1,250.00', button: 'Save changes', second: 'Cancel', field: 'Product name', ok: 'Paid', bad: 'Refused', wait: 'In review' },
};

/* A plain sheet of every shared value: it needs no component, so it works from the first commit. */
const sheet = (t, colors) => `
<header class="x-head"><b>Lozema</b><span>${t.title}</span></header>
<main><h1>${t.title}</h1><p>${t.body}</p>
<div class="x-row"><button class="x-main">${t.button}</button><button class="x-second">${t.second}</button>
<label>${t.field} <input value="${t.title}"></label></div>
<div class="x-row"><i class="x-ok">${t.ok}</i><i class="x-bad">${t.bad}</i><i class="x-wait">${t.wait}</i></div>
<div class="x-colors">${colors.map(c => `<s style="background:var(${c})" title="${c}"></s>`).join('')}</div></main>`;
const layout = `
/* what a browser does by itself, written down so that the sheet looks the same with and without the shared base */
p{margin-block:1em}b{font-weight:700}input{box-sizing:content-box}
body{margin:0;background:var(--lozema-bg-page);color:var(--lozema-text-primary);font:var(--lozema-body-weight) var(--lozema-body-size)/var(--lozema-body-line) var(--lozema-font)}
.x-head{display:flex;gap:1rem;padding:.75rem 1rem;background:var(--lozema-header-bg);color:var(--lozema-header-text)}
main{margin:1rem;padding:1rem;background:var(--lozema-bg-surface);border-radius:var(--lozema-radius-lg);box-shadow:var(--lozema-shadow-card)}
h1{margin:0;font:var(--lozema-page-title-weight) var(--lozema-page-title-size)/var(--lozema-page-title-line) var(--lozema-font)}
.x-row{display:flex;flex-wrap:wrap;gap:.5rem;margin-block:1rem;align-items:center}
button,input{font:inherit;block-size:var(--lozema-control-height);padding-inline:.75rem;border-radius:var(--lozema-radius-md);border:1px solid var(--lozema-button-border)}
input{border-color:var(--lozema-border-control);background:var(--lozema-bg-field);color:var(--lozema-text-field)}
.x-main{background:var(--lozema-action-bg);color:var(--lozema-text-on-action);border-color:transparent}
.x-second{background:var(--lozema-bg-surface);color:var(--lozema-button-text)}
i{font-style:normal;padding:.125rem .5rem;border-radius:var(--lozema-radius-md)}
.x-ok{background:var(--lozema-success-bg);color:var(--lozema-success-on-bg)}.x-bad{background:var(--lozema-danger-bg);color:var(--lozema-danger-on-bg)}.x-wait{background:var(--lozema-warning-bg);color:var(--lozema-warning-on-bg)}
.x-colors{display:grid;grid-template-columns:repeat(auto-fill,1.25rem);gap:2px}.x-colors s{block-size:1.25rem}`;

/** The pages of one checkout. `root` is its folder; its design must be built. */
export function scenes(root) {
  const file = path.join(root, 'src/Lozema.Core/dist/lozema-core.css');
  if (!fs.existsSync(file)) return [];
  const colors = [...new Set(fs.readFileSync(path.join(root, 'src/Lozema.Core/themes/haly/theme.css'), 'utf8').match(/--lozema-(?!h-)[\w-]+(?=: (var\(--lozema-h-|#|rgb))/g))];
  return [{ name: 'shared-values', html: lang => `<title>Lozema</title><link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-core.css"><style>${layout}</style>${sheet(text[lang], colors)}` }];
}
