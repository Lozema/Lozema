from pathlib import Path
_R=Path(__file__).resolve().parents[1]
import re
SRC=str(_R/'source-p3')+'/';OUT=str(_R/'app')+'/'
def load(n):
    global s; s=open(SRC+n,encoding='utf-8').read()
def save(n): open(OUT+n,'w',encoding='utf-8').write(s)
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:160]); s=s.replace(a,b)

# ================= index.html
load('index.html')
r('data-lz-theme="azure-accessible"','data-lz-theme="lozema-white"')
r('<title>Lozema Preview</title>','<title>Lozema White proposal</title>')
r("'lozema-preview'","'lozema-white-proposal'")
r("if (!/^azure-/.test(p.theme || '')) p.theme = old[p.theme] || 'azure-accessible';","if (!/^(azure-|lozema-white$)/.test(p.theme || '')) p.theme = old[p.theme] || 'lozema-white';")
r('Standalone review preview of an Arabic-first admin design system: dashboard, products, orders, users, settings, audit log and a component library with a playground, in Arabic and English.','Interactive design proposal for a white theme of an Arabic-first admin design system, with sample data: dashboard, products, orders, users, audit log, settings, search and dialogs, in Arabic and English. Not approved and not in production.')
save('index.html')

# ================= data.js
load('assets/data.js')
i=s.index("  const audit = [[");j=s.index("  const notes = [")
s=s[:i]+r'''  /* one row: area, action, user, field ar/en, old, new, record. A value is text as it was typed, or [ar, en] when the system knows both words. */
  const audit = [
    ['products', 'edit', 2, 'سعر البيع', 'Sale price', '1,120.00', '1,090.00', 21], ['orders', 'edit', 4, 'الحالة', 'Status', ['جديد', 'New'], ['قيد التجهيز', 'Packing'], 5], ['products', 'edit', 3, 'الاسم', 'Name', 'منظم أدراج', 'منظم أدراج بستة أقسام', 34],
    ['security', 'fail', 5, 'تسجيل الدخول', 'Sign-in', null, ['كلمة مرور خاطئة', 'Wrong password'], 88], ['users', 'edit', 1, 'الدور', 'Role', ['مشاهد', 'Viewer'], ['مبيعات', 'Sales'], 18], ['products', 'edit', 2, 'المخزون', 'Stock', '40', '65', 3],
    ['orders', 'edit', 7, 'العميل', 'Customer', 'Studio 45', 'شركة النخيل للضيافة', 12], ['settings', 'edit', 9, 'مدة الجلسة', 'Session length', '30', '60', 0], ['products', 'add', 3, 'الاسم', 'Name', '', 'قارئ باركود', 24],
    ['security', 'fail', 8, 'صلاحية مرفوضة', 'Permission denied', null, ['حذف منتج', 'Delete product'], 41], ['products', 'del', 1, 'الاسم', 'Name', 'منظم أدراج', '', 0], ['users', 'edit', 9, 'كلمة المرور', 'Password', '••••', '••••', 7]];
  const perDay = [6, 5, 9, 4, 7, 3, 2, 8, 6, 5, 11, 4, 3, 6]; let k0 = 0;
  const log = perDay.flatMap((n, d) => Array.from({ length: n }, (_, i) => { const a = audit[k0 % 12]; k0++; return { id: 901 - k0, at: at(d, 11 - i % 10, (59 - k0 * 7 % 60)), mod: a[0], act: a[1], by: a[2], ar: a[3], en: a[4], old: a[5], now: a[6], rec: a[7] || a[0] }; })).sort((a, b) => a.at < b.at ? 1 : -1);
'''+s[j:]
r("return { cats, products,","""/* second-language names, used by search only: the interface shows the name as it was registered */
  const FE = ['Noura', 'Khaled', 'Layla', 'Sami', 'Hind', 'Majed', 'Reem', 'Yousef', 'Dana', 'Tariq', 'Salma', 'Omar'], LE = ['Al-Rashed', 'Al-Fares', 'Al-Salem', 'Al-Najjar', 'Al-Badr', 'Al-Haddad', 'Al-Zain', 'Al-Mutairi'], CE = ['Al Waha Establishment', 'Al Rukn Bookshop', 'Palm Hospitality Company', 'Horizon Schools', 'Sunrise Clinics', 'House Cafe', 'بلو هاربور', 'Sanad Services Company', 'ستوديو 45', 'Al Mada Training Center'];
  const alias = n => { const i = C.indexOf(n); if (i >= 0) return CE[i]; const [f, l] = n.split(' '); return FE[F.indexOf(f)] && LE[L.indexOf(l)] ? FE[F.indexOf(f)] + ' ' + LE[L.indexOf(l)] : ''; };
  users.forEach(u => u.en = alias(u.name)); const customers = [...new Set(orders.map(o => o.who))].map(name => ({ name, en: alias(name) })), aliasOf = Object.fromEntries(customers.map(c => [c.name, c.en]));
  return { customers, aliasOf, cats, products,""")
save('assets/data.js')

# ================= ui.js
load('assets/ui.js')
r("theme: 'azure-accessible', contrast: false","theme: 'lozema-white', contrast: false")
r("'lozema-preview'","'lozema-white-proposal'")
r("/* ---------- preferences ---------- */","/* ---------- preferences ---------- */\n/* The product default does not change in this proposal. White only opens first here because it is what is being reviewed. */\nconst PRODUCT_DEFAULT_THEME = 'azure-accessible', PLANNED_DEFAULT_THEME = 'lozema-white';")
r("const systemDark =","const APPLE = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), keyHint = k => APPLE ? '⌘ ' + k : 'Ctrl ' + k;\nconst systemDark =")
r("/* ---------- icons: original","""/* ---------- search in both languages ---------- */
/* fold() applies norm() letter by letter and remembers where each letter came from, so the match can be marked in the original text. */
/* Both the letters and the folded texts are remembered, because every key press reads the same titles again. At most 3,000 texts, the oldest leaves first. */
const letters = new Map(), folded = new Map();
const letter = c => { let n = letters.get(c); if (n === undefined) letters.set(c, n = /\\s/.test(c) ? ' ' : norm(c)); return n; };
const fold = t => { const s = String(t ?? ''); let r = folded.get(s); if (r) return r; let f = '', i = 0; const at = []; for (const c of s) { for (const x of letter(c)) { f += x; at.push(i); } i++; } if (folded.size >= 3000) folded.delete(folded.keys().next().value); folded.set(s, r = { f, at }); return r; };
/* A word also starts after the Arabic article and its prefixes: "منتجات" finds "المنتجات". */
const wordAt = (f, q) => { let i = -1; while ((i = f.indexOf(q, i + 1)) >= 0) if (/(^|[^\\p{L}\\p{N}])([وفبكل]?ال|لل)?$/u.test(f.slice(0, i))) return i; return -1; };
const marked = (t, words) => { const c = [...String(t ?? '')], { f, at } = fold(t), on = new Set(); words.forEach(w => { let i = wordAt(f, w); if (i < 0) i = f.indexOf(w); if (i >= 0) for (let k = i; k < i + w.length; k++) on.add(at[k]); }); let h = '', o = false; c.forEach((x, i) => { if (on.has(i) !== o) { h += o ? '</mark>' : '<mark>'; o = !o; } h += esc(x); }); return h + (o ? '</mark>' : ''); };
/* rank(item, words): lower is better, null when a word is missing. t title, o the same title in the other language, s code or detail, x other words people use */
const rank = (it, words) => { let sum = 0; for (const w of words) { let b = null; [[it.t, 0], [it.o, 1], [it.s, 2], [it.x, 3]].forEach(([t, k]) => { if (!t) return; const f = fold(t).f, i = wordAt(f, w), v = i === 0 ? k : i > 0 ? k + .5 : w.length > 2 && f.includes(w) ? k + 20 : null; if (v != null && (b == null || v < b)) b = v; }); if (b == null) return null; sum += b; } return sum; };
LZ.find = (items, q) => { const words = fold(q).f.split(' ').filter(Boolean), l = items.map(x => [x, rank(x, words)]).filter(x => x[1] != null), whole = l.some(x => x[1] < 20); return { words, hits: l.filter(x => !whole || x[1] < 20).sort((a, b) => a[1] - b[1]).map(x => x[0]) }; };
/* the same rule for the search box of a list: every word, in any of the given texts, in either language */
const matches = (q, ...texts) => { const f = fold(texts.filter(Boolean).join(' ')).f; return fold(q).f.split(' ').filter(Boolean).every(w => f.includes(w)); };

/* ---------- icons: original""")
# old and new value
r("/* ---------- popups ---------- */","""/* Old and new value. The pair follows the interface direction and every value is isolated, so Arabic and Latin values can never swap places. */
const valueText = v => Array.isArray(v) ? T(v[0], v[1]) : v;
const diff = (old, now) => { const o = valueText(old), n = valueText(now), part = (t, v, none) => v ? `<${t}><bdi>${esc(v)}</bdi></${t}>` : `<span class="muted">${none}</span>`; return old === null ? `<span class="diff"><bdi>${esc(n)}</bdi></span>` : `<span class="diff"><span class="sr">${T('السابق', 'Old')}</span>${part('del', o, T('فارغ', 'Empty'))}${icon('arrow')}<span class="sr">${T('الجديد', 'New')}</span>${part('ins', n, T('محذوف', 'Removed'))}</span>`; };
LZ.diff = diff;

/* Filter row of a list page. On a narrow screen only the search stays, and one button with a count opens the rest.
   f: state, find: [key, label, placeholder], fields: () => markup of the fields, keys: state keys that count as filters, tools: buttons at the end */
const narrow = () => innerWidth < 700;
LZ.filters = o => { const n = o.keys.filter(k => Array.isArray(o.f[k]) ? o.f[k].length : o.f[k]).length, sm = narrow(); return `<div class="filters" data-filters>${field(o.find[0], (id, a) => `<div class="addon"><span class="unit">${icon('search')}</span><input class="input" id="${id}" ${a} type="search" dir="auto" data-search value="${esc(o.f.q)}" placeholder="${esc(sm ? o.find[0] : o.find[1])}"></div>`, { c: 'find' })}${sm ? `<button type="button" class="btn" data-morefilters aria-haspopup="dialog">${icon('filter')}<span>${T('التصفية', 'Filters')}</span>${n ? `<span class="badge t-info">${nf(n)}</span>` : ''}</button>` : o.fields()}${o.tools ? `<div class="tools">${o.tools}</div>` : ''}</div>`; };
LZ.bindFilters = (v, o, apply) => {
  const set = (k, x) => { o.f[k] = x; apply(); badge(); }, badge = () => { const b = $('[data-morefilters]', v); if (!b) return; const n = o.keys.filter(k => Array.isArray(o.f[k]) ? o.f[k].length : o.f[k]).length; $('.badge', b)?.remove(); if (n) b.insertAdjacentHTML('beforeend', `<span class="badge t-info">${nf(n)}</span>`); };
  const bind = r => { $$('[data-f]', r).forEach(s => s.addEventListener('change', () => set(s.dataset.f, s.type === 'checkbox' ? s.checked : s.value))); r.addEventListener('datechange', e => { const k = e.target.closest('[data-field]')?.dataset.field; if (k in o.f || o.keys.includes(k)) set(k, e.detail); }); r.addEventListener('combochange', e => { const k = e.target.closest('[data-field]')?.dataset.field; if (o.keys.includes(k)) set(k, e.detail); }); };
  bind($('[data-filters]', v)); let tm; $('[data-search]', v).addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => { o.f.q = e.target.value; const n = apply(); if (typeof n === 'number') LZ.say(nRecords(n)); }, 250); });
  $('[data-morefilters]', v)?.addEventListener('click', () => LZ.dialog({ title: o.title || T('التصفية', 'Filters'), side: true, light: true, body: `<div class="stack lg" data-filters>${o.fields()}</div>`, foot: btn(T('عرض النتائج', 'Show results'), { v: 'main', a: 'data-close="ok"' }) + btn(T('مسح', 'Clear'), { a: 'data-close="clear"' }), onOpen: d => bind($('[data-filters]', d)) }).then(x => { if (x === 'clear') { o.keys.forEach(k => o.f[k] = Array.isArray(o.f[k]) ? [] : ''); apply(); badge(); } }));
};

/* ---------- popups ---------- */""")
# a hover opened flyout is pinned by a click, not closed by it
r("if (b.dataset.pop) { const p = popOf(b);","if (b.dataset.pop) { const p = popOf(b); if (p?.hovered) { p.hovered = false; if (e.detail === 0) $('a,button', p)?.focus(); return; }")
r("addEventListener('resize', () => LZ.closePops());","""addEventListener('resize', () => LZ.closePops());
/* rail flyouts open under the pointer too; a click, Enter or Space does the same for keyboard and touch */
let flyT; const flyEnd = () => { clearTimeout(flyT); flyT = setTimeout(() => $$('.fly:popover-open').forEach(p => { if (p.hovered) { p.hovered = false; closePop(p); } }), 220); };
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest?.('[data-fly]'), p = b && popOf(b); if (p) { clearTimeout(flyT); flyT = setTimeout(() => { if (!p.matches(':popover-open')) { openPop(b, false); p.hovered = true; } }, 120); } else if (e.target.closest?.('.fly')) clearTimeout(flyT); else if ($('.fly:popover-open')) flyEnd(); else clearTimeout(flyT); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.fly:popover-open').forEach(p => { if (!p.contains(e.target)) { p.hovered = false; closePop(p); } }); });""")
r("const closePop = (p, back) => { if (!p?.matches(':popover-open')) return;","const closePop = (p, back) => { if (!p?.matches(':popover-open')) return; p.hovered = false;")
# dialog: light overlays close on an outside click, extra class
r("LZ.dialog = ({ title, body, foot, w, side, ask, dirty, scope, onOpen })","LZ.dialog = ({ title, body, foot, w, side, ask, dirty, scope, onOpen, light, cls })")
r("if (side) d.classList.add('side');","if (side) d.classList.add('side'); if (cls) d.classList.add(cls); if (light) { let down; d.addEventListener('pointerdown', e => down = e.target === d); d.addEventListener('click', e => { const q = d.getBoundingClientRect(); if (e.target === d && down && (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom)) shut(''); }); }")
r("  d.showModal(); LZ.enhance(d);","  if (!$('dialog:modal')) { const h = document.documentElement, q = h.getBoundingClientRect(); h.style.setProperty('--bar-l', Math.max(0, q.left) + 'px'); h.style.setProperty('--bar-r', Math.max(0, innerWidth - q.right) + 'px'); }\n  d.showModal(); LZ.enhance(d);")
# choice lists search in both languages: [key, label, other language]
r("hits = o.items.filter(x => !q || norm(x[1]).includes(q));","hits = o.items.filter(x => !q || matches(inp.value, x[1], x[2]));")
# charts: time direction and one color per series
r("return `<div class=\"stack sm\"><div class=\"legend\" ${o.series.length < 2 ? 'hidden' : ''}>","const ends = o.ends || [o.labels[0], o.labels.at(-1)]; return `<div class=\"stack sm\"><div class=\"legend ${o.type === 'bar' ? 'sq' : ''}\" ${o.series.length < 2 ? 'hidden' : ''}>")
r("tabindex=\"0\" role=\"img\" aria-label=\"${esc(o.title + '. ' + o.sum + ' '","tabindex=\"0\" role=\"img\" aria-label=\"${esc(o.title + '. ' + o.sum + ' ' + (o.time === false ? '' : T(`الزمن من اليمين إلى اليسار، من ${ends[0]} إلى ${ends[1]}. `, `Time runs left to right, from ${ends[0]} to ${ends[1]}. `))")
r("\"></div><details class=\"small\"><summary>${T('عرض البيانات في جدول'","\"></div>${o.time === false ? '' : `<div class=\"timeline\" aria-hidden=\"true\"><span><b>${T('الأقدم', 'Oldest')}</b> <bdi>${esc(ends[0])}</bdi></span><i></i>${icon('next')}<span><b>${T('الأحدث', 'Latest')}</b> <bdi>${esc(ends[1])}</bdi></span></div>`}<details class=\"small\"><summary>${T('عرض البيانات في جدول'")
r("--lozema-chart-${k ? 2 : 1}","--lozema-chart-${k + 1}",3)
# grid: remembered page size, day groups, sums beside the pager, size classes for phones
r("size: o.size || 20, sort:","size: (o.save && LZ.prefs.sizes?.[o.save]) || o.size || 20, sort:")
r("st.size = +e.target.value; st.page = 1;","st.size = +e.target.value; if (o.save) { (LZ.prefs.sizes ??= {})[o.save] = st.size; LZ.save(); } st.page = 1;")
r("else body = pg.map((r, i) => { const s = st.sel.has(r[key]), op = st.open.has(r[key]), nm = esc(o.name ? o.name(r) : r[key]); return `<tr","else body = pg.map((r, i) => { const s = st.sel.has(r[key]), op = st.open.has(r[key]), nm = esc(o.name ? o.name(r) : r[key]), day = o.group && !st.sort ? o.group(r) : '', span = cs.length + lead + (o.actions ? 1 : 0); return (day && (!i || o.group(pg[i - 1]) !== day) ? `<tr role=\"row\" class=\"daygroup\"><td role=\"gridcell\" colspan=\"${span}\" style=\"max-inline-size:none\"><span>${day}</span></td></tr>` : '') + `<tr")
r("<label class=\"row push\"><span class=\"soft\">${T('الصفوف', 'Rows')}</span>","${o.sum && all.length ? `<span class=\"sum\">${cs.filter(c => o.sum[c.f]).map(c => `<span class=\"soft\">${T('الإجمالي لكل النتائج', 'Total of all results')}</span> <strong>${o.sum[c.f](all)}</strong>`).join(' · ')}</span>` : ''}<label class=\"row push size\"><span class=\"soft\">${T('الصفوف', 'Rows')}</span>")
r("ibtn('first', T('الصفحة الأولى', 'First page'), { a:","ibtn('first', T('الصفحة الأولى', 'First page'), { c: 'edge', a:")
r("ibtn('last', T('الصفحة الأخيرة', 'Last page'), { a:","ibtn('last', T('الصفحة الأخيرة', 'Last page'), { c: 'edge', a:")
r("ibtn('back', T('الصفحة السابقة', 'Previous page'), { a:","ibtn('back', T('الصفحة السابقة', 'Previous page'), { c: 'pg', a:")
r("rove(focus); o.onDraw?.(st, all);","rove(focus); LZ.headShift(); o.onDraw?.(st, all);")
r("/* ---------- wire up new markup ---------- */","""/* When the page scrolls instead of the table (tablets, phones, small windows), the column names follow under the app header. */
LZ.headShift = () => $$('.gridwrap').forEach(w => { const h = $('thead', w); if (!h) return; const inner = w.scrollHeight > w.clientHeight + 1 && getComputedStyle(w.parentElement).display === 'flex', b = w.getBoundingClientRect(), bar = $('.top')?.offsetHeight || 0, y = inner || w.closest('.scope') ? 0 : Math.round(Math.max(0, Math.min(bar - b.top, b.height - h.offsetHeight - 40))); h.style.transform = y ? `translateY(${y}px)` : ''; h.classList.toggle('moved', !!y); });
addEventListener('scroll', () => LZ.headShift(), { passive: true }); addEventListener('resize', () => LZ.headShift());

/* ---------- wire up new markup ---------- */""")
save('assets/ui.js')

# ================= app.js
load('assets/app.js')
r("const NAV = () => ({","/* other words people type for a page, in both languages */\nconst WORDS = { dashboard: 'الرئيسية لوحة التحكم نظرة عامة home overview', products: 'الأصناف السلع البضائع المخزون items catalog inventory stock', orders: 'المبيعات الفواتير sales invoices', users: 'الحسابات الصلاحيات الموظفون accounts permissions members staff admin administrator مدير', translations: 'النصوص localization translation', audit: 'سجل التدقيق سجل الأحداث سجل المراجعة سجل النشاط audit trail activity history events', preferences: 'الضبط التفضيلات configuration preferences options', themes: 'الألوان المظهر colors appearance', tokens: 'fonts colors', review: 'guide' };\nconst NAV = () => ({")
r("['themes', 'palette', T('مقارنة السمات', 'Compare themes')],","['white', 'star', T('الأبيض: قبل وبعد', 'White: before and after')], ['themes', 'palette', T('مقارنة السمات', 'Compare themes')],")
r("/^(components|c|themes|tokens|review)$/","/^(components|c|themes|tokens|review|white)$/")
# navigation: open, rail only, or drawer
i=s.index("const navHtml = () => {");j=s.index("/* name, label, icon, short description, four swatches */")
s=s[:i]+r'''/* full from 1200px, rail only between 992 and 1199 or when collapsed, drawer below 992 */
LZ.rail = () => innerWidth >= 992 && (innerWidth < 1200 || LZ.prefs.collapsed);
const AREAS = () => [['admin', 'panel', T('منطقة الإدارة', 'Admin area'), 'dashboard'], ['library', 'book', T('مكتبة المكونات', 'Component library'), 'components']];
const curPage = () => route.name === 'product' ? 'products' : route.name === 'order' ? 'orders' : route.name === 'components' && route.arg ? 'components-' + route.arg : route.name === 'c' ? 'components-' + catOf('LZ-' + route.arg.slice(3).toUpperCase()).k : route.name;
const navLinks = (k, cur) => NAV()[k].map(x => x.t ? `<h2>${x.t}</h2>` : `<a href="#${x[0]}" ${x[0] === cur ? 'aria-current="page"' : ''}>${icon(x[1])}<span>${x[2]}</span>${x[3] ? `<span class="badge" aria-label="${T('جديد:', 'New:')} ${nf(x[3])}">${nf(x[3])}</span>` : ''}</a>`).join('');
const navHtml = drawer => {
  const a = areaOf(route.name), cur = curPage(), rail = !drawer && LZ.rail();
  return `<nav class="rail" aria-label="${rail ? T('القائمة الرئيسية', 'Main navigation') : T('المناطق الرئيسية', 'Main areas')}">${AREAS().map(([k, i, t, h]) => rail
    ? `<button type="button" class="btn quiet icon-only" data-pop="fly-${k}" data-fly data-sub aria-expanded="false" aria-label="${t}" ${a === k ? 'data-area' : ''}>${icon(i)}</button><div class="pop fly" id="fly-${k}" popover="manual"><nav class="nav" aria-label="${t}">${navLinks(k, cur)}</nav></div>`
    : `<a class="btn quiet icon-only" href="#${h}" aria-label="${t}" data-tip="${t}" ${a === k ? 'aria-current="true"' : ''}>${icon(i)}</a>`).join('')}${rail ? '<hr>' + NAV()[a].filter(x => !x.t).map(x => `<a class="btn quiet icon-only" href="#${x[0]}" aria-label="${x[2]}" data-tip="${x[2]}" ${x[0] === cur ? 'aria-current="page"' : ''}>${icon(x[1])}</a>`).join('') : ''}</nav>${rail ? '' : `<nav class="nav" aria-label="${T('القائمة الرئيسية', 'Main navigation')}">${navLinks(a, cur)}</nav>`}`;
};
'''+s[j:]
r("const THEMES = () => [","const THEMES = () => [['lozema-white', T('لوزيما الأبيض', 'Lozema White'), 'star', T('مقترح للمراجعة. يصبح الافتراضي فقط بعد موافقتك.', 'Proposal under review. Becomes the default only after your approval.')], ")
r("الهوية نفسها بألوان أوضح للقراءة. الافتراضي.', 'The same look with colors that are easier to read. Default.'","الهوية نفسها بألوان أوضح للقراءة. الافتراضي الحالي.', 'The same look with colors that are easier to read. The current default.'")
r("Ctrl K\">${icon('search')}","${keyHint('K')}\">${icon('search')}")
r("<kbd>Ctrl K</kbd></button></div>","<kbd>${keyHint('K')}</kbd></button></div>")
r("style=\"inline-size:360px;padding:0\"","")
r("<div class=\"shell ${LZ.prefs.collapsed ? 'collapsed' : ''}\">","<div class=\"shell\">")
r("const paintNav = () => { $('.shell>.side-nav').innerHTML = navHtml(); };","const paintNav = () => { const n = $('.shell>.side-nav'); if (!n) return; n.innerHTML = navHtml(); document.body.classList.toggle('rail-only', LZ.rail()); $('#nav-b')?.setAttribute('aria-expanded', innerWidth >= 1200 && !LZ.prefs.collapsed); };\n/* crossing a width where the layout changes */\n['(min-width:1200px)', '(min-width:992px)'].forEach(q => matchMedia(q).addEventListener('change', () => { if (innerWidth >= 1200) $('dialog.drawer')?.shut?.('x'); paintNav(); }));\nmatchMedia('(min-width:700px)').addEventListener('change', () => { if (route.name !== 'sign-in' && !dirty?.() && !$('dialog[open]')) render(false); });")
r("if (innerWidth < 992) { LZ.dialog(","if (innerWidth < 1200) { LZ.dialog(")
r("`<div class=\"side-nav\">${navHtml()}</div>`","`<div class=\"side-nav\">${navHtml(true)}</div>`")
r("LZ.save(); $('.shell').classList.toggle('collapsed'); b.setAttribute('aria-expanded', !LZ.prefs.collapsed); }","LZ.save(); paintNav(); LZ.headShift(); }")
r("[['Ctrl K', T('البحث السريع'","[[keyHint('K'), T('البحث السريع'"); r("['Ctrl S', T('حفظ النموذج'","[keyHint('S'), T('حفظ النموذج'")
# search dialog
i=s.index("const palette = () => {");j=s.index("/* ---------- pages ---------- */")
s=s[:i]+r'''/* Every entry carries its name in both languages, so the query can be in either one whatever the interface language is. */
const both = f => { const a = LZ.withLang('ar', f), e = LZ.withLang('en', f); return LZ.lang === 'ar' ? [a, e] : [e, a]; };
const searchIndex = () => {
  const G = { pg: T('صفحات', 'Pages'), cm: T('أوامر', 'Commands'), us: T('مستخدمون', 'Users'), cu: T('عملاء', 'Customers'), pr: T('منتجات', 'Products'), or: T('طلبات', 'Orders'), co: T('مكونات', 'Components') };
  const [N, M] = both(NAV), page = k => { let sec = ''; return N[k].map((x, i) => x.t ? (sec = x.t, null) : { t: x[2], o: M[k][i][2], x: WORDS[x[0]], h: x[0], i: x[1], g: G.pg, p: sec }).filter(Boolean); };
  const [S, S2] = both(SETTINGS), set = S.map(([k, i, t], n) => ({ t, o: S2[n][2], h: 'preferences-' + k, i, g: G.pg, p: T('الإعدادات', 'Settings') }));
  const cmds = [{ t: T('إضافة منتج', 'Add a product'), o: T('Add a product', 'إضافة منتج'), x: 'new جديد', h: 'product-new', i: 'plus' }, { t: T('التبديل إلى الإنجليزية', 'Switch to Arabic'), o: T('Switch to English', 'التبديل إلى العربية'), x: 'language اللغة', run: () => LZ.actions.lang({ dataset: { v: LZ.lang === 'ar' ? 'en' : 'ar' } }), i: 'globe' }].map(x => ({ ...x, g: G.cm }));
  const start = [...page('admin'), ...cmds, ...page('library')], R = both(ROLES);
  return { start, all: [...start, ...set, ...DB.users.map(u => ({ t: u.name, o: u.en, s: R[0][u.role][0], x: u.mail + ' ' + R[1][u.role][0], h: 'users-' + u.id, i: 'user', g: G.us })), ...DB.customers.map((c, i) => ({ t: c.name, o: c.en, h: 'orders-customer' + i, i: 'users', g: G.cu, p: T('طلبات العميل', 'Orders of this customer') })), ...DB.products.map(p => ({ t: pname(p), o: LZ.lang === 'ar' ? p.en : p.ar, s: p.code, x: both(() => catName(p.cat)).join(' '), h: 'product-' + p.id, i: 'box', g: G.pr })), ...DB.orders.map(o => ({ t: T('طلب ', 'Order ') + o.id, o: T('Order ', 'طلب ') + o.id, s: o.who, x: DB.aliasOf[o.who], h: 'order-' + o.id, i: 'cart', g: G.or })), ...SPECS.map(c => ({ t: T(AR[c.id][0], c.name), o: T(c.name, AR[c.id][0]), s: c.id, h: 'c-' + c.id.toLowerCase(), i: 'cards', g: G.co }))] };
};
const palette = () => {
  const { start, all } = searchIndex(); let hits = [], cur = 0, run = null;
  LZ.dialog({ title: T('البحث السريع', 'Quick search'), w: 620, cls: 'palette', light: true, body: `<div class="addon"><span class="unit">${icon('search')}</span><input class="input" autofocus role="combobox" aria-expanded="true" aria-controls="pal" aria-label="${T('ابحث بالعربية أو الإنجليزية', 'Search in Arabic or English')}" dir="auto" autocomplete="off" placeholder="${T('ابحث بالعربية أو الإنجليزية', 'Search in Arabic or English')}"></div><div id="pal" role="listbox" aria-label="${T('النتائج', 'Results')}"></div>`, onOpen: d => {
    const i = $('input', d), l = $('#pal', d), mark = () => { $$('[role=option]', l).forEach((x, k) => { x.classList.toggle('active', k === cur); x.setAttribute('aria-selected', k === cur); if (k === cur) { x.scrollIntoView({ block: 'nearest' }); i.setAttribute('aria-activedescendant', x.id); } }); };
    const draw = () => {
      const q = i.value.trim(), f = q ? LZ.find(all, q) : { words: [], hits: start }, by = {}; f.hits.forEach(x => (by[x.g] ??= []).push(x)); hits = Object.values(by).flatMap(a => a.slice(0, q ? 5 : 20)); cur = 0; let g = '';
      /* under each name: the name in the other language when that is what matched, then where it lives */
      const sub = x => { const own = f.words.every(w => fold(x.t).f.includes(w)), a = q && !own && x.o && f.words.some(w => fold(x.o).f.includes(w)) ? `<bdi>${marked(x.o, f.words)}</bdi>` : '', w = x.p || ''; return [a, w && esc(w)].filter(Boolean).join(' · '); };
      l.innerHTML = hits.map((x, k) => (x.g !== g ? `<div class="menu-title" role="presentation">${g = x.g}</div>` : '') + `<div class="item" role="option" id="pal-${k}" data-k="${k}">${icon(x.i)}<span class="grow clip"><bdi>${marked(x.t, f.words)}</bdi>${sub(x) ? `<span class="muted small clip">${sub(x)}</span>` : ''}</span>${x.s ? `<bdi class="muted small">${marked(x.s, f.words)}</bdi>` : ''}</div>`).join('') || empty('search', T('لا توجد نتائج', 'No results'), T('جرّب كلمة أقصر أو رقمًا، بأي من اللغتين.', 'Try a shorter word or a number, in either language.')); l.scrollTop = 0; mark(); if (q) LZ.say(T('عدد النتائج: ', 'Results: ') + nf(hits.length)); };
    const pick = k => { run = hits[k]; if (run) d.shut('go'); }; i.oninput = draw; i.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1); mark(); } else if (e.key === 'Enter') { e.preventDefault(); pick(cur); } }; l.onclick = e => { const o = e.target.closest('[data-k]'); if (o) pick(+o.dataset.k); }; draw(); i.focus();
  } }).then(v => { if (v === 'go' && run) run.run ? run.run() : go(run.h); });
};
LZ.searchIndex = searchIndex;

'''+s[j:]
r("o: { q: '', st: '' }, a: { mod: '', act: '' }","o: { q: '', st: '', from: '', to: '' }, u: { q: '', role: '', on: '', tfa: '' }, a: { q: '', by: '', mod: '', act: '', from: '', to: '', fail: false }")
# dashboard
r("""const kpi = (t, val, ex, h, sp) => `<a class="card kpi" href="#${h}"><span class="soft">${t}</span><span class="figure">${val}</span><span>${ex}</span>${sp ? spark(sp) : ''}</a>`;""","""const kpi = (t, val, ex, h, sp, more) => `<a class="card kpi" href="#${h}"><span class="soft">${t}</span><span class="figure" style="--n:${val.replace(/<[^>]+>/g, '').length}">${val}</span><span>${ex}</span>${sp ? spark(sp) : ''}<span class="more">${more}${icon('next')}</span></a>`, seeO = T('عرض الطلبات', 'View orders'), oh = 'orders-last' + d;""")
r("delta(sa, sb), 'orders', trend(x => sum(x, o => o.total)))","delta(sa, sb), oh, trend(x => sum(x, o => o.total)), seeO)")
r("delta(a.length, b.length), 'orders', trend(x => x.length))","delta(a.length, b.length), oh, trend(x => x.length), seeO)")
r("b.length ? sb / b.length : 0), 'orders')","b.length ? sb / b.length : 0), oh, trend(x => x.length ? sum(x, o => o.total) / x.length : 0), seeO)")
r("'Quantity is below the minimum')}</span>`, 'products-low')","'Quantity is below the minimum')}</span>`, 'products-low', null, T('عرض المنتجات', 'View products'))")
r("labels, series: [{ name: T('الفترة الحالية', 'This period')","labels, ends: d === 365 ? null : [longDate(day(d - 1)), longDate(day(0))], series: [{ name: T('الفترة الحالية', 'This period')")
# products
r("label: T('المنتجات', 'Products'), select: true, name: pname, size: 10,","label: T('المنتجات', 'Products'), select: true, name: pname, size: 20, save: 'products',")
r("const q = norm(f.q); return DB.products.filter(p => (!q || norm(p.ar + ' ' + p.en + ' ' + p.code).includes(q))","return DB.products.filter(p => (!f.q || matches(f.q, p.ar, p.en, p.code, ...both(() => catName(p.cat) + ' ' + STATUS()[p.status][0])))")
i=s.index("  const small = innerWidth < 700, tools = (big) =>");j=s.index("  v.innerHTML = head(T('المنتجات', 'Products'), `<span id=\"cnt\"")
s=s[:i]+r'''  const small = narrow(), F = { f, keys: ['cat', 'st', 'stock'], title: T('تصفية المنتجات', 'Filter products'), find: [T('بحث', 'Search'), T('الاسم أو الرمز', 'Name or code')], fields: () => `${field(T('الفئة', 'Category'), combo({ items: DB.cats.map(c => [c.id, T(c.ar, c.en), T(c.en, c.ar)]), multi: true, max: 1, clear: false, value: f.cat, ph: f.cat.length ? '' : T('كل الفئات', 'All categories') }), { name: 'cat' })}${field(T('الحالة', 'Status'), select(ST, f.st, { a: 'data-f="st"' }))}${field(T('المخزون', 'Stock'), select(SK, f.stock, { a: 'data-f="stock"' }))}`, tools: `${seg('pview', [['grid', `<span class="sr">${T('جدول', 'Table')}</span>`, 'list'], ['cards', `<span class="sr">${T('بطاقات', 'Cards')}</span>`, 'cards']], small ? 'cards' : f.view, T('طريقة العرض', 'View'))}${ibtn('columns', T('الأعمدة', 'Columns'), { a: 'data-act="pcols"', v: '' })}${ibtn('refresh', T('تحديث', 'Refresh'), { a: 'data-act="prefresh"', v: '' })}` };
'''+s[j:]
i=s.index("<section class=\"card\" aria-label=\"${T('قائمة المنتجات', 'Product list')}\">");j=s.index("  const clear = () => { Object.assign(f, { q: '', cat: [], st: '', stock: '' });")
s=s[:i]+"<section class=\"card gridcard\" aria-label=\"${T('قائمة المنتجات', 'Product list')}\"><div class=\"body stack\">${LZ.filters(F)}<div class=\"row\" id=\"chips\"></div></div><div id=\"pg\" class=\"gridhost\"></div></section>`; v.classList.add('fill');\n"+s[j:]
r("Object.assign(document.createElement('div'), { className: 'view' }); view().replaceWith(n); return n; };","Object.assign(document.createElement('div'), { className: 'view fill' }); view().replaceWith(n); return n; };")
i=s.index(",\n    pfilter: () => LZ.dialog(");j=s.index("\n  });\n  const bindF = r =>");s=s[:i]+s[j:]
i=s.index("  const bindF = r =>");j=s.index("  $$('[name=pview]', v)");s=s[:i]+"  LZ.bindFilters(v, F, () => G.filter());\n"+s[j:]
# product history uses the shared pair
r("""<p><span class="sr">${T('القيمة السابقة', 'Old value')}</span><del class="num">${c[0]}</del> <span class="sr">${T('القيمة الجديدة', 'New value')}</span><ins class="num">${c[1]}</ins></p>""","""<p class="wraps num">${diff(c[0], c[1])}</p>""")
r("items: DB.cats.map(c => [c.id, T(c.ar, c.en)]), value: p.cat, create","items: DB.cats.map(c => [c.id, T(c.ar, c.en), T(c.en, c.ar)]), value: p.cat, create")
r("""<button type="button" class="btn main" data-save>${isNew ? T('حفظ المنتج', 'Save product') : T('حفظ التغييرات', 'Save changes')}</button>""","""<button type="button" class="btn main" data-save aria-keyshortcuts="Control+S Meta+S">${isNew ? T('حفظ المنتج', 'Save product') : T('حفظ التغييرات', 'Save changes')}</button>""")
r("""href="#products">${T('إلغاء', 'Cancel')}</a><span class="push small" id="ds" role="status"></span>""","""href="#products">${T('إلغاء', 'Cancel')}</a><span class="muted small hide-s">${T('للحفظ', 'To save')} <kbd>${keyHint('S')}</kbd></span><span class="push small" id="ds" role="status"></span>""")
# orders
r("name: o => o.id, size: 20, open: k => go('order-' + k)","name: o => o.id, size: 20, save: 'orders', open: k => go('order-' + k)")
i=s.index("PAGES.orders = v => {");j=s.index("LZ.actions.oexport = ")
s=s[:i]+r'''PAGES.orders = (v, arg) => {
  const f = UI.o; if (/^last\d+$/.test(arg)) Object.assign(f, { q: '', st: '', from: iso(new Date(2026, 11, 22 - +arg.slice(4) + 1)), to: '2026-12-22' }); if (/^customer\d+$/.test(arg)) Object.assign(f, { q: DB.customers[+arg.slice(8)]?.name || '', st: '', from: '', to: '' });
  const SB = both(OST), rows = () => DB.orders.filter(o => (!f.q || matches(f.q, o.who, DB.aliasOf[o.who], o.id, SB[0][o.st][0], SB[1][o.st][0])) && (!f.st || o.st === f.st) && (!f.from || o.at.slice(0, 10) >= f.from) && (!f.to || o.at.slice(0, 10) <= f.to)), S = OST(), items = [['', T('الكل', 'All'), , DB.orders.length], ...Object.keys(S).map(k => [k || 'x', S[k][0], , DB.orders.filter(o => o.st === k).length])];
  const F = { f, keys: ['from', 'to'], title: T('تصفية الطلبات', 'Filter orders'), find: [T('بحث', 'Search'), T('العميل أو رقم الطلب أو الحالة', 'Customer, order number or status')], fields: () => `${field(T('من تاريخ', 'From'), datePick({ value: f.from, max: LZ.now.slice(0, 10) }), { name: 'from' })}${field(T('إلى تاريخ', 'To'), datePick({ value: f.to, max: LZ.now.slice(0, 10) }), { name: 'to' })}` };
  v.classList.add('fill'); v.innerHTML = head(T('الطلبات', 'Orders'), '<span id="cnt" role="status"></span>', btn(T('تصدير', 'Export'), { i: 'download', a: 'data-act="oexport"' })) + `<section class="card gridcard"><div class="body stack"><div class="tabs" role="tablist" aria-label="${T('حالة الطلب', 'Order status')}">${items.map(([k, t, , n]) => `<button type="button" role="tab" id="ot-t-${k}" aria-controls="og" aria-selected="${f.st === k}" tabindex="${f.st === k ? 0 : -1}">${t} <span class="badge">${nf(n)}</span></button>`).join('')}</div>${LZ.filters(F)}</div><div id="og" class="gridhost" role="tabpanel" aria-label="${T('الطلبات', 'Orders')}"></div></section>`;
  const G = LZ.grid($('#og'), { ...OGRID(), rows, onDraw: (s, a) => $('#cnt').textContent = nOrders(a.length) }); LZ.bindFilters(v, F, () => G.filter()); v.addEventListener('tabchange', e => { f.st = e.detail; G.filter(); }); '''+s[j:]
# users
i=s.index("  const R = ROLES(), TB = [['u', T('المستخدمون', 'Users'), '<div class=\"card\" id=\"ug\"></div>'");
r("PAGES.users = v => {","PAGES.users = (v, arg) => {")
r("  const R = ROLES(), TB = [['u', T('المستخدمون', 'Users'), '<div class=\"card\" id=\"ug\"></div>', DB.users.length]",r'''  const f = UI.u; if (+arg) { const u = DB.users.find(x => x.id === +arg); if (u) Object.assign(f, { q: u.name, role: '', on: '', tfa: '' }); }
  const F = { f, keys: ['role', 'on', 'tfa'], title: T('تصفية المستخدمين', 'Filter users'), find: [T('بحث', 'Search'), T('الاسم أو البريد أو الدور', 'Name, email or role')], fields: () => `${field(T('الدور', 'Role'), select([['', T('كل الأدوار', 'All roles')], ...Object.entries(R).map(([k, x]) => [k, x[0]])], f.role, { a: 'data-f="role"' }))}${field(T('الحالة', 'Status'), select([['', T('كل الحالات', 'Any status')], ['1', T('نشط', 'Active')], ['0', T('معطل', 'Disabled')]], f.on, { a: 'data-f="on"' }))}${field(T('التحقق بخطوتين', 'Two-factor'), select([['', T('الكل', 'All')], ['1', T('مفعّل', 'On')], ['0', T('غير مفعّل', 'Off')]], f.tfa, { a: 'data-f="tfa"' }))}` };
  const R = ROLES(), RB = both(ROLES), TB = [['u', T('المستخدمون', 'Users'), `<div class="card gridcard"><div class="body">${LZ.filters(F)}</div><div id="ug" class="gridhost"></div></div>`, DB.users.length]''')
r("+ tabs('us', TB, 'u') + panels('us', TB, 'u');","+ tabs('us', TB, 'u') + panels('us', TB, 'u').replace(/role=\"tabpanel\"/g, 'role=\"tabpanel\" class=\"gridpanel\"'); v.classList.add('fill');")
r("rows: () => DB.users, name: u => u.name, paging: false,","rows: () => DB.users.filter(u => (!f.q || matches(f.q, u.name, u.en, u.mail, RB[0][u.role][0], RB[1][u.role][0])) && (!f.role || u.role === f.role) && (!f.on || +u.on === +f.on) && (!f.tfa || +u.tfa === +f.tfa)), name: u => u.name, paging: false,")
r("act: 'utoggle', v: u.id, dis: u.id === ME.id }] });","act: 'utoggle', v: u.id, dis: u.id === ME.id }] }); LZ.bindFilters(v, F, () => G.filter());")
# audit
i=s.index("const change = r =>");j=s.index("/* translations */")
s=s[:i]+r'''PAGES.audit = v => {
  const f = UI.a, MM = () => ({ products: T('المنتجات', 'Products'), orders: T('الطلبات', 'Orders'), users: T('المستخدمون', 'Users'), settings: T('الإعدادات', 'Settings'), security: T('الأمان', 'Security') }), AA = () => ({ add: [T('إضافة', 'Added'), 'ok', 'plus'], edit: [T('تعديل', 'Changed'), 'info', 'edit'], del: [T('حذف', 'Deleted'), 'bad', 'trash'], fail: [T('مرفوض', 'Refused'), 'warn', 'alert'] }), M = MM(), A = AA(), [M1, M2] = both(MM), [A1, A2] = both(AA), who = r => DB.users[r.by - 1]?.name || '', words = v => Array.isArray(v) ? v.join(' ') : v || '';
  const rows = () => DB.log.filter(r => (!f.mod || r.mod === f.mod) && (!f.act || r.act === f.act) && (!f.by || r.by === +f.by) && (!f.fail || r.act === 'fail') && (!f.from || r.at.slice(0, 10) >= f.from) && (!f.to || r.at.slice(0, 10) <= f.to) && (!f.q || matches(f.q, who(r), DB.users[r.by - 1]?.en, r.ar, r.en, words(r.old), words(r.now), r.rec, M1[r.mod], M2[r.mod], A1[r.act][0], A2[r.act][0])));
  const F = { f, keys: ['by', 'act', 'mod', 'from', 'to', 'fail'], title: T('تصفية السجل', 'Filter the log'), find: [T('بحث', 'Search'), T('شخص أو حقل أو قيمة', 'Person, field, value')], fields: () => `${field(T('المستخدم', 'User'), select([['', T('كل المستخدمين', 'All users')], ...DB.users.map(u => [u.id, u.name])], f.by, { a: 'data-f="by"' }))}${field(T('الإجراء', 'Action'), select([['', T('كل الإجراءات', 'All actions')], ...Object.entries(A).map(([k, x]) => [k, x[0]])], f.act, { a: 'data-f="act"' }))}${field(T('نوع السجل', 'Record type'), select([['', T('كل الأنواع', 'All types')], ...Object.entries(M)], f.mod, { a: 'data-f="mod"' }))}${field(T('من تاريخ', 'From'), datePick({ value: f.from, max: LZ.now.slice(0, 10) }), { name: 'from' })}${field(T('إلى تاريخ', 'To'), datePick({ value: f.to, max: LZ.now.slice(0, 10) }), { name: 'to' })}<div class="field" style="flex:0 1 auto">${sw(T('المرفوض وأحداث الأمان فقط', 'Refusals and security only'), f.fail, { a: 'data-f="fail"' })}</div>` };
  const days = Array.from({ length: 14 }, (_, i) => iso(new Date(2026, 11, 22 - 13 + i))), on = (d, t) => DB.log.filter(r => r.at.startsWith(d) && (r.act === 'fail') === t).length, ok = days.map(d => on(d, false)), no = days.map(d => on(d, true)), dm = d => new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'short' }).format(D(d));
  v.classList.add('fill'); v.innerHTML = head(T('سجل التغييرات', 'Audit log'), T('سجل للقراءة فقط. لا تُعرض القيم السرية.', 'Read only. Secret values are never shown.'), btn(T('تحديث', 'Refresh'), { i: 'refresh', a: 'data-act="arefresh"' }) + btn(T('تصدير', 'Export'), { i: 'download', a: 'data-act="aexport"' })) + `<details class="card activity" ${LZ.prefs.auditActivity ? 'open' : ''}><summary>${icon('next')}<h2>${T('النشاط اليومي', 'Daily activity')}</h2><span class="soft">${T('آخر 14 يومًا', 'Last 14 days')}</span><span class="push row"><span>${T('تغييرات', 'Changes')} ${num(sum(ok, x => x))}</span><span class="warn row" style="gap:4px">${icon('alert')}${T('مرفوض', 'Refused')} ${num(sum(no, x => x))}</span></span></summary><div class="body">${chart({ type: 'bar', h: 150, title: T('النشاط اليومي', 'Daily activity'), sum: T(`${nf(sum(ok, x => x))} تغييرًا و${nf(sum(no, x => x))} مرفوضًا.`, `${sum(ok, x => x)} changes and ${sum(no, x => x)} refusals.`), labels: days.map(dm), ends: [longDate(days[0]), longDate(days.at(-1))], series: [{ name: T('تغييرات', 'Changes'), v: ok }, { name: T('مرفوض', 'Refused'), v: no }], fmt: num })}</div></details><section class="card gridcard"><div class="body">${LZ.filters(F)}</div><div id="ag" class="gridhost"></div></section>`;
  const G = LZ.grid($('#ag'), { label: T('سجل التغييرات', 'Audit log'), rows, name: r => r.id, size: 20, save: 'audit', group: r => longDate(r.at), cols: [{ f: 'at', t: T('الوقت', 'Time'), html: r => dateTime(r.at) }, { f: 'by', t: T('المستخدم', 'User'), sv: who, html: r => `<bdi>${esc(who(r))}</bdi>` }, { f: 'act', t: T('الإجراء', 'Action'), sv: r => A[r.act][0], html: r => stBadge(A, r.act) }, { f: 'mod', t: T('نوع السجل', 'Record type'), sv: r => M[r.mod], html: r => M[r.mod] }, { f: 'field', t: T('الحقل', 'Field'), sv: r => T(r.ar, r.en), html: r => T(r.ar, r.en) }, { f: 'now', t: T('التغيير', 'Change'), w: 360, sv: r => words(r.now), html: r => diff(r.old, r.now) }], expand: r => `<dl class="kv"><dt>${T('رقم السجل', 'Record')}</dt><dd>${typeof r.rec === 'number' ? num(r.rec) : M[r.rec] || esc(r.rec)}</dd><dt>${T('العنوان الشبكي', 'IP address')}</dt><dd><bdi class="ltr code">203.0.113.${r.id % 200}</bdi></dd><dt>${T('التغيير', 'Change')}</dt><dd class="wraps">${diff(r.old, r.now)}</dd></dl>` });
  LZ.bindFilters(v, F, () => G.filter()); $('details.activity', v).addEventListener('toggle', e => { LZ.prefs.auditActivity = e.target.open; LZ.save(); LZ.headShift(); });
  Object.assign(LZ.actions, { aexport: () => exportDlg(rows().length, 0), arefresh: () => { G.setState('refresh'); LZ.say(T('جارٍ التحديث', 'Refreshing')); setTimeout(() => { if ($('#ag')) { G.setState(''); LZ.say(T('تم التحديث', 'Updated')); } }, 700); } });
};

'''+s[j:]
r("norm(t.id + t.ar + t.en).includes(norm(f.q))","matches(f.q, t.id, t.ar, t.en)")
# settings: default value and reset
r("const setting = (t, d, c, who) => `<div class=\"setting\"><div><h3>${t}</h3><p class=\"soft\">${d}${who ? ` <span class=\"muted small\">${who}</span>` : ''}</p></div>","const SETTINGS = () => [['general', 'home', T('عام', 'General')], ['region', 'globe', T('اللغة والمنطقة', 'Language and region')], ['look', 'palette', T('المظهر', 'Appearance')], ['notify', 'bell', T('الإشعارات', 'Notifications')], ['security', 'shield', T('الأمان', 'Security')]];\n/* def: [label of the default value, is it the current value, what the reset button does] */\nconst setting = (t, d, c, who, def) => `<div class=\"setting\"><div><h3>${t}</h3><p class=\"soft\">${d}${who ? ` <span class=\"muted small\">${who}</span>` : ''}</p>${def ? `<div class=\"def\"><span>${T('الافتراضي:', 'Default:')} <bdi>${def[0]}</bdi></span>${def[1] ? '' : btn(T('استعادة', 'Reset'), { v: 'quiet', c: 'sm', a: `data-act=\"resetpref\" data-v=\"${def[2]}\" aria-label=\"${esc(T('استعادة الافتراضي: ', 'Reset to default: ') + t)}\"` })}</div>` : ''}</div>")
i=s.index("  const S = [['general', 'home', T('عام', 'General')]");j=s.index(", k = S.some(x => x[0] === arg)");s=s[:i]+"  const P0 = { digits: 'latn', hijri: false, week: '0', device: false, contrast: false, density: 'regular' }, df = (k, label) => [label, LZ.prefs[k] === P0[k], k + '=' + P0[k]], off = T('متوقف', 'Off'); const S = SETTINGS()"+s[j:]
r("LZ.prefs.digits, T('الأرقام', 'Digits'), now))}","LZ.prefs.digits, T('الأرقام', 'Digits'), now), '', df('digits', '123'))}")
r("a: 'data-pref name=\"hijri\"' }))}","a: 'data-pref name=\"hijri\"' }), '', df('hijri', off))}")
r("LZ.prefs.week, T('أول يوم في الأسبوع', 'First day of the week'), now))}","LZ.prefs.week, T('أول يوم في الأسبوع', 'First day of the week'), now), '', df('week', T('الأحد', 'Sunday')))}")
r("a: 'data-pref name=\"device\"' }))}","a: 'data-pref name=\"device\"' }), '', df('device', off))}")
r("a: 'data-pref name=\"contrast\"' }))}","a: 'data-pref name=\"contrast\"' }), '', df('contrast', off))}")
r("LZ.prefs.density, T('الكثافة', 'Density'), now))}`","LZ.prefs.density, T('الكثافة', 'Density'), now), '', df('density', T('عادية', 'Regular')))}`")
r("'Compare the themes side by side')}</span></a></div></div>`)}","'Compare the themes side by side')}</span></a></div></div>`, '', [T('لوزيما أزور الواضح، وهو افتراضي المنتج حتى توافق على الأبيض', 'Lozema Azure Accessible, the product default until you approve White'), true])}")
r("SET.force, { hide: 1, a: 'data-s=\"force\"' }), all)}","SET.force, { hide: 1, a: 'data-s=\"force\"' }), all, [off, true])}")
r("aria-label=\"${T('مدة الجلسة', 'Session length')}\"`), all)}","aria-label=\"${T('مدة الجلسة', 'Session length')}\"`), all, [plural(60, { other: '# دقيقة' }, ['# minute', '# minutes']), +SET.session === 60, ''].map((x, i) => i === 1 ? true : x))}")
r("${btn(T('حفظ', 'Save'), { v: 'main', a: 'data-save' })}${btn(T('تجاهل', 'Discard'), { a: 'data-dis' })}<span class=\"push small\" role=\"status\">${T('تغييرات غير محفوظة'","${btn(T('حفظ', 'Save'), { v: 'main', a: 'data-save aria-keyshortcuts=\"Control+S Meta+S\"' })}${btn(T('تجاهل', 'Discard'), { a: 'data-dis' })}<span class=\"muted small hide-s\">${T('للحفظ', 'To save')} <kbd>${keyHint('S')}</kbd></span><span class=\"push small\" role=\"status\">${T('تغييرات غير محفوظة'")
r("Object.assign(LZ.actions, { tfa: () => tfaWizard(),","Object.assign(LZ.actions, { resetpref: b => { const [k, x] = b.dataset.v.split('='); LZ.prefs[k] = x === 'false' ? false : x; LZ.save(); LZ.rerender(); LZ.say(T('استُعيدت القيمة الافتراضية', 'Default restored')); }, tfa: () => tfaWizard(),")
save('assets/app.js')

# ================= catalog.js
load('assets/catalog.js')
r("'الشاشة نفسها في السمات الثلاث', 'The same screen in the three themes'","'الشاشة نفسها في كل السمات', 'The same screen in every theme'")
r("'أي مكون في السمات الثلاث', 'Any component in the three themes'","'أي مكون في كل السمات', 'Any component in every theme'")
s=s.replace("السمات الثلاث جنبًا إلى جنب، مع أي مكون تختاره.', 'The three themes side by side","كل السمات جنبًا إلى جنب، مع أي مكون تختاره.', 'All themes side by side")
r("SPECS.filter(c => kindOf(c.id) === 'live'), hex","SPECS.filter(c => kindOf(c.id) === 'live'), hex")
i=s.index("/* ---------- start ---------- */");s=s[:i]+open(str(_R/'generators/white-page.js'),encoding='utf-8').read()+"\n"+s[i:]
r("<h1>${x('عنوان الصفحة', 'Page title')}</h1>","<p style=\"font-size:var(--lozema-page-title-size);line-height:var(--lozema-page-title-line);font-weight:600\">${x('عنوان الصفحة', 'Page title')}</p>")
save('assets/catalog.js')
