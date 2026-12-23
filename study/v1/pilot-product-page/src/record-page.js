/* Lozema record page: one form, two layouts.
   Reusable parts for any page that shows and edits one record. In this pilot only the product page uses them.

   How it works
   - A session holds the values, the errors, the uploads and the field elements. There is one session per open record.
   - Every field is defined once in a schema and built once. A layout is only a template with empty places (data-slot).
   - Changing the layout builds another template and MOVES the same elements into it. Nothing is read again, requested again or reset. */
'use strict';
Object.assign(P, { stacked: 'M4 4h16v4H4zM4 10h16v4H4zM4 16h16v4H4z', tabbed: 'M3 9V5h5v4M8 9V5h5v4M13 9V5h5v4M3 9h18v10H3z', film: 'M4 5h16v14H4zM10 9l5 3-5 3z' });

LZ.record = (() => {
  const LAYOUTS = ['classic', 'tabbed'], DEFAULT_LAYOUT = 'classic', same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b), copy = v => v && typeof v === 'object' ? structuredClone(v) : v;

  /* ---------- layout preference ----------
     Kept per company and person. Order: this page, its module, everywhere, product default. Only the page level is written in this pilot. */
  const STORE = 'lozema-record-layouts', readAll = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
  const prefs = {
    get: (who, page, module) => { const p = readAll()[who] || {}; return [p.page?.[page], p.module?.[module], p.global].find(x => LAYOUTS.includes(x)) || DEFAULT_LAYOUT; },
    set: (who, page, layout) => { const all = readAll(), p = all[who] ||= {}; (p.page ||= {})[page] = layout; try { localStorage.setItem(STORE, JSON.stringify(all)); return true; } catch { return false; } }
  };

  /* ---------- session: one form state for both layouts ---------- */
  const session = (key, schema, values, o = {}) => {
    const s = { key, schema, values: copy(values), base: copy(values), errors: {}, nodes: new Map(), changed: new Set(), uploads: [], urls: new Set(), saving: false, tab: '', lastField: '', layout: DEFAULT_LAYOUT, can: () => true, ...o };
    s.dirty = () => s.changed.size > 0 || s.uploads.some(u => u.state === 'up');
    s.set = (k, v) => { s.values[k] = v; same(v, s.base[k]) ? s.changed.delete(k) : s.changed.add(k); if (s.errors[k] && !s.check(k)) { delete s.errors[k]; showError(s, k); } s.onChange?.(k); };
    s.check = k => schema.rules[k] && !(s.hidden?.(k)) ? schema.rules[k](s.values, s) || '' : '';
    s.commit = () => { s.base = copy(s.values); s.changed.clear(); s.errors = {}; };
    s.reset = v => { s.values = copy(v); s.base = copy(v); s.changed.clear(); s.errors = {}; s.nodes.clear(); };
    s.dispose = () => { s.dead = true; s.uploads.forEach(u => clearInterval(u.timer)); s.uploads = []; const kept = new Set((s.base.media || []).map(m => m.url)); s.urls.forEach(u => { if (!kept.has(u)) URL.revokeObjectURL(u); }); s.nodes.clear(); s.watch?.disconnect(); };
    return s;
  };

  /* ---------- fields ---------- */
  const text = (d, v) => { const x = d.items && (typeof d.items === 'function' ? d.items() : d.items).find(i => String(i[0]) === String(v)); return x ? x[1] : d.type === 'date' ? v ? dateText(v) : '' : d.type === 'switch' ? v ? T('نعم', 'Yes') : T('لا', 'No') : Array.isArray(v) ? v.map(y => text({ items: d.items }, y)).join(T('، ', ', ')) : v ?? ''; };
  const control = (d, v) => {
    const list = () => typeof d.items === 'function' ? d.items() : d.items;
    switch (d.type) {
      case 'number': return (id, a) => { const i = input({ value: v, a: `name="${d.k}" inputmode="decimal"`, dir: 'ltr' })(id, a); return d.unit ? `<div class="addon">${i}<span class="unit">${d.unit()}</span></div>` : i; };
      case 'select': return select(list(), v, { a: `name="${d.k}"` });
      case 'combo': return combo({ items: list(), value: v, multi: d.multi, max: 6, ...(d.create ? { create: d.create(), onCreate: d.onCreate } : {}) });
      case 'date': return datePick({ value: v });
      case 'area': return (id, a) => `<textarea class="input" id="${id}" ${a} name="${d.k}" ${d.lang ? `lang="${d.lang}" dir="${d.lang === 'ar' ? 'rtl' : 'ltr'}"` : 'dir="auto"'} ${d.max ? `maxlength="${d.max}"` : ''} rows="${d.rows || 3}">${esc(v)}</textarea>`;
      case 'code': return (id, a) => `<input class="input code" id="${id}" ${a} name="${d.k}" dir="ltr" ${d.max ? `maxlength="${d.max}"` : ''} value="${esc(v)}" autocomplete="off">`;
      default: return (id, a) => `<input class="input" id="${id}" ${a} name="${d.k}" ${d.lang ? `lang="${d.lang}" dir="${d.lang === 'ar' ? 'rtl' : 'ltr'}"` : 'dir="auto"'} value="${esc(v)}">`;
    }
  };
  const locked = (s, d) => d.ro || !s.can(d.perm || 'edit');
  const fieldHtml = (s, d) => {
    const v = d.value ? d.value(s) : s.values[d.k], o = { name: d.k, id: `rf-${d.k}`, req: d.req && !locked(s, d), hint: d.hint?.() };
    if (locked(s, d)) return field(d.label(), (id, a) => `<input class="input ${d.type === 'code' ? 'code' : ''}" id="${id}" ${a} readonly ${d.type === 'number' || d.type === 'code' ? 'dir="ltr"' : 'dir="auto"'} value="${esc(text(d, v) || '-')}${d.unit && v !== '' ? ' ' + d.unit() : ''}">`, o);
    return d.type === 'switch' ? `<div class="field" data-field="${d.k}">${sw(d.label(), v, { a: `name="${d.k}" id="rf-${d.k}"` })}${d.hint ? `<span class="hint">${d.hint()}</span>` : ''}</div>` : field(d.label(), control(d, v), o);
  };
  /* the element of a field or block. Built at its first use, then only moved. */
  const nodeOf = (s, k) => {
    if (s.nodes.has(k)) return s.nodes.get(k); const { fields, blocks } = s.schema, box = document.createElement('div');
    if (fields[k]) { box.innerHTML = fieldHtml(s, { k, ...fields[k] }); LZ.enhance(box); } else { const n = document.createElement(blocks[k].tag || 'div'); n.dataset.block = k; if (blocks[k].cls) n.className = blocks[k].cls; box.append(n); blocks[k].draw(s, n); LZ.enhance(n); }
    const n = box.firstElementChild; s.nodes.set(k, n); return n;
  };
  const redraw = (s, k) => { const n = s.nodes.get(k); if (n) { s.schema.blocks[k].draw(s, n); LZ.enhance(n); } };
  /* puts the elements into the empty places of a template */
  const fill = (s, root) => $$('[data-slot]', root).forEach(x => { const k = x.dataset.slot, n = nodeOf(s, k); x.replaceWith(n); if (s.errors[k] || (s.schema.fields[k]?.type !== 'date' && $('[aria-invalid=true]', n))) showError(s, k); });

  /* ---------- validation: one set of rules, shown wherever the field is ---------- */
  const inputOf = (s, k) => { const n = s.nodes.get(k); return n && ($('[aria-invalid=true]', n) || $('input:not([type=file],.sr),textarea,select,button', n)); };
  const showError = (s, k) => { const n = s.nodes.get(k); if (!n?.isConnected) return; const m = s.errors[k] || ''; if (s.schema.blocks[k]) { const e = $('[data-blockerr]', n); if (e) { e.hidden = !m; e.lastElementChild.textContent = m; } s.schema.blocks[k].mark?.(s, n, m); } else { const i = $('input:not([type=hidden]),textarea,select', n); if (i) setErr(i, m); } };
  const blockErr = () => `<p class="field"><span class="err" data-blockerr role="alert" hidden>${icon('stop')}<span></span></span></p>`;
  const validate = s => {
    const before = Object.keys(s.errors); s.errors = {};
    for (const k of s.schema.order(s)) { const n = s.nodes.get(k), d = s.schema.fields[k], bad = d?.type === 'date' && n && $('input', n)?.getAttribute('aria-invalid') ? T('التاريخ غير صحيح', 'The date is not valid') : s.check(k); if (bad) s.errors[k] = bad; }
    new Set([...before, ...Object.keys(s.errors)]).forEach(k => { if (s.schema.fields[k]?.type !== 'date' || s.errors[k]) showError(s, k); }); return Object.keys(s.errors);
  };
  const summary = (s, title) => { const keys = Object.keys(s.errors); return `<div class="callout t-bad" tabindex="-1" role="alert">${icon('stop')}<div><p class="strong">${title}</p><ul>${keys.map(k => `<li><a href="#main" data-go="${k}">${s.schema.label(k)}: ${s.errors[k]}</a></li>`).join('')}</ul></div></div>`; };

  /* ---------- layout switcher ---------- */
  const switcher = s => `<div class="seg layout-switch" role="radiogroup" aria-label="${T('طريقة عرض الصفحة', 'Page layout')}">${[['classic', T('العرض الكلاسيكي: أقسام متتالية', 'Classic view: stacked sections'), 'stacked'], ['tabbed', T('عرض التبويبات: قسم واحد في كل مرة', 'Tabbed view: one section at a time'), 'tabbed']].map(([k, t, i]) => `<label data-tip="${t}"><input type="radio" name="record-layout" value="${k}" ${s.layout === k ? 'checked' : ''} aria-label="${t}">${icon(i)}</label>`).join('')}</div>`;

  /* ---------- tabs that never wrap ---------- */
  const TAB = 'rt', shownTabs = s => s.schema.tabs(s);
  const tabErrors = (s, t) => t.keys.filter(k => s.errors[k]).length;
  const tabBar = s => { const l = shownTabs(s); if (!l.some(t => t.k === s.tab)) s.tab = l[0].k; return `<div class="record-tabs" data-tabbar>${tabs(TAB, l.map(t => [t.k, `<span>${t.name}</span><span data-tabbad></span>`, , t.count]), s.tab, { label: s.schema.tabsLabel() })}<span class="record-more" data-tabmore hidden></span></div>`; };
  const markTabs = s => {
    const bar = $('[data-tabbar]', s.view); if (!bar) return; const l = shownTabs(s);
    l.forEach(t => { const n = tabErrors(s, t), b = $(`#${TAB}-t-${t.k} [data-tabbad]`, bar); if (b && b.dataset.n !== String(n)) { b.dataset.n = n; b.innerHTML = n ? `<span class="badge t-bad"><span class="sr">${T('أخطاء:', 'errors:')}</span>${nf(n)}</span>` : ''; } });
    const m = $('[data-tabmore]', bar), sum = l.map(t => t.k + tabErrors(s, t) + (t.k === s.tab)).join() + LZ.lang; if (m.dataset.sum !== sum) { m.dataset.sum = sum; const e = l.filter(t => tabErrors(s, t)).length; m.innerHTML = menuBtn(T('كل الأقسام', 'All sections'), l.map(t => ({ t: t.name + (tabErrors(s, t) ? ` <span class="badge t-bad"><span class="sr">${T('أخطاء:', 'errors:')}</span>${nf(tabErrors(s, t))}</span>` : ''), v: t.k, on: t.k === s.tab, act: 'recordtab' })), { icon: 1, i: e ? 'alert' : 'list', v: 'quiet' }); }
    const tl = $('.tabs', bar); m.hidden = tl.scrollWidth <= tl.clientWidth + 1;
  };
  /* opens a tab: builds its fields the first time, keeps every other tab as it is */
  const openTab = (s, k, focus) => {
    const t = shownTabs(s).find(t => t.k === k); if (!t) return; s.tab = k; const p = $(`#${TAB}-p-${k}`, s.view); if (!p) return;
    if (!p.childElementCount) { p.innerHTML = s.schema.panel(s, k); fill(s, p); }
    const b = $(`#${TAB}-t-${k}`, s.view); if (b.getAttribute('aria-selected') !== 'true') selectTab(b, false); if (focus) b.focus({ preventScroll: true });
    const bar = $('[data-tabbar]', s.view), stuck = bar.getBoundingClientRect().top <= ($('.top')?.offsetHeight || 0) + 1; if (stuck) scrollTo(0, scrollY + p.getBoundingClientRect().top - ($('.top')?.offsetHeight || 0) - bar.offsetHeight - 12);
    b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); try { history.replaceState({ ...history.state, recordTab: k }, ''); } catch { /* sandboxed */ } markTabs(s);
  };
  const watchTabs = s => { s.watch?.disconnect(); const tl = $('[data-tabbar] .tabs', s.view); if (!tl) return; s.watch = new ResizeObserver(() => { markTabs(s); $('[aria-selected=true]', tl)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); s.watch.observe(tl); };

  /* brings a field into view in either layout */
  const reveal = (s, k, focus = true) => {
    if (s.layout === 'tabbed') { const t = shownTabs(s).find(t => t.keys.includes(k)); if (t && (t.k !== s.tab || !$(`#${TAB}-p-${t.k}`, s.view)?.childElementCount)) openTab(s, t.k); } else { const p = s.nodes.get(k)?.closest('[role=tabpanel]'); if (p?.hidden) selectTab($(`[aria-controls="${p.id}"]`, s.view), false); }
    const i = inputOf(s, k); if (!i) return; if (focus) i.focus({ preventScroll: true }); i.scrollIntoView({ block: 'center' });
  };

  /* changes the presentation only. Values, errors, uploads and the place where the person was all stay. */
  const setLayout = (s, layout, draw) => {
    if (layout === s.layout || !LAYOUTS.includes(layout)) return; s.layout = layout; const y = s.lastField; draw();
    if (y && s.nodes.get(y)) { reveal(s, y, false); } $(`[name=record-layout][value=${layout}]`, s.view)?.focus({ preventScroll: true });
    LZ.say(layout === 'tabbed' ? T('عرض التبويبات. بقيت بياناتك كما هي.', 'Tabbed view. Your entries are unchanged.') : T('العرض الكلاسيكي. بقيت بياناتك كما هي.', 'Classic view. Your entries are unchanged.'));
  };

  /* ---------- pieces of a page ---------- */
  const mark = o => o ? badge(T('مقترح', 'Proposed'), 'info') : '';
  const section = (title, body, o = {}) => `<section class="form-section ${o.c || ''}"><header><h2>${title}</h2>${mark(o.proposed)}${o.note ? `<span class="muted small push">${o.note}</span>` : ''}</header>${body}</section>`;
  const grid = (keys, c = 'three') => `<div class="form-grid ${c}">${keys.map(k => Array.isArray(k) ? `<div class="wide">${slot(k[0])}</div>` : slot(k)).join('')}</div>`;
  const slot = k => `<div data-slot="${k}"></div>`;

  /* ---------- editable rows ----------
     cols: [key, label, type, width class]. The values are an array of plain objects in the session. */
  const rowsBlock = o => {
    const draw = (s, el) => {
      const rows = s.values[o.k] || [], lock = c => o.ro?.(s) || !s.can(c[4] || o.perm || 'edit') || c[2] === 'ro', add = o.add && !(o.ro?.(s)) && s.can(o.perm || 'edit');
      el.innerHTML = `${o.title ? `<h3>${o.title()}</h3>` : ''}${rows.length ? `<div class="scroll"><table class="edit-rows"><thead><tr>${o.cols().map(c => `<th scope="col">${c[1]}</th>`).join('')}${add ? `<th scope="col"><span class="sr">${T('إزالة', 'Remove')}</span></th>` : ''}</tr></thead><tbody>${rows.map((r, i) => `<tr>${o.cols().map(c => { const v = r[c[0]] ?? '', n = `${c[1]}، ${T('السطر', 'row')} ${nf(i + 1)}`; return `<td class="${c[3] || ''}">${c[5] ? c[5](r, i) : lock(c) ? `<bdi class="${c[2] === 'number' || c[2] === 'ltr' ? 'num' : ''}">${esc(Array.isArray(v) ? T(v[0], v[1]) : v) || '-'}</bdi>` : c[2] === 'check' ? `<input type="checkbox" class="box" data-path="${o.k}.${i}.${c[0]}" ${v ? 'checked' : ''} aria-label="${esc(n)}">` : `<input class="input" data-path="${o.k}.${i}.${c[0]}" value="${esc(v)}" ${c[2] === 'number' ? 'dir="ltr" inputmode="decimal"' : c[2] === 'ltr' ? 'dir="ltr"' : c[2] === 'ar' || c[2] === 'en' ? `lang="${c[2]}" dir="${c[2] === 'ar' ? 'rtl' : 'ltr'}"` : 'dir="auto"'} aria-label="${esc(n)}">`}</td>`; }).join('')}${add ? `<td class="tight">${ibtn('trash', T('إزالة السطر ', 'Remove row ') + nf(i + 1), { a: `data-rowdel="${i}"` })}</td>` : ''}</tr>`).join('')}</tbody>${o.foot ? `<tfoot>${o.foot(s, rows)}</tfoot>` : ''}</table></div>` : `<p class="muted">${o.none()}</p>`}${add ? `<div>${btn(o.add(), { i: 'plus', c: 'sm', a: 'data-rowadd' })}</div>` : ''}${blockErr()}`;
      if (!el.on) { el.on = 1; el.addEventListener('click', e => { const a = e.target.closest('[data-rowadd]'), d = e.target.closest('[data-rowdel]'); if (!a && !d) return; const v = [...(s.values[o.k] || [])]; if (a) v.push(o.blank()); else v.splice(+d.dataset.rowdel, 1); s.set(o.k, v); redraw(s, o.k); showError(s, o.k); const l = $$('tbody tr', el); (a ? $('input', l.at(-1)) : $('[data-rowdel]', l[Math.min(+d.dataset.rowdel, l.length - 1)] || el) || $('[data-rowadd]', el))?.focus(); }); }
    };
    return { cls: 'stack', draw, mark: (s, el, m) => { const bad = m && o.bad ? o.bad(s.values) : []; $$('[data-path]', el).forEach(i => bad.includes(i.dataset.path) ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')); } };
  };
  /* one typed value inside rows, for example "variants.3.price" */
  const setPath = (s, path, v) => { const [k, i, c] = path.split('.'), l = [...(s.values[k] || [])]; l[i] = { ...l[i], [c]: v }; s.set(k, l); };

  return { LAYOUTS, DEFAULT_LAYOUT, prefs, session, nodeOf, redraw, fill, validate, showError, summary, switcher, tabBar, markTabs, openTab, watchTabs, reveal, setLayout, section, grid, slot, mark, rowsBlock, blockErr, setPath, text, locked, inputOf, TAB };
})();
