/* The side menu: its width, the two arrows that close and open it, the header that stays on screen, and the theme names.   node nav.mjs */
import { open, suite } from './lib.mjs';
const { ok, end } = suite('nav.json');
const look = p => p.evaluate(() => { const n = document.querySelector('.shell>.side-nav'), b = document.querySelector('#side-b'), r = b?.getBoundingClientRect(), m = document.querySelector('.shell>.side-nav>.nav'); return { width: Math.round(n.getBoundingClientRect().width), menu: !!m?.offsetWidth, arrows: b ? b.querySelectorAll('svg').length : 0, foot: r ? Math.round(innerHeight - r.bottom) : null, label: b?.getAttribute('aria-label'), focus: document.activeElement === b, cut: m ? [...m.querySelectorAll('a')].filter(a => a.scrollWidth > a.clientWidth + 1 || (a.offsetHeight > 46 && !/#(components|tokens)/.test(location.hash))).map(a => a.textContent.trim()) : [], out: document.documentElement.scrollWidth > innerWidth }; });
await end([
  ...['ar', 'en'].map(lang => async () => {
    const W = lang === 'ar' ? 240 : 264, { b, p } = await open({ p: { lang } }); await p.go('dashboard');
    const a = await look(p); await p.click('#side-b'); await p.waitForTimeout(250); const c = await look(p); await p.reload(); await p.waitForTimeout(350); const kept = await look(p); await p.click('#side-b'); await p.waitForTimeout(250); const d = await look(p);
    ok(`${lang}: narrower, two arrows at the foot`, a.width === W && a.menu && a.arrows === 2 && a.foot >= 0 && a.foot < 24 && !a.out, a);
    ok(`${lang}: the arrows close it, stay at the foot and keep the focus`, c.width < 50 && !c.menu && c.arrows === 2 && c.foot === a.foot && c.focus && c.label !== a.label, c);
    ok(`${lang}: closed is remembered, and the arrows open it again`, !kept.menu && d.menu && d.width === W && d.focus, [kept.width, d.width]);
    const cut = {}; for (const at of ['dashboard', 'products', 'users', 'components', 'tokens']) { await p.go(at); const x = await look(p); if (x.cut.length || x.out) cut[at] = x.cut; } ok(`${lang}: no menu name is cut, and none wraps outside the library`, !Object.keys(cut).length, cut); await b.close();
  }),
  async () => { const { b, p } = await open({ w: 1024, h: 768 }); await p.go('orders'); const a = await look(p); await p.click('#side-b'); await p.waitForTimeout(300); ok('1024: the arrows open the menu over the page', a.width < 50 && a.arrows === 2 && await p.evaluate(() => !!document.querySelector('dialog.drawer[open] .nav a') && !document.querySelector('dialog.drawer #side-b')), a); await b.close(); },
  async () => { const { b, p } = await open({ w: 1024, h: 420 }); await p.go('components'); const a = await look(p), over = await p.evaluate(() => { const t = document.querySelector('#side-b').getBoundingClientRect().top, n = document.querySelector('.shell>.side-nav>.rail'); n.scrollTop = 9999; return [n.getBoundingClientRect().bottom <= t, [...n.querySelectorAll('.btn')].at(-1).getBoundingClientRect().bottom <= t]; }); ok('low window: the arrows stay on screen and cover no icon', a.foot >= 0 && a.foot < 24 && over.every(Boolean), [a, over]); await b.close(); },
  ...[[1440, 900], [1024, 768], [820, 1180], [390, 844]].map(([w, h]) => async () => {
    const { b, p } = await open({ w, h, touch: w < 1000 }), bad = []; for (const at of ['dashboard', 'products', 'product-1', 'orders', 'order-10479', 'audit', 'preferences-look', 'components']) { await p.go(at); const y = await p.evaluate(async () => { scrollTo(0, 99999); await new Promise(r => setTimeout(r, 120)); const r = document.querySelector('.top').getBoundingClientRect(), e = document.elementFromPoint(innerWidth / 2, 24); return r.top === 0 && r.height === 48 && !!e?.closest('.top'); }); if (!y) bad.push(at); }
    ok(`${w}: the header stays on screen at the end of every page`, !bad.length, bad); await b.close();
  }),
  async () => {
    const { b, p } = await open(); const R = {}; for (const lang of ['ar', 'en']) { await p.evaluate(() => 0); await p.go('preferences-look'); if (lang === 'en') { await p.evaluate(() => { const k = Object.keys(localStorage); for (const x of k) try { const v = JSON.parse(localStorage[x]); if (v.lang) { v.lang = 'en'; localStorage[x] = JSON.stringify(v); } } catch { /* not ours */ } }); await p.reload(); await p.waitForTimeout(350); } R[lang] = await p.evaluate(() => [...document.querySelectorAll('.choice:has(>[name=theme]) .strong')].map(e => e.textContent)); }
    ok('every theme carries the Haly name', R.ar.length === 6 && R.ar.every(x => x.startsWith('هالي ')) && R.en.every(x => x.startsWith('Haly ')) && new Set(R.en).size === 6, R); await b.close();
  }
]);
