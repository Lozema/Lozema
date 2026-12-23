"""Closes gaps found by measuring the acceptance criteria of the audit (tests/acceptance.mjs): filters stay in the address, one step clears them,
no keyboard hints on touch devices, no page glow in print."""
from pathlib import Path
A=Path(__file__).resolve().parents[1]/'app/assets'
def edit(f,*pairs):
    s=(A/f).read_text(encoding='utf-8')
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    (A/f).write_text(s,encoding='utf-8')
edit('ui.js',
 ("${o.tools ? `<div class=\"tools\">${o.tools}</div>` : ''}</div>`; };\nLZ.bindFilters = (v, o, apply) => {\n",
  "${sm || o.ownClear ? '' : `<button type=\"button\" class=\"btn quiet\" data-clearf ${n || o.f.q ? '' : 'hidden'}>${T('مسح التصفية', 'Clear filters')}</button>`}${o.tools ? `<div class=\"tools\">${o.tools}</div>` : ''}</div>`; };\nLZ.bindFilters = (v, o, draw) => {\n  const apply = () => { const n = draw(); LZ.keepFilters?.(o.f); const c = $('[data-clearf]', v); if (c) c.hidden = !o.f.q && !o.keys.some(k => Array.isArray(o.f[k]) ? o.f[k].length : o.f[k]); return n; };\n  $('[data-clearf]', v)?.addEventListener('click', () => { [...o.keys, 'q'].forEach(k => o.f[k] = Array.isArray(o.f[k]) ? [] : typeof o.f[k] === 'boolean' ? false : ''); LZ.keepFilters?.(o.f); LZ.redraw?.(); $('[data-search]')?.focus(); LZ.say(T('مُسحت التصفية', 'Filters cleared')); });\n"),
)
edit('app.js',
 ("const parse = () => { const h = decodeURIComponent(location.hash.slice(1)) || 'dashboard', i = h.indexOf('-');",
  "/* A list keeps its filters in the address, for example #audit?mod=orders&act=edit, so a filtered list can be saved, shared and opened again. */\nconst parse = () => { const raw = location.hash.slice(1), at = raw.indexOf('?'); if (at >= 0) return { name: raw.slice(0, at), arg: '', hash: raw, query: new URLSearchParams(raw.slice(at + 1)) }; const h = decodeURIComponent(raw) || 'dashboard', i = h.indexOf('-');"),
 ("const PAGES = {}; const UI = {","const PAGES = {}; const LISTS = { products: 'p', orders: 'o', users: 'u', audit: 'a' }, NOT_FILTERS = ['view', 'tab'];\nLZ.keepFilters = f => { const q = new URLSearchParams(); for (const k in f) if (!NOT_FILTERS.includes(k) && (Array.isArray(f[k]) ? f[k].length : f[k])) q.set(k, f[k] === true ? '1' : f[k]); const h = route.name + (q.size ? '?' + q : ''); history.replaceState(null, '', '#' + h); lastHash = h; };\nconst takeFilters = () => { const f = UI[LISTS[route.name]], q = route.query; route.query = null; if (!f || !q) return; for (const k in f) if (!NOT_FILTERS.includes(k)) { const x = q.get(k) || ''; f[k] = Array.isArray(f[k]) ? x.split(',').filter(Boolean) : typeof f[k] === 'boolean' ? x === '1' : x; } };\nLZ.redraw = () => render(false);\nconst UI = {"),
 ("p(view(), route.arg); LZ.enhance(view()); }","takeFilters(); p(view(), route.arg); LZ.enhance(view()); }"),
 ("v.addEventListener('tabchange', e => { f.st = e.detail; G.filter(); }); LZ.actions.oexport","v.addEventListener('tabchange', e => { f.st = e.detail; G.filter(); LZ.keepFilters(f); }); LZ.actions.oexport"),
 ("Object.assign(f, { q: '', cat: [], st: '', stock: '' }); if (location.hash !== '#products') { history.replaceState(null, '', '#products'); lastHash = 'products'; }","Object.assign(f, { q: '', cat: [], st: '', stock: '' }); LZ.keepFilters(f);"),
 ("else f[c] = ''; PAGES.products(","else f[c] = ''; LZ.keepFilters(f); PAGES.products("),
 ("keys: ['cat', 'st', 'stock'],","keys: ['cat', 'st', 'stock'], ownClear: true,"),
)
s=(A/'app.css').read_text(encoding='utf-8')
s+="""/* keyboard hints have no meaning without a keyboard */
@media (hover:none) and (pointer:coarse){.btn kbd,.item kbd,.savebar .hide-s{display:none}}
@media print{main{background:none}}
"""
(A/'app.css').write_text(s,encoding='utf-8')
