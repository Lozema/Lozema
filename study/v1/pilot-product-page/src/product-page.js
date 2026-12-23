/* The product page of the pilot: opens a product, wires the shared form to both layouts, saves, and shows the preview controls.
   The original page stays in app.js. With the pilot switched off, the original page is what opens. */
'use strict';
(() => {
  const R = LZ.record, original = PAGES.product, VIEW_KEY = 'lozema-pilot-view', PAGE = 'product', MODULE = 'products';
  /* ---------- pilot switch and preview choices (this browser only) ---------- */
  const COMPANIES = () => [['c1', T('شركة المثال التجارية', 'Example Trading Company')], ['c2', T('شركة المثال للتجزئة', 'Example Retail Company')]], PEOPLE = [1, 2, 3, 8];
  const PV = { on: true, company: 'c1', user: 1, scope: 'full', next: 'ok', failUpload: false, slow: false };
  try { const x = JSON.parse(localStorage.getItem(VIEW_KEY)) || {}; ['on', 'company', 'user', 'scope'].forEach(k => { if (k in x) PV[k] = x[k]; }); } catch { /* storage may be off */ }
  if (LZ.frame) PV.on = false;   /* pages inside the component library keep showing the original */
  const keep = () => { try { localStorage.setItem(VIEW_KEY, JSON.stringify({ on: PV.on, company: PV.company, user: PV.user, scope: PV.scope })); } catch { /* off */ } };
  PILOT.scope = PV.scope; PILOT.view = PV;
  const who = () => `${PV.company}/u${PV.user}`, person = () => DB.users.find(u => u.id === PV.user);
  /* Simulated. The current page checks no permission. The four roles exist in the sample data, with these descriptions. */
  const RIGHTS = { admin: ['edit', 'price', 'stock', 'copy'], sales: ['edit', 'price', 'copy'], stock: ['edit', 'stock'], viewer: [] };
  const can = p => RIGHTS[person().role].includes(p);

  /* ---------- simulated server ---------- */
  const count = { load: 0, save: 0, upload: 0 }, wait = ms => new Promise(r => setTimeout(r, PV.slow ? ms * 8 : ms));
  const find = id => DB.products.find(p => p.id === +id) || PILOT.samples.find(p => p.id === +id);
  const api = PILOT.api = {
    counts: count, count: k => { count[k]++; }, failUpload: () => { const f = PV.failUpload; PV.failUpload = false; return f; }, uploadStep: () => PV.slow ? 2 : 10,
    load: async id => { count.load++; await wait(120); const p = find(id); return p ? { record: p, extra: structuredClone(PILOT.extra[p.id] || {}) } : null; },
    save: async (id, data, extra) => {
      count.save++; await wait(700); const how = PV.next; PV.next = 'ok';
      if (how === 'network') throw { kind: 'network' }; if (how === 'forbidden' || !can('edit')) throw { kind: 'forbidden' };
      if (how === 'duplicate') throw { kind: 'invalid', fields: { code: T('رفضه الخادم: الرمز مستخدم في منتج أُضيف قبل لحظات', 'Refused by the server: a product added a moment ago uses this code'), ...(PILOT.scope === 'full' ? { barcode: T('رفضه الخادم: الباركود مسجل لمنتج آخر', 'Refused by the server: another product has this barcode') } : {}) } };
      let p = id === 'new' ? null : find(id); if (p) { PILOT.first[p.id] ||= { changed: p.changed, price: p.price, stock: p.stock }; Object.assign(p, data); } else { p = { id: DB.next++, added: LZ.now.slice(0, 10), ...data }; DB.products.unshift(p); }
      PILOT.extra[p.id] = structuredClone(extra); return p;
    }
  };

  /* ---------- record to form values and back ---------- */
  const shown = v => v === '' || v == null ? '' : typeof v === 'number' ? nf(v, { useGrouping: false, maximumFractionDigits: 3 }) : v;
  const BLANK = { barcode: '', brand: null, ptype: 'goods', unit: 'pc', whole: '', disc: '', discTo: '', reserved: '0', reorder: '', lead: '', longAr: '', longEn: '', promo: '', mat: '', origin: '', warranty: '', w: '', d: '', h: '', weight: '', pweight: '', shipc: '', pl: '', pw: '', ph: '', carton: '', related: [], shop: false, inner: '', videos: [], points: [], wh: [], attrs: [], custom: [], options: {}, variants: [], media: [] };
  const CURRENT = ['ar', 'en', 'code', 'cat', 'price', 'cost', 'tax', 'stock', 'min', 'note', 'added', 'status'];
  const attrsOf = cat => (PILOT.categoryAttributes?.[cat] || []).map(name => ({ name, ar: '', en: '' }));
  const toValues = (p, x) => { const v = { ...structuredClone(BLANK), ...structuredClone(x) }; CURRENT.forEach(k => v[k] = ['price', 'cost', 'stock', 'min'].includes(k) ? shown(p[k]) : p[k] ?? ''); v.note ||= x.note || ''; if (!v.attrs.length) v.attrs = attrsOf(p.cat); for (const k of productSchema.NUM) v[k] = shown(v[k]); return v; };
  const fromValues = v => ({ data: { ar: v.ar.trim(), en: v.en.trim(), code: v.code.trim().toUpperCase(), cat: v.cat, price: toNumber(v.price), cost: toNumber(v.cost) || 0, tax: +v.tax, stock: toNumber(v.stock), min: toNumber(v.min) || 0, note: v.note, added: v.added, status: v.status, changed: LZ.now }, extra: Object.fromEntries(Object.keys(BLANK).map(k => [k, v[k]])) });
  const newRecord = () => { const cp = UI.copy; UI.copy = null; const x = cp ? structuredClone(PILOT.extra[cp.id] || {}) : {}; delete x.barcode; (x.variants || []).forEach(q => { q.sku = ''; q.bar = ''; }); return toValues({ ar: cp ? cp.ar + ' (نسخة)' : '', en: cp?.en ? cp.en + ' (copy)' : '', code: '', cat: cp?.cat || UI.lastCat || '', price: cp?.price ?? '', cost: cp?.cost ?? '', tax: 15, stock: '', min: 10, status: 'draft', note: '', added: LZ.now.slice(0, 10) }, x); };

  /* ---------- one open record ---------- */
  let S = null; const drop = () => { S?.dispose(); S = null; };
  addEventListener('hashchange', () => { if (S && (route.name !== 'product' || route.arg !== S.key)) drop(); });
  addEventListener('beforeunload', e => { if (S?.dirty()) e.preventDefault(); });
  const keepDraft = () => { if (!S) return; try { S.changed.size ? sessionStorage.setItem(DK, JSON.stringify({ id: S.key, v: { ...S.values, media: S.values.media.filter(m => !m.url.startsWith('blob:')) }, lost: S.values.media.some(m => m.url.startsWith('blob:')) })) : dropDraft(); } catch { /* off */ } };

  /* ---------- drawing ---------- */
  const notice = () => `<div class="pilot-bar no-print" role="note"><span class="badge t-info">${T('نسخة تجريبية', 'Pilot')}</span><span>${T('بيانات تجريبية. الحفظ والرفع والصلاحيات محاكاة.', 'Sample data. Saving, uploads and permissions are simulated.')}</span><span class="push">${btn(T('أدوات المعاينة', 'Preview controls'), { v: 'quiet', c: 'sm', i: 'gear', a: 'data-act="pilot"' })}</span></div>`;
  const moreItems = () => [...(S.layout === 'classic' && can('edit') ? [{ t: T('حفظ وإغلاق', 'Save and close'), i: 'check', act: 'rsaveclose' }] : []), { t: T('معاينة المنتج', 'Product preview'), i: 'eye', act: 'rpreview' }, ...(S.record ? [{ t: T('تحديث البيانات', 'Refresh'), i: 'refresh', act: 'rrefresh' }] : []), ...(S.record && can('copy') ? [{ t: T('نسخ كمنتج جديد', 'Duplicate'), i: 'copy', act: 'rcopy' }] : []), ...(S.record && can('edit') ? ['-', { t: T('محاكاة تعديل من مستخدم آخر', 'Simulate a change by someone else'), i: 'users', act: 'rclash' }, { t: T('محاكاة خطأ في الحفظ', 'Simulate a save error'), i: 'alert', act: 'rfail' }] : [])];
  const title = () => S.record ? mix(S.record.ar, S.record.en) : T('منتج جديد', 'New product'), crumbs = [[T('المنتجات', 'Products'), 'products']], comma = () => LZ.lang === 'ar' ? '،' : ',';
  const banners = () => `<div class="record-msg" data-fs></div>${can('edit') ? '' : callout('info', T('للعرض فقط', 'View only'), T('دورك يسمح بالقراءة دون تعديل.', 'Your role lets you read, not change.'))}${S.restored ? callout('info', T('استُعيدت تغييرات لم تُحفظ', 'Unsaved changes were restored'), S.lostMedia ? T('الصور الجديدة لا تُستعاد بعد تحديث المتصفح. أضفها مرة أخرى.', 'New images are not restored after a browser refresh. Add them again.') : '', btn(T('تجاهلها', 'Discard them'), { c: 'sm', a: 'data-act="rdiscard"' })) : ''}`;
  const actionBar = () => can('edit') ? `<div class="savebar"><button type="button" class="btn main" data-save aria-keyshortcuts="Control+S Meta+S">${S.record ? T('حفظ التغييرات', 'Save changes') : T('حفظ المنتج', 'Save product')}</button>${S.layout === 'tabbed' ? btn(T('حفظ وإغلاق', 'Save and close'), { a: 'data-saveclose' }) : ''}${S.record ? '' : btn(T('حفظ وإضافة آخر', 'Save and add another'), { a: 'data-again' })}<a class="btn quiet" href="#products">${T('إلغاء', 'Cancel')}</a><span class="muted small hide-s">${T('للحفظ', 'To save')} <kbd>${keyHint('S')}</kbd></span><span class="push small" data-state role="status"></span></div>` : '';
  const classic = () => {
    const isNew = !S.record, n = isNew ? 0 : S.schema.tabs(S).find(t => t.k === 'log').count;
    const TB = [['data', T('البيانات', 'Details')], ['hist', T('السجل', 'History')], ['ord', T('الطلبات', 'Orders'), , n]];
    return head(title(), isNew ? T('الحقول المطلوبة محددة. تُحفظ المسودة في هذا التبويب.', 'Required fields are marked. A draft is kept in this tab.') : `<bdi class="ltr code">${S.record.code}</bdi>${comma()} ${T('آخر تعديل', 'last changed')} ${ago(S.record.changed)}`, R.switcher(S) + menuBtn(T('إجراءات أخرى', 'More actions'), moreItems()), crumbs)
      + `${isNew ? '' : tabs('pt', TB, 'data', { label: T('أقسام المنتج', 'Product sections') })}<div role="${isNew ? 'group' : 'tabpanel'}" id="pt-p-data" aria-label="${T('البيانات', 'Details')}"><form novalidate class="stack lg" id="pf">${banners()}${S.schema.classicForm()}${actionBar()}</form></div>${isNew ? '' : `<div role="tabpanel" id="pt-p-hist" aria-labelledby="pt-t-hist" tabindex="0" hidden>${card('', (PILOT.scope === 'full' ? `<div class="mb-4">${R.slot('facts')}</div>` : '') + R.slot('hist'))}</div><div role="tabpanel" id="pt-p-ord" aria-labelledby="pt-t-ord" tabindex="0" hidden>${card('', R.slot('ords'))}</div>`}`;
  };
  const headFacts = () => { const r = S.record, v = S.base, f = PILOT.scope === 'full', list = r ? [[T('الرمز', 'SKU'), `<bdi class="ltr code">${esc(r.code)}</bdi>`], f && v.barcode && [T('الباركود', 'Barcode'), `<bdi class="ltr code">${esc(v.barcode)}</bdi>`], [T('الرقم', 'ID'), num(r.id, { useGrouping: false })], f && v.brand && [T('العلامة', 'Brand'), `<bdi>${esc(R.text(S.schema.fields.brand, v.brand))}</bdi>`], [T('الفئة', 'Category'), `<bdi>${esc(catName(r.cat))}</bdi>`], [T('آخر تعديل', 'Changed'), ago(r.changed)]] : []; return list.filter(Boolean).map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join(''); };
  const thumb = () => { const m = S.values.media[0]; return m ? `<img src="${m.url}" alt="">` : icon('box'); };
  const tabbed = () => `<nav class="crumbs" aria-label="${T('مسار الصفحة', 'Breadcrumb')}"><ol>${crumbs.map(([t, h]) => `<li><a href="#${h}">${t}</a>${icon('next')}</li>`).join('')}<li aria-current="page">${title()}</li></ol></nav><form novalidate class="record" id="pf">
    <header class="record-head"><span class="record-thumb" data-thumb>${thumb()}</span><div><div class="record-title"><h1>${title()}</h1>${S.record ? stBadge(STATUS(), S.record.status) : ''}<span data-flag></span></div>${S.record ? `<dl class="record-facts">${headFacts()}</dl>` : `<p class="muted small">${T('الحقول المطلوبة محددة. تُحفظ المسودة في هذا التبويب.', 'Required fields are marked. A draft is kept in this tab.')}</p>`}</div><div class="record-acts row">${R.switcher(S)}${S.record ? ibtn('refresh', T('تحديث البيانات', 'Refresh'), { v: '', a: 'data-act="rrefresh"' }) : ''}${ibtn('eye', T('معاينة المنتج', 'Product preview'), { v: '', a: 'data-act="rpreview"' })}${menuBtn(T('إجراءات أخرى', 'More actions'), moreItems().filter(x => !['rpreview', 'rrefresh'].includes(x.act)), { icon: 1, i: 'more' })}</div></header>
    ${R.tabBar(S)}<div class="stack mt-3" data-banners>${banners()}</div><div class="record-panels">${S.schema.tabs(S).map(t => `<div role="tabpanel" id="${R.TAB}-p-${t.k}" aria-labelledby="${R.TAB}-t-${t.k}" tabindex="0" ${t.k === S.tab ? '' : 'hidden'}></div>`).join('')}</div>${actionBar()}</form>`;
  /* builds the template of the chosen layout and moves the existing elements into it */
  const draw = () => {
    const v = S.view, fs = S.summaryOpen ? $('[data-fs]', v)?.innerHTML : ''; S.watch?.disconnect(); $$('.pop:popover-open', v).forEach(p => p.combo ? p.hidePopover() : closePop(p));
    const next = document.createDocumentFragment(), box = document.createElement('div'); box.innerHTML = notice() + (S.layout === 'tabbed' ? tabbed() : classic()); next.append(...box.childNodes); const old = [...v.childNodes]; v.append(next);
    if (S.layout === 'tabbed') { R.openTab(S, S.tab); R.watchTabs(S); } else R.fill(S, v); old.forEach(n => n.remove()); if (fs) $('[data-fs]', v).innerHTML = fs; LZ.enhance(v); live();
  };
  /* what follows from the values, after every change */
  const live = k => {
    const v = S.view, note = S.values.note || '', c = $('[data-count]', S.nodes.get('note') || v); if (c) c.textContent = T(`${nf(note.length)} من ${nf(300)} حرف`, `${note.length} of 300 characters`);
    if (!k || ['price', 'cost', 'tax', 'disc'].includes(k)) R.redraw(S, 'summary'); if (!k || ['pl', 'pw', 'ph', 'carton'].includes(k)) R.redraw(S, 'cbm');
    if (!k || k === 'wh' || k === 'stock') { const w = $('[data-whsum]', S.nodes.get('wh') || document.createElement('i')); if (w) w.innerHTML = S.schema.whText(S, S.values.wh); }
    if (!k || k === 'media') { const t = $('[data-thumb]', v), u = S.values.media[0]?.url || ''; if (t && (t.dataset.u ?? null) !== u) { t.dataset.u = u; t.innerHTML = thumb(); } }
    const d = S.dirty(), up = S.uploads.filter(u => u.state === 'up').length, st = $('[data-state]', v), txt = S.saving ? '' : up ? `<span class="row"><span class="spin"></span>${T(`يُرفع: ${nf(up)}`, `Uploading: ${up}`)}</span>` : d ? `<span class="row">${icon('edit')}${T('تغييرات غير محفوظة', 'Unsaved changes')}</span>` : ''; if (st && st.dataset.t !== txt) { st.dataset.t = txt; st.innerHTML = txt; }
    const f = $('[data-flag]', v); if (f) { const h = d ? badge(T('غير محفوظ', 'Unsaved'), 'warn', 'edit') : ''; if (f.dataset.t !== h) { f.dataset.t = h; f.innerHTML = h; } }
    R.markTabs(S); if (S.summaryOpen && !Object.keys(S.errors).length) { S.summaryOpen = false; const s = $('[data-fs]', v); if (s) s.innerHTML = ''; }
  };
  const skeleton = v => { v.innerHTML = `${notice()}<div class="stack" aria-busy="true"><span class="sr" role="status">${T('يُحمّل المنتج', 'Loading the product')}</span><div class="card pad stack lg">${Array.from({ length: 8 }, () => '<span class="skel"></span>').join('')}</div></div>`; };

  /* ---------- events: one set for both layouts ---------- */
  const simple = k => ['text', 'code', 'number', 'area'].includes(S.schema.fields[k]?.type);
  const wire = v => {
    v.addEventListener('input', e => { const t = e.target, k = t.closest('[data-field]')?.dataset.field; if (t.dataset.path && t.type !== 'checkbox') R.setPath(S, t.dataset.path, t.value); else if (simple(k)) S.set(k, t.value); });
    v.addEventListener('change', e => { const t = e.target, k = t.closest('[data-field]')?.dataset.field; if (t.name === 'record-layout') { const kept = R.prefs.set(who(), PAGE, t.value); if (!kept) LZ.say(T('تعذر حفظ الاختيار في هذا المتصفح', 'The choice could not be stored in this browser')); R.setLayout(S, t.value, draw); return; } if (t.dataset.path && t.type === 'checkbox') { R.setPath(S, t.dataset.path, t.checked); if (t.dataset.path.startsWith('variants')) R.redraw(S, 'variants'), $(`[data-path="${t.dataset.path}"]`, S.nodes.get('variants'))?.focus(); } else if (t.name === 'status') S.set('status', t.value); else if (S.schema.fields[k]?.type === 'select') S.set(k, k === 'tax' ? +t.value : t.value); else if (S.schema.fields[k]?.type === 'switch') S.set(k, t.checked); });
    v.addEventListener('combochange', e => { const k = e.target.closest('[data-field]')?.dataset.field; if (!S.schema.fields[k]) return; S.set(k, e.detail); if (k === 'cat' && !S.values.attrs.some(a => a.ar || a.en)) { S.set('attrs', attrsOf(e.detail)); R.redraw(S, 'attrs'); } });
    v.addEventListener('datechange', e => { const k = e.target.closest('[data-field]')?.dataset.field; if (S.schema.fields[k]) S.set(k, e.detail); });
    v.addEventListener('focusin', e => { const k = e.target.closest('[data-field]')?.dataset.field || e.target.closest('[data-block]')?.dataset.block; if (k) S.lastField = k; });
    /* a rule speaks when the person leaves the field, as on the current page */
    v.addEventListener('focusout', e => { const k = e.target.closest('[data-field]')?.dataset.field; if (!k || !simple(k) || e.relatedTarget?.closest('.savebar') || !e.target.isConnected || !(e.target.value || S.errors[k])) return; const m = S.check(k); if (m) S.errors[k] = m; else delete S.errors[k]; R.showError(S, k); live('-'); });
    v.addEventListener('focusout', e => { const p = e.target.dataset?.path, k = p?.split('.')[0]; if (!k || !e.target.isConnected || !(S.schema.rules[k])) return; const m = S.check(k); if (m) S.errors[k] = m; else delete S.errors[k]; R.showError(S, k); live('-'); });
    v.addEventListener('submit', e => { e.preventDefault(); if (!e.target.closest('dialog')) save(''); });
    v.addEventListener('click', e => { const g = e.target.closest('[data-go]'), b = e.target.closest('[data-save],[data-saveclose],[data-again]'); if (g) { e.preventDefault(); R.reveal(S, g.dataset.go); } else if (b) save(b.dataset.again != null ? 'again' : b.dataset.saveclose != null ? 'close' : '', b); });
    v.addEventListener('tabchange', e => { const t = e.target.closest('[data-tabbar]'); if (t && e.detail !== S.tab) R.openTab(S, e.detail); });
  };

  /* ---------- save ---------- */
  const say = (html, focus) => { S.summaryOpen = !!html; const s = $('[data-fs]', S.view); s.innerHTML = html; if (html && focus) s.firstElementChild.focus(); };
  const refuse = titleText => { const first = Object.keys(S.errors)[0]; say(R.summary(S, titleText), S.layout === 'classic'); if (S.layout === 'classic') $('#pt-p-data', S.view)?.hidden && selectTab($('#pt-t-data', S.view), false); R.markTabs(S); if (S.layout === 'tabbed') R.reveal(S, first); };
  const changesFor = (o, n) => S.schema.order(S).filter(k => S.changed.has(k) && S.schema.fields[k]).slice(0, 6).map(k => [PV.user - 1, LZ.now, () => T('غيّر: ', 'changed: ') + S0label(k), [String(R.text(S0(k), o[k]) ?? ''), String(R.text(S0(k), n[k]) ?? '')]]), S0 = k => productSchema.fields[k], S0label = k => productSchema.label(k);
  const save = async (mode, b = $('[data-save]', S.view)) => {
    if (S.saving || !can('edit')) return; if (S.layout === 'classic' && $('#pt-p-data', S.view)?.hidden) selectTab($('#pt-t-data', S.view), false);
    if (R.validate(S).length) return refuse(T('لم يُحفظ المنتج. صحّح التالي:', 'The product was not saved. Fix these:'));
    say(''); const s = S; s.saving = true; $$('.savebar .btn', s.view).forEach(x => { x.setAttribute('aria-disabled', 'true'); }); b?.setAttribute('aria-busy', 'true'); b?.insertAdjacentHTML('afterbegin', '<span class="spin"></span>'); LZ.say(T('جارٍ الحفظ', 'Saving')); live('-');
    const done = () => { s.saving = false; $$('.savebar .btn', s.view).forEach(x => { x.removeAttribute('aria-disabled'); x.removeAttribute('aria-busy'); $('.spin', x)?.remove(); }); };
    const sent = structuredClone(s.values), { data, extra } = fromValues(sent), before = structuredClone(s.base);
    try {
      const p = await api.save(s.key, data, extra); if (s.dead) return; const news = s.record ? changesFor(before, sent) : []; PILOT.history[p.id] = [...news, ...(PILOT.history[p.id] || [])]; UI.lastCat = data.cat;
      /* what was typed while the save was running stays, and stays unsaved */
      const later = Object.keys(s.values).filter(k => JSON.stringify(s.values[k]) !== JSON.stringify(sent[k])); done(); s.record &&= p; s.base = toValues(p, extra); later.length ? 0 : s.values = structuredClone(s.base); s.changed = new Set(later); s.errors = {}; s.restored = false; dropDraft(); if (later.length) keepDraft();
      LZ.toast(T('حُفظ المنتج في هذه المعاينة', 'The product was saved in this preview'), 'ok', mode === 'again' || s.record ? null : [T('فتح', 'Open'), () => go('product-' + p.id)]);
      if (mode === 'again') { drop(); render(true); setTimeout(() => $('[name=ar]')?.focus(), 200); return; } if (mode === 'close' || !s.record) { s.changed.clear(); go('products'); return; }
      if (!later.length) s.nodes.clear(); R.redraw(s, 'hist'); draw(); $('[data-save]', s.view)?.focus({ preventScroll: true });
    } catch (x) {
      if (!x.kind) { done(); throw x; } if (s.dead) return; done(); live('-');
      if (x.kind === 'invalid') { s.errors = x.fields; Object.keys(x.fields).forEach(k => R.showError(s, k)); return refuse(T('رفض الخادم الحفظ. صحّح التالي:', 'The server refused to save. Fix these:')); }
      say(x.kind === 'network' ? callout('bad', T('تعذر الحفظ بسبب انقطاع الاتصال', 'Saving failed because the connection was lost'), T('بقيت بياناتك في النموذج. حاول مرة أخرى.', 'Your data is still in the form. Try again.'), btn(T('إعادة المحاولة', 'Try again'), { c: 'sm', a: 'data-save' }), 'alert') : callout('bad', T('ليست لديك صلاحية لحفظ هذا المنتج', 'You do not have permission to save this product'), T('ربما تغيّرت صلاحياتك. بقيت بياناتك في النموذج.', 'Your access may have changed. Your data is still in the form.'), '', 'alert')); S.summaryOpen = false;
      $('[data-fs]', s.view).scrollIntoView({ block: 'center' });
    }
  };

  /* ---------- the page ---------- */
  const open = async (v, arg) => {
    const isNew = arg === 'new'; let got = null; if (!isNew) { skeleton(v); got = await api.load(arg); if (!v.isConnected || route.arg !== arg) return; if (!got) { v.innerHTML = ''; PAGES.missing(v, T('هذا المنتج غير موجود أو حُذف.', 'This product does not exist or was deleted.')); return; } }
    let values = isNew ? newRecord() : toValues(got.record, got.extra), dr = readDraft(); if (dr && dr.id !== arg) dr = null;
    S = R.session(arg, productSchema, values, { record: got?.record || null, can, layout: R.prefs.get(who(), PAGE, MODULE), tab: history.state?.recordTab || 'basic', onChange: k => { live(k); keepDraft(); } });
    if (dr) { S.restored = true; S.lostMedia = dr.lost; for (const k in S.values) if (dr.v[k] !== undefined && JSON.stringify(dr.v[k]) !== JSON.stringify(S.values[k])) { S.values[k] = dr.v[k]; S.changed.add(k); } }
    show(v); const h = $('h1', v); document.title = h.textContent + ' | Lozema'; if (document.activeElement === document.body) { h.tabIndex = -1; h.classList.add('title-focus'); h.focus({ preventScroll: true }); }
  };
  const show = v => { S.view = v; wire(v); draw(); dirty = () => !!S?.dirty(); };
  PAGES.product = (v, arg) => {
    if (!PV.on) { drop(); return original(v, arg); }
    if (S && S.key === arg && !S.dead) { S.nodes.clear(); show(v); return; }   /* language, theme or width changed: same session, new texts */
    drop(); open(v, arg);
  };

  /* ---------- actions ---------- */
  const reload = async () => { const v = S.view, t = S.tab; dropDraft(); drop(); try { history.replaceState({ ...history.state, recordTab: t }, ''); } catch { /* sandboxed */ } dirty = null; await open(v.isConnected ? cleanView() : view(), route.arg); LZ.say(T('حُدّثت البيانات', 'The data was refreshed')); };
  const cleanView = () => { const n = Object.assign(document.createElement('div'), { className: 'view' }); view().replaceWith(n); return n; };
  const lose = async () => !S.dirty() || await LZ.ask({ title: T('لديك تغييرات غير محفوظة', 'You have unsaved changes'), text: T('إذا تابعت فلن تُحفظ التغييرات.', 'If you continue, your changes will not be saved.'), yes: T('تجاهل التغييرات', 'Discard changes'), no: T('متابعة التحرير', 'Keep editing') });
  const preview = () => { const v = S.values, c = S.schema.calc(v), m = v.media[0], n = LZ.lang === 'ar' ? v.ar : v.en || v.ar, full = PILOT.scope === 'full'; LZ.dialog({ title: T('معاينة المنتج', 'Product preview'), side: true, light: true, body: `<div class="stack lg">${S.dirty() ? callout('info', T('تشمل تغييراتك غير المحفوظة', 'Includes your unsaved changes'), '') : ''}${m ? `<img class="media-lead" src="${m.url}" alt="${esc(n)}">` : empty('image', T('لا صورة', 'No image'), T('أضف صورة رئيسية.', 'Add a main image.'))}<h3 class="title-text"><bdi>${esc(n) || '-'}</bdi></h3><div class="row">${c.off ? `<del>${money(c.pr * (1 + v.tax / 100))}</del>` : ''}<strong class="figure">${money(c.total)}</strong><span class="muted small">${T('شامل الضريبة', 'tax included')}</span></div>${v.note ? `<p><bdi>${esc(v.note)}</bdi></p>` : ''}${full && v.points.length ? `<ul class="list">${v.points.map(p => `<li>${icon('check')}<bdi>${esc(T(p.ar, p.en) || p.ar || p.en)}</bdi></li>`).join('')}</ul>` : ''}</div>`, foot: btn(T('إغلاق', 'Close'), { a: 'data-close=""' }) }); };
  PILOT.quickCategory = el => LZ.dialog({ title: T('إضافة فئة', 'Add category'), w: 420, body: field(T('اسم الفئة', 'Category name'), input({ a: 'data-n autofocus' }), { req: 1, id: 'qc' }), foot: btn(T('إضافة', 'Add'), { v: 'main', a: 'data-ok' }) + btn(T('إلغاء', 'Cancel'), { a: 'data-close=""' }), onOpen: d => { $('[data-ok]', d).onclick = () => { const i = $('[data-n]', d), t = i.value.trim(); if (!t) { setErr(i, T('أدخل اسم الفئة', 'Enter the category name')); i.focus(); return; } const id = 'c' + DB.next; DB.cats.push({ id, ar: t, en: t, items: [] }); LZ.combos[el.dataset.combo].items.push([id, t]); d.shut('ok'); el.set(id); }; } });
  /* fills wrong values into sections that are not open, then tries to save */
  const plant = () => { const f = PILOT.scope === 'full'; [['price', 'abc'], ['stock', '2.5'], ...(f ? [['barcode', '12AB'], ['videos', [...S.values.videos, { title: T('عرض المنتج', 'Product tour'), url: 'example' }]], ['pweight', '-3']] : [])].forEach(([k, x]) => S.set(k, x)); ['price', 'stock', 'barcode', 'pweight'].forEach(k => { const i = $('input', S.nodes.get(k) || document.createElement('i')); if (i) i.value = S.values[k]; }); if (f) R.redraw(S, 'videos'); save(''); };
  const controls = () => { const L = (id, t) => `<li><a class="grow" href="#product-${id}" data-close="x" ${route.arg === String(id) ? 'aria-current="page"' : ''}>${t}</a></li>`;
    LZ.dialog({ title: T('أدوات المعاينة', 'Preview controls'), side: true, light: true, body: `<div class="stack lg"><section class="stack sm"><h3>${T('المنتج', 'Product')}</h3><ul class="list">${L(1, T('منتج كامل بصور وأنواع', 'Complete product with images and variations'))}${L(9001, T('بيانات كثيرة: 60 نوعًا و24 صورة', 'A lot of data: 60 variations, 24 images'))}${L(9002, T('منتج شبه فارغ', 'Nearly empty product'))}${L(3, T('منتج بالحقول الحالية وحدها', 'Product with the current fields only'))}${L('new', T('منتج جديد', 'New product'))}</ul></section>
      <fieldset class="stack sm"><legend>${T('الحقول المعروضة', 'Fields shown')}</legend>${check(T('الحالية والمقترحة', 'Current and proposed'), { type: 'radio', name: 'pv-scope', value: 'full', on: PV.scope === 'full' })}${check(T('الحالية فقط', 'Current only'), { type: 'radio', name: 'pv-scope', value: 'current', on: PV.scope === 'current' })}<p class="muted small">${T('الأقسام المقترحة محاكاة ولا توجد في قاعدة بيانات.', 'Proposed sections are simulated. No database has them.')}</p></fieldset>
      ${field(T('الشركة', 'Company'), select(COMPANIES(), PV.company, { a: 'data-pv="company"' }))}${field(T('المستخدم', 'Person'), select(PEOPLE.map(i => { const u = DB.users.find(u => u.id === i); return [i, (LZ.lang === 'ar' ? u.name : u.en) + ' (' + ROLES()[u.role][0] + ')']; }), PV.user, { a: 'data-pv="user"' }), { hint: T('لكل شخص في كل شركة طريقة عرض محفوظة.', 'Each person in each company has a remembered layout.') })}
      ${field(T('نتيجة الحفظ التالي', 'Result of the next save'), select([['ok', T('ينجح', 'Succeeds')], ['network', T('ينقطع الاتصال', 'Connection lost')], ['duplicate', T('يرفضه الخادم لقيمة مكررة', 'Server refuses a duplicate')], ['forbidden', T('لا صلاحية', 'No permission')]], PV.next, { a: 'data-pv="next"' }))}<div class="stack sm">${sw(T('أفشل رفع الصورة التالية', 'Fail the next image upload'), PV.failUpload, { a: 'data-pv="failUpload"' })}${sw(T('اتصال بطيء', 'Slow connection'), PV.slow, { a: 'data-pv="slow"' })}</div>
      ${S && can('edit') ? btn(T('جرّب أخطاء في أقسام مغلقة', 'Try errors in closed sections'), { i: 'alert', a: 'data-close="plant"' }) : ''}
      <dl class="kv"><dt>${T('طلبات التحميل', 'Load requests')}</dt><dd>${num(count.load)}</dd><dt>${T('طلبات الحفظ', 'Save requests')}</dt><dd>${num(count.save)}</dd><dt>${T('عمليات الرفع', 'Uploads')}</dt><dd>${num(count.upload)}</dd></dl>
      <section class="stack sm"><h3>${T('إيقاف التجربة', 'Switch the pilot off')}</h3><p class="muted small">${T('تعود صفحة المنتج السابقة كما كانت. تجد زر العودة أسفلها.', 'The previous product page comes back as it was. A button below it returns here.')}</p>${btn(T('عرض الصفحة السابقة', 'Show the previous page'), { a: 'data-close="off"' })}</section></div>`, foot: btn(T('تم', 'Done'), { v: 'main', a: 'data-close="ok"' }),
      onOpen: d => { const was = who(); d.addEventListener('change', e => { const t = e.target, k = t.dataset.pv || (t.name === 'pv-scope' ? 'scope' : ''); if (!k) return; PV[k] = t.type === 'checkbox' ? t.checked : k === 'user' ? +t.value : t.value; keep(); if (k === 'scope') { PILOT.scope = PV.scope; again(); } if ((k === 'user' || k === 'company') && who() !== was) { S && (S.layout = R.prefs.get(who(), PAGE, MODULE)); again(); } }); }
    }).then(x => { if (x === 'plant') plant(); if (x === 'off') toggle(false); }); };
  const again = () => { if (S) { S.errors = {}; S.summaryOpen = false; S.nodes.clear(); draw(); } };
  const toggle = async on => { if (S && !await lose()) return; dropDraft(); drop(); dirty = null; PV.on = on; keep(); render(true); };
  /* with the pilot off, one small button on the original page brings it back. It is outside the page content. */
  const back = () => { let b = $('#pilot-back'); const need = !PV.on && !LZ.frame && route.name === 'product'; if (!need) return b?.remove(); if (!b) { b = document.createElement('div'); b.id = 'pilot-back'; b.className = 'pilot-bar no-print'; } b.innerHTML = btn(T('تشغيل النسخة التجريبية', 'Switch the pilot on'), { c: 'sm', i: 'tabbed', a: 'data-act="pilotOn"' }); main().append(b); };
  addEventListener('hashchange', () => setTimeout(back)); addEventListener('load', () => setTimeout(back)); PILOT.toggle = async on => { await toggle(on); back(); };
  Object.assign(LZ.actions, {
    pilot: controls, pilotOn: () => PILOT.toggle(true), recordtab: b => { closePop(b.closest('.pop')); R.openTab(S, b.dataset.v, true); }, media: b => { const [a, id] = b.dataset.v.split('|'); closePop(b.closest('.pop')); S.schema.blocks.media.act(S, a, id); },
    rsaveclose: () => save('close'), rpreview: preview, rrefresh: async () => { if (await lose()) reload(); }, rcopy: () => { const c = S.record; go('product-new'); UI.copy = c; }, rdiscard: () => reload(), rfail: () => { PV.next = 'network'; LZ.toast(T('ستفشل محاولة الحفظ التالية', 'The next save will fail'), 'info'); },
    rclash: () => { const cur = S.record; LZ.dialog({ title: T('غيّر شخص آخر هذا المنتج', 'Someone else changed this product'), w: 520, body: `<p><bdi>${esc(DB.users[2].name)}</bdi> ${T('حفظ تغييرًا قبل دقيقتين.', 'saved a change two minutes ago.')}</p><table><thead><tr><th scope="col">${T('الحقل', 'Field')}</th><th scope="col">${T('قيمته الآن', 'Saved now')}</th><th scope="col">${T('قيمتك', 'Yours')}</th></tr></thead><tbody><tr><th scope="row">${T('الكمية', 'Quantity')}</th><td>${num(cur.stock + 5)}</td><td>${num(cur.stock)}</td></tr></tbody></table>`, foot: btn(T('تحميل النسخة الجديدة', 'Load the new version'), { v: 'main', a: 'data-close="new"' }) + btn(T('متابعة بنسختي', 'Keep mine'), { a: 'data-close="mine"' }) }).then(x => { if (x === 'new') { cur.stock += 5; reload(); } }); }
  });
  PILOT.session = () => S;
})();
