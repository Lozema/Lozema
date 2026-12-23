/* Lozema review preview: language, formats, icons and controls. Original code, no libraries. */
'use strict';
const LZ = {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let uidN = 0; const uid = (p = 'x') => p + '-' + (++uidN);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- preferences ---------- */
LZ.prefs = Object.assign({ lang: 'ar', theme: 'azure-accessible', contrast: false, device: false, density: 'regular', digits: 'latn', hijri: false, collapsed: false, week: '0' }, LZ_BOOT);
LZ.save = () => { try { localStorage.setItem('lozema-preview', JSON.stringify(LZ.prefs)); } catch { /* storage may be off */ } };
LZ.lang = LZ.prefs.lang;
const T = (ar, en) => LZ.lang === 'ar' ? ar : en;
LZ.withLang = (l, f) => { const o = LZ.lang; LZ.lang = l; try { return f(); } finally { LZ.lang = o; } };
/* A playground stage can use another language than the page, so follow the language of the place being used. */
['pointerdown', 'pointermove', 'click', 'keydown', 'input', 'change', 'focusin', 'focusout'].forEach(n => document.addEventListener(n, e => { LZ.lang = e.target.closest?.('.scope')?.lang || LZ.prefs.lang; }, true));
const systemDark = matchMedia('(prefers-color-scheme: dark)');
/* Choosing a theme by name ends the two automatic choices, so the click always shows a result. */
LZ.setTheme = k => { Object.assign(LZ.prefs, { theme: k, contrast: false, device: false }); LZ.save(); };
LZ.applyPrefs = () => {
  const h = document.documentElement, p = LZ.prefs; LZ.lang = p.lang;
  h.lang = p.lang; h.dir = p.lang === 'ar' ? 'rtl' : 'ltr';
  h.dataset.lzTheme = p.contrast ? 'contrast' : p.device && systemDark.matches ? 'azure-dark' : p.theme; h.dataset.density = p.density;
};
systemDark.addEventListener('change', () => LZ.applyPrefs());

/* ---------- formats ---------- */
const loc = ca => (LZ.lang === 'ar' ? 'ar' : 'en-GB') + `-u-ca-${ca || 'gregory'}-nu-${LZ.lang === 'ar' ? LZ.prefs.digits : 'latn'}`;
const nf = (n, o) => new Intl.NumberFormat(loc(), o).format(n);
const num = (n, o) => `<bdi class="num">${nf(n, o)}</bdi>`;
const moneyText = n => nf(n, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + T('ر.س', 'SAR');
const money = n => `<bdi class="num">${moneyText(n)}</bdi>`;
const pct = n => nf(n, { style: 'percent', maximumFractionDigits: 1 });
const D = iso => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number), t = iso.slice(11, 16).split(':'); return new Date(y, m - 1, d, +t[0] || 0, +t[1] || 0); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dateText = s => new Intl.DateTimeFormat(loc(), { day: '2-digit', month: '2-digit', year: 'numeric' }).format(D(s)).replace(/[\u200e\u200f]/g, '');
const longDate = s => new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'long', year: 'numeric' }).format(D(s));
const hijriText = s => new Intl.DateTimeFormat(loc('islamic-umalqura'), { day: 'numeric', month: 'long', year: 'numeric' }).format(D(s)).replace(/\s*(AH|هـ)\s*$/, '') + T(' هـ', ' AH');
const timeText = s => new Intl.DateTimeFormat(loc(), { hour: '2-digit', minute: '2-digit', hour12: false }).format(D(s));
const date = s => `<bdi class="ltr num">${dateText(s)}</bdi>` + (LZ.prefs.hijri ? ` <bdi class="muted small">${hijriText(s)}</bdi>` : '');
const dateTime = s => `<bdi class="ltr num">${dateText(s)} ${timeText(s)}</bdi>`;
LZ.now = '2026-12-22T12:00';
const ago = s => {
  const m = Math.round((D(s) - D(LZ.now)) / 6e4), f = new Intl.RelativeTimeFormat(loc(), { numeric: 'auto' }), a = Math.abs(m);
  return `<time datetime="${s}" data-tip="${dateText(s)} ${timeText(s)}" tabindex="0">${a < 60 ? f.format(m, 'minute') : a < 1440 ? f.format(Math.round(m / 60), 'hour') : a < 10080 ? f.format(Math.round(m / 1440), 'day') : longDate(s)}</time>`;
};
/* Arabic has six plural forms. */
const plural = (n, ar, en) => LZ.lang === 'ar' ? (ar[new Intl.PluralRules('ar').select(n)] ?? ar.other).replace('#', nf(n)) : (n === 1 ? en[0] : en[1]).replace('#', nf(n));
const nProducts = n => plural(n, { zero: 'لا منتجات', one: 'منتج واحد', two: 'منتجان', few: '# منتجات', many: '# منتجًا', other: '# منتج' }, ['# product', '# products']);
const nOrders = n => plural(n, { zero: 'لا طلبات', one: 'طلب واحد', two: 'طلبان', few: '# طلبات', many: '# طلبًا', other: '# طلب' }, ['# order', '# orders']);
const nRecords = n => plural(n, { zero: 'لا سجلات', one: 'سجل واحد', two: 'سجلان', few: '# سجلات', many: '# سجلًا', other: '# سجل' }, ['# record', '# records']);
/* Same steps as the Arabic standard, section 5. */
const FROM = 'أإآٱىةؤئ٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹٫', TO = 'اااايهوي01234567890123456789.';
const norm = s => String(s ?? '').normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '').replace(/./gu, c => { const i = FROM.indexOf(c); return i < 0 ? c : TO[i]; }).toLowerCase().trim();
const toNumber = s => { const v = norm(s).replace(/[٬,\s]/g, ''); return /^-?\d+(\.\d+)?$/.test(v) ? +v : NaN; };

/* ---------- icons: original line drawings on a 24 grid ---------- */
const P = {
  menu: 'M4 6h16M4 12h16M4 18h16', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4', bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19', moon: 'M19 14A8 8 0 0 1 10 5a8 8 0 1 0 9 9', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-5 4-6 8-6s7 1 8 6', users: 'M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M2.5 20c.5-4 3-5 6.500-5s6 1 6.500 5M16 5.500a3.500 3.500 0 0 1 0 6.500M18 15.500c2 .5 3 2 3.500 4.500',
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', cart: 'M3 4h3l2.500 11h9L20 8H7M9 18.500v1.500M17 18.500v1.500', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200', book: 'M5 4h13v16H6.500A1.500 1.500 0 0 1 5 18.500zM5 17h13M9 8h5', palette: 'M12 3a9 9 0 1 0 0 18c2 0 1-2 1-3s1-2 3-2h2c2 0 3-2 3-4 0-5-4-9-9-9M8 9v.1M12 7v.1M16 9v.1', history: 'M4 12a8 8 0 1 0 3-6L4 8M4 4v4h4M12 8v4l3 2', shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z', text: 'M4 6h16M12 6v13M9 19h6',
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6 6 18', check: 'M5 12.500 10 17 19 7', next: 'M9 5l7 7-7 7', back: 'M15 5l-7 7 7 7', last: 'M6 5l7 7-7 7M18 5v14', first: 'M18 5l-7 7 7 7M6 5v14', down: 'M5 9l7 7 7-7', up: 'M5 15l7-7 7 7', arrow: 'M4 12h15M13 6l6 6-6 6', more: 'M5 12v.1M12 12v.1M19 12v.1', edit: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', copy: 'M9 9h11v11H9zM15 9V4H4v11h5', download: 'M12 4v11M7 11l5 5 5-5M4 20h16', upload: 'M12 16V5M7 9l5-5 5 5M4 20h16', refresh: 'M20 12a8 8 0 1 1-2.500-5.800L20 8M20 4v4h-4', filter: 'M4 5h16l-6 8v6l-4-2v-4z', columns: 'M4 5h16v14H4zM9.500 5v14M15 5v14', list: 'M8 6h12M8 12h12M8 18h12M4 6v.1M4 12v.1M4 18v.1', cards: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', eye: 'M2.500 12c5-8 14-8 19 0-5 8-14 8-19 0M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v5M12 8v.1', alert: 'M12 4 2.500 20h19zM12 10v4M12 17v.1', stop: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 7v6M12 16v.1', done: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 12.500l3 3 5-6', image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9v.1', file: 'M6 3h8l4 4v14H6zM14 3v4h4', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', out: 'M10 4H4v16h6M9 12h11M16 8l4 4-4 4', pin: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7', panel: 'M4 5h16v14H4zM15 5v14', chart: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6', phone: 'M8 3h8v18H8zM11 18h2', mail: 'M3 6h18v12H3zM3 7l9 7 9-7', star: 'M12 4l2.400 5 5.600.7-4 3.900 1 5.400-5-2.700L7 19l1-5.400-4-3.900 5.600-.7z', key: 'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8M11 12l8-8M16 7l3 3', send: 'M4 4l17 8-17 8 3-8zM7 12h14'
};
const FLIP = new Set(['next', 'back', 'last', 'first', 'arrow', 'out', 'send', 'list', 'panel', 'refresh_', 'undo']);
const icon = (n, c = '') => `<svg class="icon ${n === 'more' ? 'dots ' : ''}${FLIP.has(n) ? 'flip' : ''} ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.info}"/></svg>`;
LZ.icons = Object.keys(P); LZ.flips = FLIP;

/* ---------- markup helpers ---------- */
const btn = (label, o = {}) => `<button type="button" class="btn ${o.v || ''} ${o.c || ''}" ${o.id ? `id="${o.id}"` : ''} ${o.dis ? 'disabled' : ''} ${o.busy ? 'aria-busy="true" aria-disabled="true"' : ''} ${o.a || ''}>${o.busy ? '<span class="spin"></span>' : o.i ? icon(o.i) : ''}<span>${label}</span></button>`;
const ibtn = (i, label, o = {}) => `<button type="button" class="btn icon-only ${o.v ?? 'quiet'} ${o.c || ''}" aria-label="${esc(label)}" data-tip="${esc(label)}" ${o.id ? `id="${o.id}"` : ''} ${o.dis ? 'disabled' : ''} ${o.a || ''}>${icon(i)}</button>`;
const badge = (t, tone, i) => `<span class="badge ${tone ? 't-' + tone : ''}">${i ? icon(i) : ''}${t}</span>`;
const TI = { ok: 'done', bad: 'stop', warn: 'alert', info: 'info' };
const callout = (tone, title, text, act = '', role = '') => `<div class="callout t-${tone}" ${role ? `role="${role}"` : ''}>${icon(TI[tone])}<div><p class="strong">${title}</p>${text ? `<p>${text}</p>` : ''}</div><div class="row">${act}</div></div>`;
const initials = n => { const w = n.replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean); return w.slice(0, 2).map(x => x.replace(/^ال(?=..)/, '')[0]).join(' '); };
const avatar = (n, c = '') => `<span class="avatar ${c}" aria-hidden="true" data-i="${esc(initials(n))}"></span>`;
const person = (n, d) => `<span class="row nowrap">${avatar(n)}<span><bdi>${esc(n)}</bdi>${d ? `<br><span class="muted small">${d}</span>` : ''}</span></span>`;
/* field(label, control(id, aria), options) keeps label, hint and error linked */
const field = (label, make, o = {}) => {
  const id = o.id || uid('f'), d = [o.hint && id + '-h', o.err && id + '-e'].filter(Boolean).join(' ');
  return `<div class="field ${o.c || ''}" data-field="${o.name || ''}">${o.group ? `<span class="label" id="${id}-l">` : `<label for="${id}" id="${id}-l">`}${label}${o.req ? ` <span class="muted">(${T('مطلوب', 'required')})</span>` : ''}${o.group ? '</span>' : '</label>'}
  ${make(id, `${d ? `aria-describedby="${d}"` : ''} ${o.err ? 'aria-invalid="true"' : ''} ${o.req ? 'aria-required="true"' : ''}`)}
  ${o.hint ? `<span class="hint" id="${id}-h">${o.hint}</span>` : ''}<span class="err" id="${id}-e" ${o.err ? '' : 'hidden'}>${icon('stop')}<span>${o.err || ''}</span></span></div>`;
};
const input = (o = {}) => (id, aria) => `<input class="input" id="${id}" ${aria} type="${o.type || 'text'}" ${o.dir === null ? '' : `dir="${o.dir || 'auto'}"`} value="${esc(o.value)}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.dis ? 'disabled' : ''} ${o.ro ? 'readonly' : ''} ${o.a || ''}>`;
const select = (items, v, o = {}) => (id, aria) => `<select class="input" id="${id}" ${aria} ${o.dis ? 'disabled' : ''} ${o.a || ''}>${items.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const check = (label, o = {}) => `<label class="check"><input type="${o.type || 'checkbox'}" ${o.name ? `name="${o.name}"` : ''} ${o.value != null ? `value="${esc(o.value)}"` : ''} ${o.on ? 'checked' : ''} ${o.dis ? 'disabled' : ''} ${o.mixed ? 'data-mixed' : ''} ${o.a || ''}><span>${label}</span></label>`;
const sw = (label, on, o = {}) => `<label class="check"><input type="checkbox" role="switch" class="switch" ${on ? 'checked' : ''} ${o.dis ? 'disabled' : ''} ${o.a || ''}><span class="${o.hide ? 'sr' : ''}">${label}</span></label>`;
const seg = (name, items, v, label, a = '') => `<div class="seg" role="radiogroup" aria-label="${esc(label)}">${items.map(([k, t, i]) => `<label><input type="radio" name="${name}" value="${esc(k)}" ${k === v ? 'checked' : ''} ${a}>${i ? icon(i) : ''}<span>${t}</span></label>`).join('')}</div>`;
const tabs = (id, items, sel, o = {}) => `<div class="${o.v ? 'vtabs' : 'tabs'}" role="tablist" ${o.v ? 'aria-orientation="vertical"' : ''} aria-label="${esc(o.label || T('أقسام', 'Sections'))}">${items.map(([k, t, , n]) => `<button type="button" role="tab" id="${id}-t-${k}" aria-controls="${id}-p-${k}" aria-selected="${k === sel}" tabindex="${k === sel ? 0 : -1}">${t}${n != null ? ` <span class="badge">${nf(n)}</span>` : ''}</button>`).join('')}</div>`;
const panels = (id, items, sel) => items.map(([k, , h]) => `<div role="tabpanel" id="${id}-p-${k}" aria-labelledby="${id}-t-${k}" tabindex="0" ${k === sel ? '' : 'hidden'}>${h}</div>`).join('');
const menuBtn = (label, items, o = {}) => { const id = uid('m'); return `<button type="button" class="btn ${o.v || ''} ${o.icon ? 'icon-only' : ''} ${o.c || ''}" aria-haspopup="menu" aria-expanded="false" data-pop="${id}" ${o.icon ? `aria-label="${esc(label)}" data-tip="${esc(label)}"` : ''} ${o.a || ''}>${o.i ? icon(o.i) : ''}${o.icon ? '' : `<span>${label}</span>${icon('down')}`}</button><div class="pop" id="${id}" popover="manual" role="menu" aria-label="${esc(label)}">${items.map(menuItem).join('')}</div>`; };
const menuItem = x => x === '-' ? '<div class="menu-line" role="separator"></div>' : x.title ? `<div class="menu-title" role="presentation">${x.title}</div>` : x.sub ? (() => { const id = uid('s'); return `<button type="button" class="item" role="menuitem" aria-haspopup="menu" aria-expanded="false" data-pop="${id}" data-sub tabindex="-1">${icon(x.i || 'more')}<span>${x.t}</span><span class="push">${icon('next')}</span></button><div class="pop" id="${id}" popover="manual" role="menu">${x.sub.map(menuItem).join('')}</div>`; })() : `<${x.href ? `a href="${x.href}"` : 'button type="button"'} class="item ${x.bad ? 'bad' : ''}" role="${x.on != null ? 'menuitemradio' : 'menuitem'}" ${x.on != null ? `aria-checked="${x.on}"` : ''} tabindex="-1" ${x.act ? `data-act="${x.act}"` : ''} ${x.v != null ? `data-v="${esc(x.v)}"` : ''} ${x.dis ? 'aria-disabled="true"' : ''}>${icon(x.i || (x.on ? 'check' : 'x'), x.i || x.on ? '' : 'sr')}<span ${x.lang ? `lang="${x.lang}"` : ''}>${x.t}</span>${x.k ? `<kbd>${x.k}</kbd>` : ''}</${x.href ? 'a' : 'button'}>`;
const empty = (i, title, text, act = '') => `<div class="empty">${icon(i)}<h3>${title}</h3><p>${text}</p><div class="row">${act}</div></div>`;
const bar = (v, max, tone = '', label = '') => `<div class="bar ${tone}" role="progressbar" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${v}" aria-label="${esc(label)}"><i style="inline-size:${Math.max(0, Math.min(100, v / max * 100))}%"></i></div>`;

/* ---------- popups ---------- */
const isRtl = el => getComputedStyle(el).direction === 'rtl';
LZ.place = (pop, a, side) => {
  const r = a.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, rtl = isRtl(a), W = document.documentElement.clientWidth, H = innerHeight; let x, y;
  if (side === 'sub') { x = rtl ? r.left - w : r.right; if (x < 8) x = r.right; if (x + w > W - 8) x = r.left - w; y = r.top - 4; }
  else { x = rtl ? r.right - w : r.left; if (x + w > W - 8) x = r.right - w; if (x < 8) x = Math.min(r.left, W - w - 8); y = r.bottom + 4; if (y + h > H - 8 && r.top - h - 4 > 8) y = r.top - h - 4; }
  pop.style.left = Math.max(8, Math.min(x, W - w - 8)) + 'px'; pop.style.top = Math.max(8, Math.min(y, H - h - 8)) + 'px';
};
const popOf = b => document.getElementById(b.dataset.pop);
const openPop = (b, focus) => {
  const p = popOf(b); if (!p || p.matches(':popover-open')) return;
  $$('.pop:popover-open').forEach(q => { if (!q.contains(p)) closePop(q); });
  p.showPopover(); LZ.place(p, b, b.dataset.sub != null ? 'sub' : ''); b.setAttribute('aria-expanded', 'true'); hideTip();
  if (focus !== false) (p.getAttribute('role') === 'menu' ? $('[role^=menuitem]', p) : $('[autofocus],a,button,input,[tabindex]', p))?.focus();
  p.dispatchEvent(new CustomEvent('popopen'));
};
const closePop = (p, back) => { if (!p?.matches(':popover-open')) return; $$('.pop:popover-open', p).forEach(q => closePop(q)); p.hidePopover(); const b = $(`[data-pop="${p.id}"]`); b?.setAttribute('aria-expanded', 'false'); if (back) b?.focus(); };
LZ.closePops = () => $$('.pop:popover-open').forEach(p => closePop(p));
document.addEventListener('pointerdown', e => $$('.pop:popover-open').forEach(p => { if (!p.contains(e.target) && !e.target.closest?.(`[data-pop="${p.id}"]`) && !p.combo?.contains(e.target)) p.combo ? p.hidePopover() : closePop(p); }));
addEventListener('scroll', e => { if (!e.target.closest?.('.pop')) $$('.pop:popover-open').forEach(p => { const b = p.combo || $(`[data-pop="${p.id}"]`), r = b?.getBoundingClientRect(); if (!r) return; r.bottom < 0 || r.top > innerHeight ? (p.combo ? p.hidePopover() : closePop(p)) : LZ.place(p, b, b.dataset.sub != null ? 'sub' : ''); }); }, true);
addEventListener('resize', () => LZ.closePops());

let tipEl; const hideTip = () => { if (tipEl) { tipEl.for?.removeAttribute('aria-describedby'); tipEl.remove(); tipEl = null; } };
const showTip = t => { if (tipEl?.for === t) return; hideTip(); tipEl = document.createElement('div'); tipEl.className = 'pop tip'; tipEl.popover = 'manual'; tipEl.setAttribute('role', 'tooltip'); tipEl.id = 'lz-tip'; tipEl.textContent = t.dataset.tip; (t.closest('dialog,.scope') || document.body).append(tipEl); tipEl.for = t; tipEl.showPopover(); LZ.place(tipEl, t); if (t.getAttribute('aria-label') !== t.dataset.tip) t.setAttribute('aria-describedby', 'lz-tip'); };
document.addEventListener('pointerover', e => { const t = e.target.closest?.('[data-tip]'); t && e.pointerType !== 'touch' ? showTip(t) : hideTip(); });
document.addEventListener('focusin', e => { const t = e.target.closest?.('[data-tip]'); t && t.matches(':focus-visible') ? showTip(t) : hideTip(); });
document.addEventListener('focusout', hideTip);

/* ---------- dialog and toast ---------- */
LZ.dialog = ({ title, body, foot, w, side, ask, dirty, scope, onOpen }) => new Promise(done => {
  const d = document.createElement('dialog'), id = uid('d'), back = document.activeElement; d.setAttribute('aria-labelledby', id); if (w) d.style.setProperty('--w', w + 'px');
  if (side) d.classList.add('side'); if (ask) { d.classList.add('ask'); d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-describedby', id + '-b'); }
  d.innerHTML = `<div class="dlg"><header class="dlg-head"><h2 id="${id}">${title}</h2>${ask ? '' : `<span class="push">${ibtn('x', T('إغلاق', 'Close'), { a: 'data-close=""' })}</span>`}</header><div class="dlg-body" id="${id}-b">${body}</div>${foot ? `<footer class="dlg-foot">${foot}</footer>` : ''}</div>`;
  (scope || document.body).append(d); let res = '';
  const shut = async v => { if (!v && dirty?.(d) && await LZ.ask({ title: T('تغييرات غير محفوظة', 'Unsaved changes'), text: T('هل تريد تجاهل ما أدخلته؟', 'Discard what you entered?'), yes: T('تجاهل التغييرات', 'Discard changes'), no: T('متابعة التحرير', 'Keep editing') }) !== true) return; res = v; d.close(); };
  d.shut = shut; d.addEventListener('cancel', e => { if (e.target === d) { e.preventDefault(); shut(''); } });
  d.addEventListener('click', e => { const b = e.target.closest('[data-close]'); if (b && b.closest('dialog') === d) shut(b.dataset.close); });
  d.addEventListener('close', e => { if (e.target !== d) return; d.remove(); if (back?.isConnected) back.focus(); done(res); });
  d.showModal(); LZ.enhance(d); onOpen?.(d);
});
LZ.ask = async ({ title, text, yes, no, danger, scope }) => (await LZ.dialog({ title, ask: true, w: 440, scope, body: `<p>${text}</p>`, foot: `${btn(yes, { v: danger ? 'danger' : 'main', a: 'data-close="yes"' })}${btn(no || T('إلغاء', 'Cancel'), { a: 'data-close="" autofocus' })}` })) === 'yes';
LZ.toast = (text, tone = 'ok', act) => {
  let h = $('.toasts'); if (!h) { h = document.createElement('div'); h.className = 'toasts'; h.popover = 'manual'; h.innerHTML = '<div role="status" class="stack"></div><div role="alert" class="stack"></div>'; document.body.append(h); }
  h.hidePopover(); h.showPopover(); const t = document.createElement('div'); t.className = 'toast t-' + tone; t.lang = LZ.lang; t.dir = LZ.lang === 'ar' ? 'rtl' : 'ltr'; t.innerHTML = `<span class="${tone}">${icon(TI[tone])}</span><span class="grow">${text}</span>${act ? `<button type="button" class="btn sm" data-u>${act[0]}</button>` : ''}${ibtn('x', T('إغلاق', 'Close'), { a: 'data-x' })}`;
  h.children[tone === 'bad' ? 1 : 0].append(t); let left = tone === 'bad' ? Infinity : 6000, hold = false; const shut = () => { clearInterval(iv); t.remove(); if (!$('.toast', h)) h.hidePopover(); };
  const iv = setInterval(() => { if (!hold && (left -= 250) <= 0) shut(); }, 250);
  t.onpointerenter = t.onfocusin = () => hold = true; t.onpointerleave = t.onfocusout = () => hold = false; t.onclick = e => { if (e.target.closest('[data-u]')) act[1](); if (e.target.closest('button')) shut(); };
};
LZ.say = s => { let l = $('#lz-live'); if (!l) { l = document.createElement('div'); l.id = 'lz-live'; l.className = 'sr'; l.setAttribute('role', 'status'); document.body.append(l); } l.textContent = ''; setTimeout(() => l.textContent = s, 60); };

/* ---------- shared behaviour ---------- */
LZ.actions = {};
document.addEventListener('click', async e => {
  const b = e.target.closest?.('button,a,[data-act]'); if (!b) return;
  if (b.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
  if (b.dataset.pop) { const p = popOf(b); p?.matches(':popover-open') ? closePop(p, true) : openPop(b, e.detail === 0 || p?.getAttribute('role') === 'menu'); return; }
  if (b.getAttribute('role') === 'tab') selectTab(b, false);
  if (b.dataset.toggle != null) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  if (b.dataset.copy != null) { let ok = true; try { await navigator.clipboard.writeText(b.dataset.copy); } catch { ok = false; } LZ.toast(ok ? T('تم النسخ', 'Copied') : T('منع المتصفح النسخ. انسخ النص يدويًا.', 'The browser blocked copying. Copy the text by hand.'), ok ? 'ok' : 'bad'); }
  if (b.dataset.reveal != null) { const i = b.parentElement.querySelector('input'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); }
  if (b.dataset.step) { const i = b.parentElement.querySelector('input'); i.value = nf((toNumber(i.value) || 0) + +b.dataset.step, { useGrouping: false }); i.dispatchEvent(new Event('change', { bubbles: true })); }
  if (b.dataset.untag != null) { const t = b.closest('.tag'), n = t.nextElementSibling?.querySelector('button') || t.previousElementSibling?.querySelector('button'); t.remove(); n?.focus(); }
  const m = b.closest('[role=menu]'), act = b.dataset.act; if (m && b.matches('.item')) { const top = m.parentElement.closest('[role=menu]') || m, o = $(`[data-pop="${top.id}"]`); if (b.getAttribute('role') === 'menuitemradio') { $$('[role=menuitemradio]', m).forEach(x => x.setAttribute('aria-checked', x === b)); } LZ.menuOwner = o; closePop(top, true); }
  if (act && LZ.actions[act]) LZ.actions[act](b, e);
});
const selectTab = (t, focus = true) => { const l = t.closest('[role=tablist]'); $$('[role=tab]', l).forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; }); if (focus) t.focus(); t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); t.dispatchEvent(new CustomEvent('tabchange', { bubbles: true, detail: t.id.split('-t-')[1] })); };
document.addEventListener('keydown', e => {
  const t = e.target, k = e.key; if (!t.closest) return;
  if (k === 'Escape') hideTip();
  const tl = t.closest('[role=tablist]');
  if (tl && t.getAttribute('role') === 'tab') { const all = $$('[role=tab]', tl), i = all.indexOf(t), v = tl.getAttribute('aria-orientation') === 'vertical', f = v ? 'ArrowDown' : isRtl(t) ? 'ArrowLeft' : 'ArrowRight', b = v ? 'ArrowUp' : isRtl(t) ? 'ArrowRight' : 'ArrowLeft'; const n = k === f ? i + 1 : k === b ? i - 1 : k === 'Home' ? 0 : k === 'End' ? all.length - 1 : null; if (n != null) { e.preventDefault(); selectTab(all[(n + all.length) % all.length]); } return; }
  const tb = t.closest('[role=toolbar]');
  if (tb && !t.matches('input:not([type=radio]),select') && /^Arrow(Left|Right)$/.test(k)) { const all = $$('button,input,select', tb).filter(x => x.offsetParent && !x.disabled), i = all.indexOf(t), d = (k === 'ArrowLeft') === isRtl(t) ? 1 : -1; e.preventDefault(); all[(i + d + all.length) % all.length].focus(); return; }
  if (t.dataset?.pop && t.getAttribute('aria-haspopup') === 'menu' && !t.dataset.sub && k === 'ArrowDown' && t.dataset.sub == null) { e.preventDefault(); openPop(t); return; }
  const m = t.closest('[role=menu]');
  if (m) {
    const all = [...m.children].filter(x => /^menuitem/.test(x.getAttribute('role'))), i = all.indexOf(t), inKey = isRtl(m) ? 'ArrowLeft' : 'ArrowRight', outKey = isRtl(m) ? 'ArrowRight' : 'ArrowLeft'; let n = null;
    if (k === 'ArrowDown') n = i + 1; else if (k === 'ArrowUp') n = i - 1; else if (k === 'Home') n = 0; else if (k === 'End') n = all.length - 1;
    else if (k === inKey && t.dataset.sub != null) { e.preventDefault(); openPop(t); } else if (k === outKey && m.parentElement.closest('[role=menu]')) { e.preventDefault(); closePop(m, true); }
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); closePop(m, true); } else if (k === 'Tab') closePop(m.parentElement.closest('[role=menu]') || m);
    else if (k.length === 1 && k !== ' ') { const h = [...all.slice(i + 1), ...all].find(x => norm(x.textContent).startsWith(norm(k))); h?.focus(); }
    if (n != null) { e.preventDefault(); all[(n + all.length) % all.length]?.focus(); } return;
  }
  if (k === 'Escape') { const p = t.closest('.pop:popover-open'); if (p) { e.preventDefault(); e.stopPropagation(); closePop(p, true); } }
}, true);
/* one-time code boxes */
document.addEventListener('input', e => {
  const o = e.target.closest('.otp'); if (o) { const all = $$('input', o), i = all.indexOf(e.target), v = norm(e.target.value).replace(/\D/g, ''); e.target.value = v.slice(-1); if (v && all[i + 1]) all[i + 1].focus(); if (all.every(x => x.value)) o.dispatchEvent(new CustomEvent('complete', { bubbles: true, detail: all.map(x => x.value).join('') })); }
  if (e.target.dataset?.strength) LZ.strength(e.target);
  if (e.target.dataset?.grow != null) { e.target.style.blockSize = 'auto'; e.target.style.blockSize = Math.min(e.target.scrollHeight + 2, 220) + 'px'; }
});
document.addEventListener('paste', e => { const o = e.target.closest?.('.otp'); if (!o) return; e.preventDefault(); const v = norm(e.clipboardData.getData('text')).replace(/\D/g, ''), all = $$('input', o); all.forEach((x, i) => x.value = v[i] || ''); (all[Math.min(v.length, all.length) - 1] || all[0]).focus(); if (v.length >= all.length) o.dispatchEvent(new CustomEvent('complete', { bubbles: true, detail: v })); });
document.addEventListener('keydown', e => { const o = e.target.closest?.('.otp'); if (o && e.key === 'Backspace' && !e.target.value) e.target.previousElementSibling?.focus(); });
LZ.rules = () => [[v => v.length >= 10, T('10 أحرف على الأقل', 'At least 10 characters')], [v => /\p{L}/u.test(v), T('حرف واحد على الأقل', 'At least one letter')], [v => /[\d٠-٩]/.test(v), T('رقم واحد على الأقل', 'At least one digit')], [v => /[^\p{L}\d٠-٩\s]/u.test(v), T('رمز واحد على الأقل', 'At least one symbol')]];
LZ.strength = i => { const h = document.getElementById(i.dataset.strength), r = LZ.rules().map(([f, t]) => [f(i.value), t]), n = r.filter(x => x[0]).length; h.innerHTML = bar(n, 4, n < 2 ? 'bad' : n < 4 ? 'warn' : 'ok', T('قوة كلمة المرور', 'Password strength')) + `<p class="small">${i.value ? [T('ضعيفة جدًا', 'Very weak'), T('ضعيفة', 'Weak'), T('مقبولة', 'Fair'), T('جيدة', 'Good'), T('قوية', 'Strong')][n] : T('لم تُدخل بعد', 'Not entered yet')}</p><ul class="small">${r.map(([ok, t]) => `<li class="row"><span class="${ok ? 'ok' : 'muted'}">${icon(ok ? 'check' : 'more')}</span>${t}<span class="sr">${ok ? T('تحقق', 'met') : T('لم يتحقق', 'not met')}</span></li>`).join('')}</ul>`; };

/* ---------- combobox ---------- */
const combo = (o = {}) => (id, aria) => { LZ.combos[id] = o; const v = o.multi ? (o.value || []) : o.value, it = o.multi ? null : o.items.find(x => x[0] === v); return `<div class="combo" data-combo="${id}"><div class="addon">${o.multi ? '<span class="tags"></span>' : ''}<input class="input" id="${id}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-lb" autocomplete="off" dir="auto" ${aria} value="${esc(it?.[1] || '')}" placeholder="${esc(o.ph || T('اكتب للبحث', 'Type to search'))}" ${o.dis ? 'disabled' : ''}>${o.clear !== false ? `<button type="button" class="btn" data-cx aria-label="${T('مسح', 'Clear')}" ${o.dis ? 'disabled' : ''}>${icon('x')}</button>` : ''}<button type="button" class="btn" data-co tabindex="-1" aria-label="${T('فتح القائمة', 'Open list')}" ${o.dis ? 'disabled' : ''}>${icon('down')}</button>${o.create ? `<button type="button" class="btn" data-cn aria-label="${esc(o.create)}" data-tip="${esc(o.create)}">${icon('plus')}</button>` : ''}</div><ul class="pop" id="${id}-lb" role="listbox" popover="manual" aria-label="${T('الخيارات', 'Options')}" ${o.multi ? 'aria-multiselectable="true"' : ''}></ul></div>`; };
LZ.combos = {};
const mountCombo = el => {
  if (el.on) return; el.on = 1; const o = LZ.combos[el.dataset.combo], inp = $('input', el), lb = $('[role=listbox]', el), tg = $('.tags', el); lb.combo = $('.addon', el); let cur = -1, hits = [], val = o.multi ? [...(o.value || [])] : o.value ?? null;
  const emit = () => { el.value = val; el.dispatchEvent(new CustomEvent('combochange', { bubbles: true, detail: val })); o.on?.(val); };
  const draw = (all) => { const q = all ? '' : norm(inp.value); hits = o.items.filter(x => !q || norm(x[1]).includes(q)); hits.sort((a, b) => (b[1].startsWith(inp.value) - a[1].startsWith(inp.value)) * (q ? 1 : 0)); cur = Math.max(-1, hits.findIndex(x => x[0] === val)); lb.innerHTML = hits.map((x, i) => `<li class="item" role="option" id="${lb.id}-${i}" aria-selected="${o.multi ? val.includes(x[0]) : x[0] === val}">${o.multi ? icon(val.includes(x[0]) ? 'check' : 'more') : ''}<bdi>${esc(x[1])}</bdi></li>`).join('') || `<li class="item muted">${T('لا توجد نتائج', 'No results')}</li>`; mark(); };
  const mark = () => { $$('.item', lb).forEach((x, i) => x.classList.toggle('active', i === cur)); const a = lb.children[cur]; a?.scrollIntoView({ block: 'nearest' }); cur >= 0 ? inp.setAttribute('aria-activedescendant', `${lb.id}-${cur}`) : inp.removeAttribute('aria-activedescendant'); };
  const open = all => { draw(all); if (!lb.matches(':popover-open')) lb.showPopover(); lb.style.minInlineSize = lb.combo.offsetWidth + 'px'; LZ.place(lb, lb.combo); inp.setAttribute('aria-expanded', 'true'); if (!all) LZ.say(hits.length ? T(`عدد النتائج ${nf(hits.length)}`, `${hits.length} results`) : T('لا توجد نتائج', 'No results')); };
  const close = () => { if (lb.matches(':popover-open')) lb.hidePopover(); inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const show = () => { if (o.multi) { const mx = o.max || 4; tg.innerHTML = val.slice(0, mx).map(v => { const n = o.items.find(x => x[0] === v)?.[1] || v; return `<span class="tag"><bdi class="clip">${esc(n)}</bdi><button type="button" data-rm="${esc(v)}" aria-label="${esc(T('إزالة ' + n, 'Remove ' + n))}">${icon('x')}</button></span>`; }).join('') + (val.length > mx ? `<span class="badge">+${nf(val.length - mx)}</span>` : ''); inp.value = ''; } else inp.value = o.items.find(x => x[0] === val)?.[1] || ''; };
  const pick = i => { const x = hits[i]; if (!x) return; if (o.multi) { val = val.includes(x[0]) ? val.filter(v => v !== x[0]) : [...val, x[0]]; show(); draw(true); } else { val = x[0]; show(); close(); } emit(); };
  el.set = v => { val = v; show(); emit(); }; el.value = val; show();
  inp.addEventListener('input', () => open(false)); inp.addEventListener('click', () => open(true)); inp.addEventListener('focus', () => inp.select()); inp.addEventListener('blur', () => setTimeout(() => { if (!el.contains(document.activeElement)) { show(); close(); } }, 120));
  inp.addEventListener('keydown', e => { const k = e.key, op = lb.matches(':popover-open'); if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); if (!op) return open(true); cur = (cur + (k === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1); mark(); } else if (k === 'Enter' && op) { e.preventDefault(); pick(cur < 0 ? 0 : cur); } else if (k === 'Escape' && op) { e.preventDefault(); e.stopPropagation(); show(); close(); } else if (k === 'Backspace' && o.multi && !inp.value && val.length) { val = val.slice(0, -1); show(); emit(); } });
  lb.addEventListener('pointerdown', e => { e.preventDefault(); const i = [...lb.children].indexOf(e.target.closest('li')); pick(i); });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.co != null) { lb.matches(':popover-open') ? close() : (inp.focus(), open(true)); } if (b.dataset.cx != null) { val = o.multi ? [] : null; show(); emit(); inp.focus(); } if (b.dataset.rm != null) { val = val.filter(v => String(v) !== b.dataset.rm); show(); emit(); inp.focus(); } if (b.dataset.cn != null) o.onCreate?.(el); });
};

/* ---------- date picker ---------- */
const datePick = (o = {}) => (id, aria) => `<div class="datep" data-date="${o.value || ''}" ${o.multi ? 'data-multi' : ''} ${o.min ? `data-min="${o.min}"` : ''} ${o.max ? `data-max="${o.max}"` : ''}><div class="addon"><input class="input ltr" style="text-align:${'start'}" id="${id}" ${aria} inputmode="numeric" autocomplete="off" placeholder="${T('يوم/شهر/سنة', 'dd/mm/yyyy')}" value="${o.value ? dateText(o.value) : ''}" ${o.dis ? 'disabled' : ''}><button type="button" class="btn" aria-haspopup="dialog" aria-expanded="false" data-pop="${id}-c" aria-label="${T('اختيار من التقويم', 'Choose from calendar')}" ${o.dis ? 'disabled' : ''}>${icon('calendar')}</button></div><div class="pop pad" id="${id}-c" popover="manual" role="dialog" aria-label="${T('التقويم', 'Calendar')}"></div></div>`;
const parseDate = s => { const m = norm(s).match(/^(\d{1,2})[\/\-. ](\d{1,2})[\/\-. ](\d{4})$/); if (!m) return null; const d = new Date(+m[3], m[2] - 1, +m[1]); return d.getMonth() === m[2] - 1 ? iso(d) : null; };
const calendar = (y, m, sel, foc, o = {}) => {
  const first = new Date(y, m, 1), wk = +LZ.prefs.week, off = (first.getDay() - wk + 7) % 7, days = new Date(y, m + 1, 0).getDate(), w = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + wk + i));
  const cell = d => { const s = iso(new Date(y, m, d)), dis = (o.min && s < o.min) || (o.max && s > o.max), h = LZ.prefs.hijri ? `<small>${new Intl.DateTimeFormat(loc('islamic-umalqura'), { day: 'numeric' }).format(D(s)).replace(/[^\d٠-٩]/g, '')}</small>` : ''; return `<button type="button" role="gridcell" data-d="${s}" tabindex="${s === foc ? 0 : -1}" aria-selected="${sel.includes(s)}" ${s === LZ.now.slice(0, 10) ? 'aria-current="date"' : ''} aria-label="${longDate(s)}" ${dis ? 'disabled' : ''}>${nf(d)}${h}</button>`; };
  const cells = [...Array(off).fill('<span role="gridcell"></span>'), ...Array.from({ length: days }, (_, i) => cell(i + 1))]; while (cells.length % 7) cells.push('<span role="gridcell"></span>');
  const rows = []; for (let i = 0; i < cells.length; i += 7) rows.push(`<div role="row" style="display:contents">${cells.slice(i, i + 7).join('')}</div>`);
  return `<div class="row between nowrap">${ibtn('back', T('الشهر السابق', 'Previous month'), { a: 'data-mv="-1"' })}<strong aria-live="polite">${new Intl.DateTimeFormat(loc(), { month: 'long', year: 'numeric' }).format(first)}</strong>${ibtn('next', T('الشهر التالي', 'Next month'), { a: 'data-mv="1"' })}</div><div class="cal" role="grid"><div role="row" style="display:contents">${w.map(d => `<span role="columnheader" class="muted small" aria-label="${new Intl.DateTimeFormat(loc(), { weekday: 'long' }).format(d)}">${new Intl.DateTimeFormat(loc(), { weekday: LZ.lang === 'ar' ? 'narrow' : 'short' }).format(d).slice(0, 3)}</span>`).join('')}</div>${rows.join('')}</div>`;
};
const mountDate = el => {
  if (el.on) return; el.on = 1; const lang = LZ.lang, inp = $('input', el), pop = $('.pop', el), multi = el.dataset.multi != null, lim = { min: el.dataset.min, max: el.dataset.max }; let val = el.dataset.date ? el.dataset.date.split(',') : [], foc = val[0] || LZ.now.slice(0, 10);
  const L = f => LZ.withLang(lang, f), draw = go => L(() => { const d = D(foc); pop.innerHTML = calendar(d.getFullYear(), d.getMonth(), val, foc, lim) + `<div class="row" style="margin-block-start:8px">${btn(T('اليوم', 'Today'), { c: 'sm', a: 'data-td' })}${LZ.prefs.hijri ? `<span class="muted small">${hijriText(foc)}</span>` : ''}</div>`; if (go) $(`[data-d="${foc}"]`, pop)?.focus(); });
  const put = () => L(() => { inp.value = val.map(dateText).join(LZ.lang === 'ar' ? '، ' : ', '); el.value = multi ? val : val[0] || ''; el.dispatchEvent(new CustomEvent('datechange', { bubbles: true, detail: el.value })); });
  const pick = s => { if (multi) { val = val.includes(s) ? val.filter(x => x !== s) : [...val, s].sort(); foc = s; put(); draw(true); } else { val = [s]; foc = s; put(); setErr(inp, ''); closePop(pop, true); } };
  el.value = multi ? val : val[0] || ''; el.setDate = s => { val = s ? [s] : []; foc = s || foc; put(); };
  pop.addEventListener('popopen', () => { draw(true); LZ.place(pop, $('[data-pop]', el)); });
  pop.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) pick(b.dataset.d); else if (b.dataset.mv) { const d = D(foc); d.setDate(1); d.setMonth(d.getMonth() + +b.dataset.mv); foc = iso(d); draw(); $(`[data-mv="${b.dataset.mv}"]`, pop).focus(); } else if (b.dataset.td != null) pick(LZ.now.slice(0, 10)); });
  pop.addEventListener('keydown', e => { if (!e.target.dataset.d) return; const r = isRtl(pop), m = { ArrowUp: -7, ArrowDown: 7, ArrowLeft: r ? 1 : -1, ArrowRight: r ? -1 : 1 }[e.key], d = D(foc); if (m) d.setDate(d.getDate() + m); else if (e.key === 'PageUp') d.setMonth(d.getMonth() - 1); else if (e.key === 'PageDown') d.setMonth(d.getMonth() + 1); else if (e.key === 'Home') d.setDate(d.getDate() - (d.getDay() - LZ.prefs.week + 7) % 7); else if (e.key === 'End') d.setDate(d.getDate() + 6 - (d.getDay() - LZ.prefs.week + 7) % 7); else return; e.preventDefault(); foc = iso(d); draw(true); });
  inp.addEventListener('change', () => { if (multi) return; const s = parseDate(inp.value); L(() => { if (!inp.value) { val = []; setErr(inp, ''); } else if (!s) setErr(inp, T('اكتب التاريخ مثل 22/12/2026', 'Enter the date like 22/12/2026')); else if ((lim.min && s < lim.min) || (lim.max && s > lim.max)) setErr(inp, T('التاريخ خارج الفترة المسموحة', 'The date is outside the allowed period')); else { val = [s]; foc = s; setErr(inp, ''); put(); } }); });
};
const setErr = (inp, msg) => { const e = document.getElementById(inp.id + '-e'); if (!e) return; const ids = (inp.getAttribute('aria-describedby') || '').split(' ').filter(x => x && x !== e.id); if (msg) { inp.setAttribute('aria-invalid', 'true'); ids.push(e.id); } else inp.removeAttribute('aria-invalid'); ids.length ? inp.setAttribute('aria-describedby', ids.join(' ')) : inp.removeAttribute('aria-describedby'); e.hidden = !msg; e.lastElementChild.textContent = msg; };

/* ---------- charts ---------- */
const spark = (v, w = 70, h = 34) => { const mx = Math.max(...v), mn = Math.min(...v), x = i => (LZ.lang === 'ar' ? 1 - i / (v.length - 1) : i / (v.length - 1)) * (w - 6) + 3, y = n => h - 4 - (n - mn) / (mx - mn || 1) * (h - 8); return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${v.map((n, i) => x(i).toFixed(1) + ',' + y(n).toFixed(1)).join(' ')}" fill="none" stroke="var(--lozema-accent)" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(v.length - 1)}" cy="${y(v.at(-1))}" r="3" fill="var(--lozema-accent)"/></svg>`; };
const niceMax = m => { const p = 10 ** Math.floor(Math.log10(m || 1)); return [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= m); };
/* chart({type:'line'|'bar', labels, series:[{name, v}], fmt, title, sum}) */
LZ.charts = {};
const chart = o => { const id = uid('ch'); LZ.charts[id] = o; o.lang = LZ.lang; return `<div class="stack sm"><div class="legend" ${o.series.length < 2 ? 'hidden' : ''}>${o.series.map((s, i) => `<button type="button" aria-pressed="true" data-s="${i}"><i class="${i ? 'b' : ''}"></i>${esc(s.name)}</button>`).join('')}</div><div class="chart" id="${id}" data-chart tabindex="0" role="img" aria-label="${esc(o.title + '. ' + o.sum + ' ' + T('استخدم الأسهم لقراءة القيم.', 'Use the arrow keys to read values.'))}"></div><details class="small"><summary>${T('عرض البيانات في جدول', 'Show data as a table')}</summary><div class="scroll"><table><thead><tr><th scope="col">${esc(o.axis || T('الفترة', 'Period'))}</th>${o.series.map(s => `<th scope="col">${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${o.labels.map((l, i) => `<tr><th scope="row"><bdi>${esc(l)}</bdi></th>${o.series.map(s => `<td>${s.v[i] == null ? '-' : o.fmt(s.v[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details></div>`; };
const mountChart = el => {
  if (el.on) return; el.on = 1; const o = LZ.charts[el.id], hid = new Set(), rtl = o.lang === 'ar', H = o.h || 240; let cur = -1, geo;
  const L = f => LZ.withLang(o.lang, f);
  const draw = () => L(() => {
    const W = Math.max(200, el.clientWidth), sh = o.series.filter((_, i) => !hid.has(i)), mx = niceMax(Math.max(...sh.flatMap(s => s.v.map(n => n ?? 0)))), g = 52, top = 10, bot = 26, x0 = rtl ? 6 : g, x1 = rtl ? W - g : W - 6, n = o.labels.length, bw = (x1 - x0) / n, X = i => { const c = o.type === 'bar' ? x0 + bw * (i + .5) : x0 + 8 + (x1 - x0 - 16) * (n > 1 ? i / (n - 1) : .5); return rtl ? x0 + x1 - c : c; }, Y = v => H - bot - v / mx * (H - top - bot); geo = { X, Y, n, W };
    const short = v => nf(v, { notation: 'compact', maximumFractionDigits: 1 }), ev = Math.ceil(n / Math.max(2, Math.floor((x1 - x0) / 64)));
    let s = [0, .25, .5, .75, 1].map(k => `<line class="gridline" x1="${x0}" x2="${x1}" y1="${Y(mx * k)}" y2="${Y(mx * k)}"/><text x="${rtl ? W - 4 : 4}" y="${Y(mx * k) + 4}" direction="${rtl ? 'rtl' : 'ltr'}" text-anchor="start">${short(mx * k)}</text>`).join('');
    s += o.labels.map((l, i) => i % ev ? '' : `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${esc(l)}</text>`).join('');
    o.series.forEach((se, k) => { if (hid.has(k)) return; if (o.type === 'bar') { const c = o.series.length, w = Math.min(26, bw * .64 / c); s += se.v.map((v, i) => { const h = Math.max(1, Y(0) - Y(v)), x = X(i) - w * c / 2 + (rtl ? c - 1 - k : k) * w + 1, r = Math.min(4, h); return `<path d="M${x} ${Y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 - 2 * r}q${r} 0 ${r} ${r}v${h - r}z" fill="var(--lozema-chart-${k ? 2 : 1})"/>`; }).join(''); } else { let d = '', gap = true; se.v.forEach((v, i) => { if (v == null) { gap = true; return; } d += (gap ? 'M' : 'L') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); gap = false; }); if (!k) s += `<path d="${d}L${X(n - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="var(--lozema-accent)" opacity="${se.v.includes(null) ? 0 : .08}"/>`; s += `<path d="${d}" fill="none" stroke="var(--lozema-chart-${k ? 2 : 1})" stroke-width="2" ${k ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round"/>`; } });
    if (cur >= 0) s += `<line x1="${X(cur)}" x2="${X(cur)}" y1="${top}" y2="${H - bot}" stroke="var(--lozema-text-muted)"/>` + (o.type === 'bar' ? '' : o.series.map((se, k) => hid.has(k) || se.v[cur] == null ? '' : `<circle cx="${X(cur)}" cy="${Y(se.v[cur])}" r="4.5" fill="var(--lozema-chart-${k ? 2 : 1})" stroke="var(--lozema-bg-surface)" stroke-width="2"/>`).join(''));
    el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
    if (cur >= 0) { const t = document.createElement('div'); t.className = 'charttip'; t.innerHTML = `<strong><bdi>${esc(o.labels[cur])}</bdi></strong>` + o.series.map((se, k) => hid.has(k) ? '' : `<div>${esc(se.name)}: ${se.v[cur] == null ? '-' : o.fmt(se.v[cur])}</div>`).join(''); el.append(t); const x = X(cur), w = t.offsetWidth; t.style.left = (x + w + 12 > W ? Math.max(0, x - w - 10) : x + 10) + 'px'; }
  });
  const at = i => { if (i !== cur) { cur = i; draw(); } };
  el.addEventListener('pointermove', e => { const x = e.clientX - el.getBoundingClientRect().left; let b = 0; for (let i = 1; i < geo.n; i++) if (Math.abs(geo.X(i) - x) < Math.abs(geo.X(b) - x)) b = i; at(b); });
  el.addEventListener('pointerleave', () => at(-1)); el.addEventListener('blur', () => at(-1));
  el.addEventListener('keydown', e => { const f = rtl ? 'ArrowLeft' : 'ArrowRight', b = rtl ? 'ArrowRight' : 'ArrowLeft'; if (e.key !== f && e.key !== b) return; e.preventDefault(); at(Math.max(0, Math.min(geo.n - 1, cur + (e.key === f ? 1 : -1)))); L(() => LZ.say(o.labels[cur] + ': ' + o.series.map(s => s.name + ' ' + (s.v[cur] == null ? '-' : o.fmt(s.v[cur]).replace(/<[^>]+>/g, ''))).join(', '))); });
  el.parentElement.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const i = +b.dataset.s; if (!hid.has(i) && hid.size === o.series.length - 1) return LZ.say(T('لا يمكن إخفاء آخر سلسلة', 'The last series cannot be hidden')); hid.has(i) ? hid.delete(i) : hid.add(i); b.setAttribute('aria-pressed', !hid.has(i)); draw(); });
  let lw = 0; new ResizeObserver(() => { if (el.clientWidth !== lw) { lw = el.clientWidth; draw(); } }).observe(el);
};

/* ---------- data grid ---------- */
LZ.grid = (el, o) => {
  const lang = LZ.lang, L = f => LZ.withLang(lang, f), key = o.key || 'id', st = { page: 1, size: o.size || 20, sort: o.sort || null, sel: new Set(), open: new Set(), view: o.view || 'grid', state: '', hide: new Set(o.hide || []), order: o.cols.map(c => c.f), pin: o.pin || o.cols[0].f, w: {} }; let rows = o.rows(), fr = 0, fc = 0;
  const cols = () => st.order.map(f => o.cols.find(c => c.f === f)).filter(c => !st.hide.has(c.f)).sort((a, b) => (b.f === st.pin) - (a.f === st.pin));
  const val = (r, c) => c.sv ? c.sv(r) : r[c.f], cell = (r, c) => c.html ? c.html(r) : `<bdi>${esc(r[c.f])}</bdi>`;
  const sorted = () => { if (!st.sort) return rows; const c = o.cols.find(c => c.f === st.sort[0]), co = new Intl.Collator(LZ.lang); return [...rows].sort((a, b) => { const x = val(a, c), y = val(b, c); return (typeof x === 'number' ? x - y : co.compare(x, y)) * st.sort[1]; }); };
  const lead = (o.select ? 1 : 0) + (o.expand ? 1 : 0);
  const draw = focus => L(() => {
    const all = sorted(), pages = Math.max(1, Math.ceil(all.length / st.size)); st.page = Math.min(st.page, pages); const from = (st.page - 1) * st.size, pg = o.paging === false ? all : all.slice(from, from + st.size), cs = cols(), onPage = pg.filter(r => st.sel.has(r[key])).length;
    const head = `<tr role="row" aria-rowindex="1">${o.select ? `<th role="columnheader" class="tight"><input type="checkbox" class="box" data-all aria-label="${T('تحديد كل صفوف الصفحة', 'Select all rows on this page')}" ${onPage && onPage === pg.length ? 'checked' : ''} ${onPage && onPage < pg.length ? 'data-mixed' : ''}></th>` : ''}${o.expand ? `<th role="columnheader" class="tight"><span class="sr">${T('التفاصيل', 'Details')}</span></th>` : ''}${cs.map(c => { const s = st.sort?.[0] === c.f ? st.sort[1] : 0; return `<th role="columnheader" scope="col" class="${c.f === st.pin ? 'pin' : ''} ${c.end ? 'end' : ''}" style="--cw:${st.w[c.f] || c.w || 260}px;${st.w[c.f] ? `min-inline-size:${st.w[c.f]}px` : ''}" aria-sort="${s ? (s > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" class="thb" data-sort="${c.f}">${c.t}${s ? icon(s > 0 ? 'up' : 'down') : ''}</button>${o.tools === false ? '' : `<button type="button" class="thm" data-col="${c.f}" aria-haspopup="menu" aria-label="${esc(T('خيارات عمود ', 'Column options: ') + c.t)}">${icon('down')}</button>`}</th>`; }).join('')}${o.actions ? `<th role="columnheader" class="tight"><span class="sr">${T('الإجراءات', 'Actions')}</span></th>` : ''}</tr>`;
    let body;
    if (st.state === 'loading') body = Array.from({ length: 6 }, () => `<tr>${Array.from({ length: cs.length + lead + (o.actions ? 1 : 0) }, () => '<td><span class="skel"></span></td>').join('')}</tr>`).join('');
    else body = pg.map((r, i) => { const s = st.sel.has(r[key]), op = st.open.has(r[key]), nm = esc(o.name ? o.name(r) : r[key]); return `<tr role="row" data-k="${esc(r[key])}" aria-rowindex="${from + i + 2}" ${o.select ? `aria-selected="${s}"` : ''}>${o.select ? `<td role="gridcell" class="tight"><input type="checkbox" class="box" data-pick ${s ? 'checked' : ''} aria-label="${T('تحديد', 'Select')} ${nm}"></td>` : ''}${o.expand ? `<td role="gridcell" class="tight"><button type="button" class="btn quiet icon-only" data-exp aria-expanded="${op}" aria-label="${T('تفاصيل', 'Details of')} ${nm}">${icon(op ? 'down' : 'next')}</button></td>` : ''}${cs.map(c => `<td role="gridcell" class="${c.f === st.pin ? 'pin' : ''} ${c.end ? 'end' : ''}" style="--cw:${st.w[c.f] || c.w || 260}px">${cell(r, c)}</td>`).join('')}${o.actions ? `<td role="gridcell" class="tight">${menuBtn(T('إجراءات', 'Actions for') + ' ' + (o.name ? o.name(r) : r[key]), o.actions(r), { icon: 1, i: 'more', v: 'quiet' })}</td>` : ''}</tr>${op ? `<tr role="row"><td role="gridcell" colspan="${cs.length + lead + (o.actions ? 1 : 0)}" style="white-space:normal;max-inline-size:none;padding:12px">${o.expand(r)}</td></tr>` : ''}`; }).join('');
    const foot = o.sum && all.length ? `<tfoot><tr role="row">${lead ? `<td role="gridcell" colspan="${lead}"></td>` : ''}${cs.map((c, i) => `<td role="gridcell" class="${c.f === st.pin ? 'pin' : ''} ${c.end ? 'end' : ''}">${i ? (o.sum[c.f] ? o.sum[c.f](all) : '') : T('الإجمالي لكل النتائج', 'Total of all results')}</td>`).join('')}${o.actions ? '<td role="gridcell"></td>' : ''}</tr></tfoot>` : '';
    const cards = st.view === 'cards' && o.card;
    const msg = st.state === 'error' ? empty('stop', T('تعذر تحميل البيانات', 'The data could not be loaded'), T('بقيت عوامل التصفية كما هي. رقم المرجع LZ-4821.', 'Your filters are kept. Reference LZ-4821.'), btn(T('إعادة المحاولة', 'Try again'), { v: 'main', a: 'data-retry' })) : st.state === 'denied' ? empty('lock', T('ليست لديك صلاحية', 'You do not have access'), T('اطلب صلاحية العرض من مدير النظام.', 'Ask an administrator for permission to view this.')) : !all.length && st.state !== 'loading' ? (o.empty ? o.empty(st.state === 'none') : empty('search', T('لا توجد نتائج', 'No results'), T('غيّر البحث أو عوامل التصفية.', 'Change the search or filters.'))) : '';
    el.innerHTML = `${o.select ? `<div class="bulk" role="region" aria-label="${T('إجراءات التحديد', 'Selection actions')}" ${st.sel.size ? '' : 'hidden'}><strong role="status">${T('المحدد:', 'Selected:')} ${nf(st.sel.size)}</strong>${st.sel.size < all.length ? `<button type="button" class="btn quiet sm" data-everything>${T('تحديد كل النتائج', 'Select all results')} (${nf(all.length)})</button>` : ''}${(o.bulk || []).map((b, i) => btn(b.t, { v: b.v, i: b.i, c: 'sm', a: `data-bulk="${i}"` })).join('')}<span class="push">${btn(T('إلغاء التحديد', 'Clear selection'), { v: 'quiet', c: 'sm', a: 'data-clear' })}</span></div>` : ''}${st.state === 'refresh' ? '<div class="thin"><i></i></div>' : ''}${msg || (cards ? `<ul class="cards">${pg.map(r => `<li class="card pcard" data-k="${esc(r[key])}">${o.card(r, `<input type="checkbox" class="box" data-pick ${st.sel.has(r[key]) ? 'checked' : ''} aria-label="${T('تحديد', 'Select')} ${esc(o.name(r))}">`)}</li>`).join('')}</ul>` : `<div class="gridwrap"><table class="grid" role="grid" aria-label="${esc(o.label)}" aria-rowcount="${all.length + 1}" aria-busy="${st.state === 'loading'}" ${o.select ? 'aria-multiselectable="true"' : ''}><thead>${head}</thead><tbody>${body}</tbody>${foot}</table></div>`)}${o.paging === false || msg ? '' : `<nav class="pager" aria-label="${T('الصفحات', 'Pages')}"><span class="soft" role="status">${T(`<bdi class="ltr num">${nf(from + 1)}-${nf(Math.min(from + st.size, all.length))}</bdi> من ${nf(all.length)}`, `<bdi class="num">${from + 1}-${Math.min(from + st.size, all.length)}</bdi> of ${all.length}`)}</span><label class="row push"><span class="soft">${T('الصفوف', 'Rows')}</span><select class="input" data-size>${[10, 20, 50, 100].map(n => `<option value="${n}" ${n === st.size ? 'selected' : ''}>${nf(n)}</option>`).join('')}</select></label>${ibtn('first', T('الصفحة الأولى', 'First page'), { a: 'data-pg="1"', dis: st.page === 1 })}${ibtn('back', T('الصفحة السابقة', 'Previous page'), { a: `data-pg="${st.page - 1}"`, dis: st.page === 1 })}<span class="num">${T('صفحة', 'Page')} ${nf(st.page)} / ${nf(pages)}</span>${ibtn('next', T('الصفحة التالية', 'Next page'), { a: `data-pg="${st.page + 1}"`, dis: st.page === pages })}${ibtn('last', T('الصفحة الأخيرة', 'Last page'), { a: `data-pg="${pages}"`, dis: st.page === pages })}</nav>`}<div class="pop" id="${el.id}-colm" popover="manual" role="menu"></div>`;
    $$('[data-mixed]', el).forEach(x => x.indeterminate = true); rove(focus); o.onDraw?.(st, all);
  });
  const cellsAt = () => $$('table.grid tr', el).map(tr => $$(':scope>th,:scope>td', tr)).filter(r => r.length);
  const rove = focus => { const g = cellsAt(); if (!g.length) return; fr = Math.max(0, Math.min(fr, g.length - 1)); fc = Math.max(0, Math.min(fc, g[fr].length - 1)); g.flat().forEach(c => { c.tabIndex = -1; $$('button,input,a', c).forEach(b => b.tabIndex = -1); }); const c = g[fr][fc]; c.tabIndex = 0; if (focus) { c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } };
  el.addEventListener('focusin', e => { const c = e.target.closest('table.grid :is(td,th)'); if (!c) return; const g = cellsAt(); g.forEach((r, i) => { const j = r.indexOf(c); if (j >= 0) { fr = i; fc = j; } }); g.flat().forEach(x => x.tabIndex = x === c ? 0 : -1); });
  el.addEventListener('keydown', e => {
    const c = e.target.closest('table.grid :is(td,th)'); if (!c || e.target.closest('.pop')) return; const r = isRtl(el), k = e.key, g = cellsAt(), tr = c.parentElement, inside = e.target !== c; let mv = true;
    if (inside && k === 'Escape') { e.preventDefault(); return c.focus(); } if (inside && !/^(Arrow|Page|Home|End)/.test(k)) return;
    if (k === 'ArrowDown') { if (e.shiftKey && o.select) toggle(g[fr + 1]?.[0]?.parentElement.dataset.k, true); fr++; } else if (k === 'ArrowUp') { if (e.shiftKey && o.select) toggle(g[fr - 1]?.[0]?.parentElement.dataset.k, true); fr--; } else if (k === (r ? 'ArrowLeft' : 'ArrowRight')) fc++; else if (k === (r ? 'ArrowRight' : 'ArrowLeft')) fc--; else if (k === 'Home') { fc = 0; if (e.ctrlKey) fr = 0; } else if (k === 'End') { fc = 99; if (e.ctrlKey) fr = 999; } else if (k === 'PageDown') { st.page++; draw(true); } else if (k === 'PageUp') { st.page = Math.max(1, st.page - 1); draw(true); } else mv = false;
    if (mv) { e.preventDefault(); return rove(true); }
    if (k === ' ' && o.select && tr.dataset.k) { e.preventDefault(); toggle(tr.dataset.k); draw(true); } else if (k === 'Enter') { const b = $('button,a,input', c); if (b) { e.preventDefault(); b.focus(); b.click(); } else if (o.open && tr.dataset.k) o.open(tr.dataset.k); } else if (k === 'Escape' && st.sel.size) { st.sel.clear(); draw(true); }
  });
  const idOf = k => rows.find(r => String(r[key]) === k)?.[key], toggle = (k, on) => { const i = idOf(k); if (i == null) return; on || !st.sel.has(i) ? st.sel.add(i) : st.sel.delete(i); };
  el.addEventListener('click', async e => {
    const b = e.target.closest('button,input,[data-k]'); if (!b) return; const d = b.dataset, k = b.closest('[data-k]')?.dataset.k;
    if (d.sort) { st.sort = st.sort?.[0] !== d.sort ? [d.sort, 1] : st.sort[1] > 0 ? [d.sort, -1] : null; draw(true); } else if (d.pick != null) { toggle(k); draw(); $(`[data-k="${CSS.escape(k)}"] [data-pick]`, el)?.focus(); } else if (d.all != null) { const p = $$('[data-k]', el).map(x => idOf(x.dataset.k)), on = p.every(i => st.sel.has(i)); p.forEach(i => on ? st.sel.delete(i) : st.sel.add(i)); draw(true); } else if (d.everything != null) { rows.forEach(r => st.sel.add(r[key])); draw(); } else if (d.clear != null) { st.sel.clear(); draw(true); } else if (d.exp != null) { const i = idOf(k); st.open.has(i) ? st.open.delete(i) : st.open.add(i); draw(); $(`[data-k="${CSS.escape(k)}"] [data-exp]`, el)?.focus(); } else if (d.pg) { st.page = +d.pg; draw(); $(`[data-pg]:not(:disabled)`, el)?.focus(); } else if (d.bulk) { await o.bulk[+d.bulk].run([...st.sel], api); } else if (d.retry != null) { st.state = 'loading'; draw(); setTimeout(() => { st.state = ''; draw(); }, 700); } else if (d.col) colMenu(b);
  });
  el.addEventListener('change', e => { if (e.target.dataset.size != null) { st.size = +e.target.value; st.page = 1; draw(); $('[data-size]', el).focus(); } });
  const colMenu = b => L(() => { const f = b.dataset.col, m = $('#' + el.id + '-colm', el), c = o.cols.find(c => c.f === f); m.innerHTML = [{ t: T('ترتيب تصاعدي', 'Sort ascending'), i: 'up', v: 'asc' }, { t: T('ترتيب تنازلي', 'Sort descending'), i: 'down', v: 'desc' }, '-', { t: T('تثبيت في البداية', 'Pin to start'), i: 'pin', v: 'pin' }, { t: T('توسيع', 'Wider'), i: 'plus', v: 'wide' }, { t: T('تضييق', 'Narrower'), i: 'x', v: 'thin' }, '-', { t: T('إخفاء العمود', 'Hide column'), i: 'eye', v: 'hide', dis: f === st.pin }, { t: T('كل الأعمدة…', 'All columns…'), i: 'columns', v: 'cols' }].map(menuItem).join(''); b.dataset.pop = m.id; openPop(b); delete b.dataset.pop; const cw = b.closest('th').offsetWidth; const back = () => { $(`[data-col="${f}"]`, el)?.focus(); };
    m.onkeydown = ev => { if (ev.key === 'Escape') { m.hidePopover(); back(); } };
    m.onclick = ev => { const v = ev.target.closest('.item')?.dataset.v; if (!v) return; ev.stopPropagation(); if (ev.target.closest('[aria-disabled=true]')) return; m.hidePopover(); if (v === 'asc') st.sort = [f, 1]; if (v === 'desc') st.sort = [f, -1]; if (v === 'pin') st.pin = f; if (v === 'wide') st.w[f] = cw + 40; if (v === 'thin') st.w[f] = Math.max(80, cw - 40); if (v === 'hide') st.hide.add(f); if (v === 'cols') return api.columns(); draw(); back(); }; });
  const api = {
    st, draw, refresh: () => { rows = o.rows(); st.sel.forEach(i => { if (!rows.some(r => r[key] === i)) st.sel.delete(i); }); draw(); }, filter: () => { rows = o.rows(); st.page = 1; if (st.sel.size) { st.sel.clear(); LZ.say(T('أُلغي التحديد لأن عوامل التصفية تغيرت', 'Selection was cleared because the filters changed')); } draw(); return rows.length; }, setState: s => { st.state = s; if (s === 'none') rows = []; else rows = o.rows(); draw(); }, setView: v => { st.view = v; draw(); },
    columns: () => L(() => { let ord = [...st.order]; const hid = new Set(st.hide), list = () => ord.map((f, i) => { const c = o.cols.find(c => c.f === f); return `<li>${check(c.t, { on: !hid.has(f), a: `data-c="${f}"`, dis: f === st.pin })}<span class="push row nowrap">${ibtn('up', T('نقل لأعلى: ', 'Move up: ') + c.t, { a: `data-mu="${i}"`, dis: !i })}${ibtn('down', T('نقل لأسفل: ', 'Move down: ') + c.t, { a: `data-md="${i}"`, dis: i === ord.length - 1 })}</span></li>`; }).join('');
      LZ.dialog({ title: T('الأعمدة', 'Columns'), w: 460, scope: el.closest('.scope'), body: `<ul class="list">${list()}</ul>`, foot: btn(T('تطبيق', 'Apply'), { v: 'main', a: 'data-close="ok"' }) + btn(T('إلغاء', 'Cancel'), { a: 'data-close=""' }), onOpen: d => { d.addEventListener('change', e => { const f = e.target.dataset.c; if (f) e.target.checked ? hid.delete(f) : hid.add(f); }); d.addEventListener('click', e => { const b = e.target.closest('[data-mu],[data-md]'); if (!b) return; const i = +(b.dataset.mu ?? b.dataset.md), j = b.dataset.mu != null ? i - 1 : i + 1;[ord[i], ord[j]] = [ord[j], ord[i]]; L(() => $('.list', d).innerHTML = list()); (b.dataset.mu != null ? $(`[data-mu="${j}"]:not(:disabled)`, d) || $(`[data-md="${j}"]`, d) : $(`[data-md="${j}"]:not(:disabled)`, d) || $(`[data-mu="${j}"]`, d))?.focus(); }); } }).then(v => { if (v === 'ok') { st.order = ord; st.hide = hid; draw(); } }); })
  };
  draw(); return api;
};

/* ---------- wire up new markup ---------- */
LZ.enhance = r => { $$('[data-combo]', r).forEach(mountCombo); $$('.datep', r).forEach(mountDate); $$('[data-chart]', r).forEach(mountChart); $$('[data-mixed]', r).forEach(x => x.indeterminate = true); $$('[data-strength]', r).forEach(LZ.strength); };
