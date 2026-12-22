/* The product record: every field, rule, section and layout, defined once.
   origin "current" = exists on the product page today. origin "proposed" = simulated for this pilot, no database field exists. */
'use strict';
const PILOT = {
  scope: 'full',
  /* simulated extra values, by product id. Kept apart from the shared sample data, so no other page changes. */
  extra: {}, history: {}, first: {}, samples: []
};
const productSchema = (() => {
  const R = LZ.record, { section, grid, slot } = R, sar = () => T('ر.س', 'SAR'), cm = () => T('سم', 'cm'), kg = () => T('كجم', 'kg');
  const BRANDS = () => [['wathba', T('وثبة', 'Wathba'), 'Wathba وثبة'], ['rukn', T('ركن العمل', 'Work Corner'), 'Work Corner ركن'], ['noor', T('نور', 'Noor'), 'Noor نور'], ['none', T('بلا علامة', 'No brand'), '']];
  const TYPES = () => [['goods', T('بضاعة مخزنة', 'Stocked goods')], ['kit', T('طقم مجمّع', 'Kit')], ['service', T('خدمة', 'Service')]], UNITS = () => [['pc', T('قطعة', 'Piece')], ['box', T('علبة', 'Box')], ['set', T('طقم', 'Set')], ['roll', T('لفة', 'Roll')]];
  const ORIGINS = () => [['', T('غير محدد', 'Not set')], ['sa', T('السعودية', 'Saudi Arabia')], ['eg', T('مصر', 'Egypt')], ['tr', T('تركيا', 'Türkiye')], ['cn', T('الصين', 'China')], ['de', T('ألمانيا', 'Germany')]];
  const SHIP = () => [['', T('غير محدد', 'Not set')], ['std', T('عادي', 'Standard')], ['bulky', T('كبير الحجم', 'Bulky')], ['frag', T('قابل للكسر', 'Fragile')]];

  /* ---------- fields ---------- */
  const current = {
    ar: { type: 'text', lang: 'ar', req: 1, label: () => T('الاسم بالعربية', 'Name in Arabic') },
    en: { type: 'text', lang: 'en', label: () => T('الاسم بالإنجليزية', 'Name in English'), hint: () => T('إذا تُرك فارغًا يظهر الاسم العربي.', 'If empty, the Arabic name is shown.') },
    code: { type: 'code', max: 12, req: 1, label: () => T('رمز المنتج', 'Product code'), hint: () => T('مثال: FU-1007. لا يتكرر.', 'Example: FU-1007. Must be unique.') },
    cat: { type: 'combo', req: 1, label: () => T('الفئة', 'Category'), items: () => DB.cats.map(c => [c.id, T(c.ar, c.en), T(c.en, c.ar)]), create: () => T('إضافة فئة', 'Add category'), onCreate: el => PILOT.quickCategory(el) },
    price: { type: 'number', unit: sar, req: 1, perm: 'price', label: () => T('سعر البيع قبل الضريبة', 'Sale price before tax'), short: () => T('سعر البيع', 'Sale price') },
    cost: { type: 'number', unit: sar, perm: 'price', label: () => T('التكلفة', 'Cost') },
    tax: { type: 'select', perm: 'price', label: () => T('الضريبة', 'Tax'), items: () => [[15, nf(.15, { style: 'percent' })], [0, T('معفى', 'Exempt')]] },
    stock: { type: 'number', req: 1, perm: 'stock', label: () => T('الكمية الحالية', 'Quantity in stock'), short: () => T('الكمية', 'Quantity') },
    min: { type: 'number', perm: 'stock', label: () => T('الحد الأدنى للتنبيه', 'Low-stock limit'), short: () => T('الحد الأدنى', 'Low-stock limit'), hint: () => T('يصل تنبيه عندما تقل الكمية عنه.', 'You get an alert when stock falls below it.') },
    added: { type: 'date', label: () => T('متاح منذ', 'Available since') },
    note: { type: 'area', max: 300, label: () => T('وصف قصير', 'Short description'), hint: () => '<span data-count></span>' }
  };
  const proposed = {
    barcode: { type: 'code', max: 14, label: () => T('الباركود', 'Barcode'), hint: () => T('8 أو 12 أو 13 أو 14 رقمًا.', '8, 12, 13 or 14 digits.') },
    brand: { type: 'combo', items: BRANDS, label: () => T('العلامة التجارية', 'Brand') },
    ptype: { type: 'select', items: TYPES, label: () => T('نوع المنتج', 'Product type') },
    unit: { type: 'select', items: UNITS, label: () => T('وحدة القياس', 'Unit of measurement') },
    whole: { type: 'number', unit: sar, perm: 'price', label: () => T('سعر الجملة', 'Wholesale price') },
    disc: { type: 'number', unit: () => '%', perm: 'price', label: () => T('الخصم', 'Discount') },
    discTo: { type: 'date', perm: 'price', label: () => T('ينتهي الخصم في', 'Discount ends on') },
    currency: { type: 'text', ro: 1, value: () => T('ريال سعودي (SAR)', 'Saudi riyal (SAR)'), label: () => T('العملة', 'Currency') },
    reserved: { type: 'number', ro: 1, label: () => T('محجوز لطلبات مفتوحة', 'Reserved for open orders') },
    reorder: { type: 'number', perm: 'stock', label: () => T('كمية إعادة الطلب', 'Reorder quantity') },
    lead: { type: 'number', perm: 'stock', unit: () => T('يوم', 'days'), label: () => T('مدة التوريد', 'Supply time') },
    longAr: { type: 'area', lang: 'ar', rows: 7, label: () => T('الوصف الكامل بالعربية', 'Full description in Arabic') },
    longEn: { type: 'area', lang: 'en', rows: 7, label: () => T('الوصف الكامل بالإنجليزية', 'Full description in English') },
    promo: { type: 'area', rows: 2, max: 200, label: () => T('نص تسويقي للعروض', 'Marketing text for offers') },
    mat: { type: 'text', label: () => T('المواد', 'Materials') },
    origin: { type: 'select', items: ORIGINS, label: () => T('بلد المنشأ', 'Country of origin') },
    warranty: { type: 'number', unit: () => T('شهر', 'months'), label: () => T('الضمان', 'Warranty') },
    w: { type: 'number', unit: cm, label: () => T('العرض', 'Width') }, d: { type: 'number', unit: cm, label: () => T('العمق', 'Depth') }, h: { type: 'number', unit: cm, label: () => T('الارتفاع', 'Height') },
    weight: { type: 'number', unit: kg, label: () => T('وزن المنتج', 'Product weight') }, pweight: { type: 'number', unit: kg, label: () => T('الوزن مع التغليف', 'Package weight') }, shipc: { type: 'select', items: SHIP, label: () => T('فئة الشحن', 'Shipping class') },
    pl: { type: 'number', unit: cm, label: () => T('طول الطرد', 'Package length') }, pw: { type: 'number', unit: cm, label: () => T('عرض الطرد', 'Package width') }, ph: { type: 'number', unit: cm, label: () => T('ارتفاع الطرد', 'Package height') },
    carton: { type: 'number', label: () => T('القطع في الكرتون', 'Pieces per carton') },
    related: { type: 'combo', multi: 1, items: () => DB.products.map(p => [p.id, pname(p), p.code]), label: () => T('منتجات مرتبطة', 'Related products') },
    shop: { type: 'switch', label: () => T('إظهار المنتج في المتجر الإلكتروني', 'Show the product in the online shop') },
    inner: { type: 'area', rows: 2, label: () => T('ملاحظات داخلية', 'Internal notes'), hint: () => T('لا يراها العميل.', 'Customers do not see them.') }
  };
  for (const k in current) current[k].origin = 'current'; for (const k in proposed) proposed[k].origin = 'proposed';
  const fields = { ...current, ...proposed }, NUM = Object.keys(fields).filter(k => fields[k].type === 'number');

  /* ---------- blocks: parts that are more than one field ---------- */
  const calc = v => { const pr = toNumber(v.price) || 0, co = toNumber(v.cost) || 0, off = PILOT.scope === 'full' ? Math.min(100, Math.max(0, toNumber(v.disc || '') || 0)) : 0, net = pr * (1 - off / 100), tx = net * v.tax / 100; return { pr, co, off, net, tx, total: net + tx }; };
  const cbm = v => { const [l, w, h] = ['pl', 'pw', 'ph'].map(k => toNumber(v[k] || '')); return l > 0 && w > 0 && h > 0 ? l * w * h / 1e6 : null; };
  const AX = () => ({ color: T('اللون', 'Color'), size: T('المقاس', 'Size') });
  const variantKey = (c, z) => c + '|' + z, axis = (v, k) => v.options?.[k] || [];
  const buildVariants = v => { const old = Object.fromEntries((v.variants || []).map(x => [variantKey(x.color, x.size), x])), cs = axis(v, 'color'), zs = axis(v, 'size'); if (!cs.length && !zs.length) return []; return (cs.length ? cs : ['']).flatMap(c => (zs.length ? zs : ['']).map(z => old[variantKey(c, z)] || { color: c, size: z, sku: '', bar: '', price: v.price, stock: '0', on: true })); };
  const blocks = {
    status: { tag: 'fieldset', cls: 'stack choices', draw: (s, el) => { const ok = s.can('edit'); el.innerHTML = `<legend class="sr">${T('حالة البيع', 'Sale status')}</legend>${[['active', T('يظهر للبيع', 'Shown for sale')], ['draft', T('مخفي حتى يكتمل', 'Hidden until complete')], ['stopped', T('لا يُباع، ويبقى في السجل', 'Not sold, kept in records')]].map(([k, t]) => `<label class="choice check"><input type="radio" name="status" value="${k}" ${s.values.status === k ? 'checked' : ''} ${ok ? '' : 'disabled'}><span class="strong">${STATUS()[k][0]}</span><small>${t}</small></label>`).join('')}`; } },
    summary: { tag: 'dl', cls: 'kv', draw: (s, el) => { const v = s.values, c = calc(v); el.innerHTML = `<dt>${T('قبل الضريبة', 'Before tax')}</dt><dd>${money(c.pr)}</dd>${c.off ? `<dt>${T('بعد الخصم', 'After discount')}</dt><dd>${money(c.net)}</dd>` : ''}<dt>${T('الضريبة', 'Tax')}</dt><dd>${money(c.tx)}</dd><dt>${T('للعميل', 'Customer pays')}</dt><dd><strong>${money(c.total)}</strong></dd><dt>${T('هامش الربح', 'Margin')}</dt><dd>${c.net && v.cost ? `<bdi class="num">${pct((c.net - c.co) / c.net)}</bdi>${c.co > c.net ? ' ' + badge(T('أقل من التكلفة', 'Below cost'), 'warn', 'alert') : ''}` : '-'}</dd>`; } },
    media: LZ.mediaGallery({ api: { count: k => PILOT.api.count(k), failUpload: () => PILOT.api.failUpload(), uploadStep: () => PILOT.api.uploadStep() } }),
    videos: R.rowsBlock({ k: 'videos', cols: () => [['title', T('العنوان', 'Title'), 'text'], ['url', T('الرابط', 'Link'), 'ltr']], add: () => T('إضافة فيديو', 'Add a video'), blank: () => ({ title: '', url: '' }), none: () => T('لم يُضف أي فيديو.', 'No video was added.'), bad: v => v.videos.flatMap((x, i) => badUrl(x) ? [`videos.${i}.url`] : []) }),
    points: R.rowsBlock({ k: 'points', cols: () => [['ar', T('بالعربية', 'In Arabic'), 'ar'], ['en', T('بالإنجليزية', 'In English'), 'en']], add: () => T('إضافة ميزة', 'Add a highlight'), blank: () => ({ ar: '', en: '' }), none: () => T('لم تُضف أي ميزة.', 'No highlight was added.') }),
    wh: R.rowsBlock({ k: 'wh', perm: 'stock', cols: () => [['name', T('المستودع', 'Warehouse'), 'ro'], ['qty', T('المتاح', 'Available'), 'number', 'short'], ['held', T('المحجوز', 'Reserved'), 'ro', 'short'], ['bin', T('الموقع', 'Location'), 'ltr', 'short']], none: () => T('لا توزيع على المستودعات.', 'No warehouse split.'), bad: v => v.wh.flatMap((x, i) => badCount(x.qty) ? [`wh.${i}.qty`] : []), foot: (s, rows) => `<tr><td>${T('المجموع', 'Total')}</td><td data-whsum colspan="3">${whText(s, rows)}</td></tr>` }),
    attrs: R.rowsBlock({ k: 'attrs', cols: () => [['name', T('الخاصية', 'Attribute'), 'ro', 'mid'], ['ar', T('القيمة بالعربية', 'Value in Arabic'), 'ar'], ['en', T('القيمة بالإنجليزية', 'Value in English'), 'en']], none: () => T('لا خصائص محددة لهذه الفئة.', 'This category has no set attributes.') }),
    custom: R.rowsBlock({ k: 'custom', cols: () => [['name', T('الاسم', 'Name'), 'text'], ['val', T('القيمة', 'Value'), 'text']], add: () => T('إضافة خاصية', 'Add an attribute'), blank: () => ({ name: '', val: '' }), none: () => T('لم تُضف خصائص أخرى.', 'No other attribute was added.'), bad: v => v.custom.flatMap((x, i) => x.val && !x.name.trim() ? [`custom.${i}.name`] : []) }),
    cbm: { tag: 'dl', cls: 'kv', draw: (s, el) => { const c = cbm(s.values), n = toNumber(s.values.carton || ''); el.innerHTML = `<dt>${T('حجم الطرد', 'Package volume')}</dt><dd>${c ? num(c, { maximumFractionDigits: 3 }) + ' ' + T('م³', 'm³') + ' (CBM)' : '-'}</dd><dt>${T('حجم الكرتون', 'Carton volume')}</dt><dd>${c && n > 0 ? num(c * n, { maximumFractionDigits: 3 }) + ' ' + T('م³', 'm³') : '-'}</dd>`; } },
    variants: { cls: 'stack', draw: (s, el) => {
      const v = s.values, ok = s.can('edit'), pr = s.can('price') && ok, st = s.can('stock') && ok, l = v.variants || [];
      el.innerHTML = `${Object.entries(AX()).map(([k, t]) => `<div class="option-line"><span class="strong">${t}</span><div class="row"><span class="tags">${axis(v, k).map((x, i) => `<span class="tag"><bdi class="clip">${esc(x)}</bdi>${ok ? `<button type="button" data-optdel="${k}.${i}" aria-label="${esc(T('إزالة ', 'Remove ') + x)}">${icon('x')}</button>` : ''}</span>`).join('') || (ok ? '' : '-')}</span>${ok ? `<span class="addon"><input class="input" dir="auto" data-optnew="${k}" aria-label="${T('قيمة جديدة:', 'New value:')} ${t}" placeholder="${T('قيمة جديدة', 'New value')}"><button type="button" class="btn" data-optadd="${k}" aria-label="${T('إضافة إلى', 'Add to')} ${t}">${icon('plus')}</button></span>` : ''}</div></div>`).join('')}
      ${l.length ? `<p class="muted small" role="status">${T(`عدد التوليفات: ${nf(l.length)}، المفعّل منها: ${nf(l.filter(x => x.on).length)}`, `${l.length} combinations, ${l.filter(x => x.on).length} active`)}</p><div class="scroll"><table class="edit-rows wide-rows"><thead><tr><th scope="col">${T('النوع', 'Variation')}</th><th scope="col">${T('رمز النوع', 'Variant SKU')}</th><th scope="col">${T('الباركود', 'Barcode')}</th><th scope="col">${T('السعر', 'Price')} (${sar()})</th><th scope="col">${T('الكمية', 'Quantity')}</th><th scope="col">${T('مفعّل', 'Active')}</th></tr></thead><tbody>${l.map((x, i) => { const n = [x.color, x.size].filter(Boolean).join(' / '), c = (f, t, can, extra = 'dir="ltr"') => `<td class="${f === 'price' || f === 'stock' ? 'short' : 'mid'}">${can ? `<input class="input ${f === 'sku' || f === 'bar' ? 'code' : ''}" ${extra} data-path="variants.${i}.${f}" value="${esc(x[f])}" aria-label="${esc(t + ': ' + n)}">` : `<bdi class="num">${esc(x[f]) || '-'}</bdi>`}</td>`; return `<tr><th scope="row"><bdi>${esc(n)}</bdi></th>${c('sku', T('رمز النوع', 'Variant SKU'), ok)}${c('bar', T('الباركود', 'Barcode'), ok, 'dir="ltr" inputmode="numeric"')}${c('price', T('السعر', 'Price'), pr, 'dir="ltr" inputmode="decimal"')}${c('stock', T('الكمية', 'Quantity'), st, 'dir="ltr" inputmode="decimal"')}<td class="tight"><input type="checkbox" class="box" data-path="variants.${i}.on" ${x.on ? 'checked' : ''} ${ok ? '' : 'disabled'} aria-label="${esc(T('مفعّل: ', 'Active: ') + n)}"></td></tr>`; }).join('')}</tbody></table></div>` : `<p class="muted">${T('لا أنواع. أضف لونًا أو مقاسًا لإنشائها.', 'No variations. Add a color or a size to create them.')}</p>`}${R.blockErr()}`;
      if (!el.on) { el.on = 1; const change = o => { s.values.options = o; s.set('variants', buildVariants(s.values)); s.set('options', o); R.redraw(s, 'variants'); R.showError(s, 'variants'); }, put = k => { const i = $(`[data-optnew="${k}"]`, el), t = i.value.trim(); if (!t) return i.focus(); if (axis(s.values, k).some(x => norm(x) === norm(t))) { LZ.toast(T('هذه القيمة موجودة', 'This value already exists'), 'info'); return i.focus(); } change({ ...s.values.options, [k]: [...axis(s.values, k), t] }); $(`[data-optnew="${k}"]`, el).focus(); };
        el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.optnew) { e.preventDefault(); put(e.target.dataset.optnew); } });
        el.addEventListener('click', async e => { const a = e.target.closest('[data-optadd]'), d = e.target.closest('[data-optdel]'); if (a) return put(a.dataset.optadd); if (!d) return; const [k, i] = d.dataset.optdel.split('.'), x = axis(s.values, k)[i], lost = s.values.variants.filter(q => q[k] === x && (toNumber(q.stock) > 0 || q.sku)).length; if (lost && !await LZ.ask({ title: T(`إزالة “${esc(x)}”؟`, `Remove “${esc(x)}”?`), text: T(`تُزال معها ${nf(lost)} من الأنواع التي لها رمز أو كمية.`, `This also removes ${lost} variations that have a code or stock.`), yes: T('إزالة', 'Remove'), danger: 1 })) return; const left = axis(s.values, k).filter((_, j) => j !== +i); change({ ...s.values.options, [k]: left }); $(`[data-optnew="${k}"]`, el)?.focus(); }); }
    }, mark: (s, el, m) => { const bad = m ? badVariants(s.values) : []; $$('[data-path]', el).forEach(i => bad.includes(i.dataset.path) ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')); } },
    hist: { tag: 'ul', cls: 'feed', draw: (s, el) => { const cur = s.record && { ...s.record, ...PILOT.first[s.record.id] }; el.innerHTML = !cur ? '' : [...(PILOT.history[cur.id] || []), [1, cur.changed, T('غيّر سعر البيع', 'changed the sale price'), [moneyText(cur.price * 1.05), moneyText(cur.price)]], [2, (cur.changed).replace(/-\d\dT/, '-01T'), T('غيّر المخزون', 'changed the stock'), [nf(cur.stock + 12), nf(cur.stock)]], [3, cur.added + 'T09:15', T('أضاف المنتج', 'added the product')]].map(([u, t, w, c]) => `<li>${avatar(DB.users[u].name)}<div><p><strong><bdi>${esc(DB.users[u].name)}</bdi></strong> ${typeof w === 'function' ? w() : w}</p>${c ? `<p class="wraps num">${diff(typeof c[0] === 'function' ? c[0]() : c[0], typeof c[1] === 'function' ? c[1]() : c[1])}</p>` : ''}<p class="muted small">${ago(t)}</p></div></li>`).join(''); } },
    ords: { draw: (s, el) => { const rel = s.record ? DB.orders.filter(o => o.lines.some(l => l.p === s.record.id)).slice(0, 8) : []; el.innerHTML = rel.length ? `<ul class="list">${rel.map(o => `<li><a href="#order-${o.id}" class="num">${o.id}</a><bdi class="grow clip">${esc(o.who)}</bdi>${stBadge(OST(), o.st)}</li>`).join('')}</ul>` : empty('cart', T('لا طلبات على هذا المنتج', 'No orders for this product'), T('ستظهر هنا عند بيعه.', 'They will appear here once it sells.')); } },
    facts: { tag: 'dl', cls: 'kv', draw: (s, el) => { const c = s.record; el.innerHTML = c ? `<dt>${T('أُضيف في', 'Added')}</dt><dd>${date(c.added)}</dd><dt>${T('أضافه', 'Added by')}</dt><dd><bdi>${esc(DB.users[3].name)}</bdi></dd><dt>${T('آخر تعديل', 'Last changed')}</dt><dd>${ago(c.changed)}</dd><dt>${T('سجل التغييرات', 'Audit log')}</dt><dd><a href="#audit?mod=products">${T('كل تغييرات المنتجات', 'All product changes')}</a></dd>` : ''; } }
  };
  const whText = (s, rows) => { const n = rows.reduce((a, r) => a + (toNumber(r.qty) || 0), 0), q = toNumber(s.values.stock || ''); return num(n) + (n !== q && !isNaN(q) ? ` <span class="warn small">${T(`لا يطابق الكمية الحالية (${nf(q)})`, `Differs from the quantity in stock (${nf(q)})`)}</span>` : ''); };

  /* ---------- rules: one set for both layouts ---------- */
  const badUrl = x => { if (!x.url.trim() && !x.title.trim()) return false; try { return new URL(x.url).protocol !== 'https:'; } catch { return true; } }, badCount = q => String(q).trim() !== '' && (isNaN(toNumber(q)) || toNumber(q) < 0 || toNumber(q) % 1 !== 0);
  const amount = (s, l, need) => String(s ?? '').trim() === '' ? (need ? T(`أدخل ${l}`, `Enter the ${l}`) : '') : isNaN(toNumber(s)) ? T('اكتب رقمًا، مثل 149.50', 'Enter a number, like 149.50') : toNumber(s) < 0 ? T('لا يمكن أن تكون القيمة سالبة', 'The value cannot be negative') : '';
  const badVariants = v => { const l = v.variants || [], seen = {}; l.forEach((x, i) => { const k = x.sku.trim().toUpperCase(); if (k) (seen[k] ||= []).push(`variants.${i}.sku`); }); return [...Object.values(seen).filter(a => a.length > 1).flat(), ...l.flatMap((x, i) => [amount(x.price) && `variants.${i}.price`, badCount(x.stock) && `variants.${i}.stock`, x.bar && !/^\d{8,14}$/.test(x.bar) && `variants.${i}.bar`].filter(Boolean))]; };
  const rules = {
    /* the rules of the current page, unchanged */
    ar: v => { const x = v.ar.trim(); return x ? x.length < 3 ? T('اكتب 3 أحرف على الأقل', 'Enter at least 3 characters') : '' : T('أدخل الاسم بالعربية', 'Enter the Arabic name'); },
    code: (v, s) => { const x = v.code.trim().toUpperCase(); return !x ? T('أدخل رمز المنتج', 'Enter the product code') : !/^[A-Z]{2}-\d{3,6}$/.test(x) ? T('استخدم حرفين لاتينيين ثم شرطة وأرقامًا، مثل FU-1007', 'Use two letters, a hyphen and digits, like FU-1007') : DB.products.some(q => q.code === x && q !== s.record) ? T('هذا الرمز مستخدم لمنتج آخر', 'Another product already uses this code') : ''; },
    cat: v => v.cat ? '' : T('اختر الفئة', 'Choose a category'),
    price: v => amount(v.price, T('سعر البيع', 'sale price'), 1) || (toNumber(v.price) === 0 ? T('يجب أن يكون السعر أكبر من صفر', 'The price must be above zero') : ''),
    cost: v => amount(v.cost), stock: v => amount(v.stock, T('الكمية', 'quantity'), 1) || (toNumber(v.stock) % 1 ? T('اكتب عددًا صحيحًا', 'Enter a whole number') : ''), min: v => amount(v.min),
    /* rules of proposed fields */
    barcode: v => !v.barcode || /^(\d{8}|\d{12,14})$/.test(v.barcode.trim()) ? '' : T('اكتب 8 أو 12 أو 13 أو 14 رقمًا', 'Enter 8, 12, 13 or 14 digits'),
    disc: v => amount(v.disc) || (toNumber(v.disc || '0') > 100 ? T('لا يزيد الخصم على 100%', 'The discount cannot be above 100%') : ''),
    media: (v, s) => { const n = s.uploads.filter(u => u.state === 'up').length; return n ? T(`انتظر حتى يكتمل رفع الصور (${nf(n)})`, `Wait until ${n} ${n === 1 ? 'image finishes' : 'images finish'} uploading`) : ''; },
    videos: v => v.videos?.some(badUrl) ? T('اكتب رابطًا كاملًا يبدأ بـ https://', 'Enter a full link that starts with https://') : '',
    wh: v => v.wh?.some(x => badCount(x.qty)) ? T('اكتب أعدادًا صحيحة غير سالبة', 'Enter whole numbers, zero or more') : '',
    custom: v => v.custom?.some(x => x.val && !x.name.trim()) ? T('أدخل اسمًا لكل خاصية لها قيمة', 'Enter a name for every attribute that has a value') : '',
    variants: v => { const b = badVariants(v); return !b.length ? '' : b.some(x => x.endsWith('.sku')) ? T('رمز النوع مكرر', 'A variant SKU is used twice') : b.some(x => x.endsWith('.bar')) ? T('الباركود من 8 إلى 14 رقمًا', 'A barcode has 8 to 14 digits') : T('صحّح الأسعار والكميات المحددة', 'Correct the marked prices and quantities'); }
  };
  NUM.filter(k => !rules[k]).forEach(k => rules[k] = v => amount(v[k]));

  /* ---------- the same content, arranged two ways ---------- */
  const full = () => PILOT.scope === 'full';
  const TABS = s => { const isNew = !s.record, f = full(), n = isNew ? 0 : DB.orders.filter(o => o.lines.some(l => l.p === s.record.id)).length; return [
    { k: 'basic', name: T('المعلومات الأساسية', 'Basic information'), keys: ['ar', 'en', 'code', 'cat', 'status', ...(f ? ['barcode', 'brand', 'ptype', 'unit'] : [])] },
    { k: 'pricing', name: T('السعر والمخزون', 'Pricing & inventory'), keys: ['price', 'cost', 'tax', ...(f ? ['whole', 'disc', 'discTo', 'currency'] : []), 'stock', 'min', ...(f ? ['reserved', 'reorder', 'lead', 'wh'] : []), 'summary'] },
    { k: 'media', name: f ? T('الصور والفيديو', 'Images & videos') : T('الصور', 'Images'), keys: ['media', ...(f ? ['videos'] : [])] },
    { k: 'text', name: T('الوصف', 'Description'), keys: ['note', ...(f ? ['longAr', 'longEn', 'points', 'promo'] : [])] },
    f && { k: 'specs', name: T('المواصفات والخصائص', 'Specifications'), keys: ['mat', 'origin', 'warranty', 'w', 'd', 'h', 'attrs', 'custom'] },
    f && { k: 'vars', name: T('الأنواع', 'Variations'), keys: ['variants'] },
    f && { k: 'ship', name: T('الشحن والتغليف', 'Shipping & packaging'), keys: ['weight', 'pweight', 'shipc', 'pl', 'pw', 'ph', 'carton', 'cbm'] },
    { k: 'more', name: T('معلومات إضافية', 'Additional'), keys: ['added', ...(f ? ['shop', 'related', 'inner'] : [])] },
    !isNew && { k: 'log', name: T('النشاط والسجل', 'Activity & history'), count: n, keys: ['facts', 'hist', 'ords'] }].filter(Boolean); };
  const S = {
    ident: () => [T('التعريف', 'Identification'), grid(['barcode', 'brand', 'ptype', 'unit'], 'two-up'), { proposed: 1 }],
    morePrice: () => [T('الجملة والخصم', 'Wholesale and discount'), grid(['whole', 'disc', 'discTo', 'currency'], 'two-up'), { proposed: 1 }],
    supply: () => [T('التوريد والمستودعات', 'Supply and warehouses'), grid(['reserved', 'reorder', 'lead']) + slot('wh'), { proposed: 1 }],
    videos: () => [T('فيديو المنتج', 'Product videos'), slot('videos'), { proposed: 1 }],
    longText: () => [T('الوصف الكامل', 'Full description'), grid(['longAr', 'longEn'], 'two-up'), { proposed: 1 }],
    points: () => [T('أبرز المزايا والتسويق', 'Highlights and marketing'), slot('points') + slot('promo'), { proposed: 1 }],
    specs: () => [T('المواصفات', 'Specifications'), grid(['mat', 'origin', 'warranty', 'w', 'd', 'h']), { proposed: 1 }],
    attrs: () => [T('خصائص الفئة', 'Category attributes'), slot('attrs'), { proposed: 1 }],
    custom: () => [T('خصائص أخرى', 'Other attributes'), slot('custom'), { proposed: 1 }],
    vars: () => [T('الألوان والمقاسات', 'Colors and sizes'), slot('variants'), { proposed: 1 }],
    ship: () => [T('الوزن والطرد', 'Weight and package'), grid(['weight', 'pweight', 'shipc', 'pl', 'pw', 'ph', 'carton']) + slot('cbm'), { proposed: 1 }],
    more: () => [T('إعدادات أخرى', 'Other settings'), slot('shop') + slot('related') + slot('inner'), { proposed: 1 }]
  };
  const PANEL = {
    basic: f => [section(T('البيانات الأساسية', 'Basic details'), grid(['ar', 'en', 'code', 'cat'], 'two-up')), f && section(S.ident()[0], grid(['barcode', 'brand', 'ptype', 'unit'], 'two-up'), { proposed: 1 })],
    pricing: f => [section(T('الأسعار', 'Prices'), grid(['price', 'cost', 'tax'])), f && section(S.morePrice()[0], grid(['whole', 'disc', 'discTo', 'currency'], 'two-up'), { proposed: 1 }), section(T('المخزون', 'Stock'), grid(['stock', 'min'])), f && section(...S.supply())],
    media: f => [section(T('الصور', 'Images'), slot('media'), { note: T('الصورة الأولى هي الرئيسية. اسحب لتغيير الترتيب، أو استخدم الأسهم.', 'The first image is the main one. Drag to reorder, or use the arrows.') }), f && section(...S.videos())],
    text: f => [section(T('الوصف القصير', 'Short description'), slot('note')), f && section(...S.longText()), f && section(...S.points())],
    specs: () => [section(...S.specs()), section(...S.attrs()), section(...S.custom())], vars: () => [section(...S.vars())], ship: () => [section(...S.ship())],
    more: f => [section(T('التوفر', 'Availability'), grid(['added'])), f && section(...S.more())],
    log: () => [section(T('معلومات السجل', 'Record details'), slot('facts')), section(T('سجل التعديلات', 'Changes'), slot('hist')), section(T('الطلبات على هذا المنتج', 'Orders for this product'), slot('ords'))]
  };
  const panel = (s, k) => { const body = `<div class="card sections"><div class="body">${PANEL[k](full()).filter(Boolean).join('')}</div></div>`; const aside = { basic: ['status', T('حالة البيع', 'Sale status')], pricing: ['summary', T('ملخص السعر', 'Price summary')] }[k]; return aside ? `<div class="with-aside">${body}${card(aside[1], slot(aside[0]))}</div>` : body; };
  /* the arrangement of the current page: the same cards in the same order. Proposed sections follow below them. */
  const classicForm = () => { const c = x => { const [t, b, o] = S[x](); return card(t, `<div class="stack">${b}</div>`, R.mark(o.proposed)); }; return `<div class="two"><div class="stack lg">
  ${card(T('البيانات الأساسية', 'Basic details'), `<div class="form-grid"><div class="wide cells" style="--min:240px">${slot('ar')}${slot('en')}</div>${slot('code')}${slot('cat')}</div>`)}
  ${card(T('السعر والمخزون', 'Price and stock'), `<div class="form-grid">${['price', 'cost', 'tax', 'stock', 'min', 'added'].map(slot).join('')}</div>`)}
  ${card(T('الوصف والصور', 'Description and images'), `<div class="stack lg">${slot('note')}${slot('media')}</div>`)}${full() ? ['ident', 'morePrice', 'supply', 'videos', 'longText', 'points', 'specs', 'attrs', 'custom', 'vars', 'ship', 'more'].map(c).join('') : ''}</div>
  <div class="stack lg">${card(T('حالة البيع', 'Sale status'), slot('status'))}${card(T('ملخص السعر', 'Price summary'), slot('summary'))}</div></div>`; };

  const BLOCK_NAMES = { media: () => T('الصور', 'Images'), videos: () => T('الفيديو', 'Videos'), wh: () => T('المستودعات', 'Warehouses'), custom: () => T('خصائص أخرى', 'Other attributes'), variants: () => T('الأنواع', 'Variations') };
  return { fields, blocks, rules, tabs: TABS, panel, classicForm, calc, cbm, whText, NUM, tabsLabel: () => T('أقسام المنتج', 'Product sections'), label: k => (fields[k]?.short || fields[k]?.label || BLOCK_NAMES[k])(), order: s => TABS(s).flatMap(t => t.keys) };
})();
