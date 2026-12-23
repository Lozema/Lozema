/* Visual regression: draws the target branch and the change on the same machine and compares them.
   node tests/visual/visual.mjs --base <folder of the other checkout>
   node tests/visual/visual.mjs --self-test, alone or with --base: first proves that pictures repeat and that a planted color is found
   Marked pictures and a report go to artifacts/visual/. A wanted change is accepted by a reviewer who has seen them:
   the pull request gets the label "design-change", and only the owner's approval of the look counts. */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { bridgeFolders } from '../lib/framework.mjs';
import { serve } from '../lib/serve.mjs';
import { ROOT } from '../lib/source-files.mjs';
import { LANGUAGES, scenes, SIZES, THEMES } from './scenes.mjs';

/* Up to this many pixels may differ: the browser does not always draw rounded edges identically. */
const NOISE = 12;
const OUT = path.join(ROOT, 'artifacts/visual');
const arg = name => process.argv[process.argv.indexOf(name) + 1];
const browser = await chromium.launch({ args: ['--font-render-hinting=none'] });

/* What React draws may measure itself at once, such as the hours of a calendar. With letters that arrive a moment later the picture is sometimes a pixel off, so the letters come first. */
const lettersFirst = html => html.replace(/<script type="module" src="([^"]*examples\.js)"><\/script>/, (_, src) => `<script type="module">await Promise.all([...document.fonts].map(font => font.load())); await import('${src}'); document.documentElement.dataset.drawn = '';</script>`);

async function capture(root, sabotage = '', themes = THEMES) {
  const server = await serve(root, await bridgeFolders(root));
  const pictures = new Map();
  await Promise.all(SIZES.map(async size => {
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, reducedMotion: 'reduce' });
    for (const scene of scenes(root)) for (const { lang, dir } of LANGUAGES) {
      server.pages.set(`/${scene.name}-${lang}`, `<!doctype html><html lang="${lang}" dir="${dir}">${lettersFirst(scene.html(lang))}<style>${sabotage}</style></html>`);
      await page.goto(`${server.url}/${scene.name}-${lang}`);
      if (lettersFirst(scene.html(lang)) !== scene.html(lang)) await page.waitForSelector('html[data-drawn]');
      /* A native select may keep the text it drew before its font arrived. It is laid out once more. */
      await page.evaluate(async () => {
        await document.fonts.ready;
        for (const select of document.querySelectorAll('select')) {
          select.style.setProperty('display', 'none');
          void select.offsetWidth;
          select.style.removeProperty('display');
        }
        /* A grid measures itself once more about 200 ms after it was made, and drops rows. A picture taken at that moment differs. */
        if (document.querySelector('.slick-container')) await new Promise(done => {
          let timer = setTimeout(done, 500);
          new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(done, 500); }).observe(document.body, { childList: true, subtree: true });
        });
      });
      for (const theme of themes) {
        /* With reduced motion the framework still changes colors over 1 ms, and the old ones stay for some frames until that starts. The picture waits for the end. */
        await page.evaluate(async t => {
          document.documentElement.dataset.lzTheme = t;
          await document.fonts.ready;
          const frame = () => new Promise(requestAnimationFrame);
          const moving = () => document.getAnimations().some(a => a instanceof CSSTransition);
          for (let still = 0, frames = 0; still < 2; frames++) {
            if (frames > 300) throw new Error('The page does not come to rest after a change of theme.');
            await frame();
            still = moving() ? 0 : still + 1;
          }
        }, theme);
        pictures.set(`${scene.name}/${theme}-${lang}-${size.name}`, await page.screenshot({ fullPage: true, animations: 'disabled' }));
      }
    }
    await page.close();
  }));
  server.close();
  return pictures;
}

async function compare(before, now) {
  const page = await browser.newPage();
  const result = { same: 0, changed: [], missing: [...before.keys()].filter(k => !now.has(k)), added: [...now.keys()].filter(k => !before.has(k)) };
  for (const [name, old] of before) {
    const fresh = now.get(name);
    if (!fresh) continue;
    if (old.equals(fresh)) { result.same++; continue; }
    const r = await page.evaluate(async ([a, b]) => {
      const load = async s => createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
      const [x, y] = [await load(a), await load(b)];
      const [w, h] = [Math.max(x.width, y.width), Math.max(x.height, y.height)];
      const pixels = i => { const c = new OffscreenCanvas(w, h).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, w, h); };
      const [p, q] = [pixels(x), pixels(y)];
      let count = 0;
      const area = [w, h, 0, 0];
      for (let k = 0; k < p.data.length; k += 4) if (Math.abs(p.data[k] - q.data[k]) + Math.abs(p.data[k + 1] - q.data[k + 1]) + Math.abs(p.data[k + 2] - q.data[k + 2]) > 24) {
        const [left, top] = [k / 4 % w, Math.floor(k / 4 / w)];
        area.splice(0, 4, Math.min(area[0], left), Math.min(area[1], top), Math.max(area[2], left), Math.max(area[3], top));
        count++;
        q.data.set([255, 0, 160, 255], k);
      }
      const canvas = new OffscreenCanvas(w, h);
      canvas.getContext('2d').putImageData(q, 0, 0);
      const bytes = new Uint8Array(await (await canvas.convertToBlob()).arrayBuffer());
      let marked = '';
      for (let k = 0; k < bytes.length; k += 8192) marked += String.fromCharCode(...bytes.subarray(k, k + 8192));
      return { count, area, sameSize: x.width === y.width && x.height === y.height, marked: btoa(marked) };
    }, [old.toString('base64'), fresh.toString('base64')]);
    if (r.count <= NOISE && r.sameSize) { result.same++; continue; }
    result.changed.push({ name, where: `${r.count} pixels between ${r.area[0]},${r.area[1]} and ${r.area[2]},${r.area[3]}${r.sameSize ? '' : ', another size'}`, before: old, now: fresh, marked: Buffer.from(r.marked, 'base64') });
  }
  await page.close();
  return result;
}

const write = (file, data) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, data); };
let code = 0;
const now = await capture(ROOT);
if (process.argv.includes('--self-test')) {
  /* One more theme shows that the color stays where it was planted. */
  const planted = await capture(ROOT, '[data-lz-theme=haly] body *{color:#c00!important}', ['haly', 'haly-red']);
  const plain = new Map([...now].filter(([name]) => planted.has(name)));
  const [equal, changed] = [await compare(now, await capture(ROOT)), await compare(plain, planted)];
  const good = now.size > 0 && !equal.changed.length && changed.changed.length === scenes(ROOT).length * LANGUAGES.length * SIZES.length && changed.changed.every(c => c.name.includes('/haly-ar') || c.name.includes('/haly-en'));
  console.log(good ? `visual, self-test: ${now.size} pictures repeat exactly and the planted color was found` : `FAIL visual self-test: ${equal.changed.length} differ without a change, ${changed.changed.length} found`);
  /* The color is planted on every text in Haly Teal, so that a new scene cannot hide it and no other theme may change. */
  const hit = new Set(changed.changed.map(c => c.name));
  if (!good) for (const name of plain.keys()) if (/\/haly-(ar|en)-/.test(name) !== hit.has(name)) console.log(`- ${hit.has(name) ? 'changed, but should not' : 'planted color not found'}: ${name}`);
  if (!good) for (const c of equal.changed) {
    console.log(`- drawn differently: ${c.name}, ${c.where}`);
    for (const part of ['before', 'now', 'marked']) write(path.join(OUT, 'self-test', part, `${c.name}.png`), c[part]);
  }
  code = good ? 0 : 1;
}
if (!code) {
  fs.rmSync(OUT, { recursive: true, force: true });
  for (const [name, picture] of now) write(path.join(OUT, 'now', `${name}.png`), picture);
  const base = process.argv.includes('--base') ? await capture(path.resolve(arg('--base'))) : new Map();
  const r = await compare(base, now);
  for (const c of r.changed) for (const part of ['before', 'marked']) write(path.join(OUT, part, `${c.name}.png`), c[part]);
  const accepted = process.env.DESIGN_CHANGE === 'true';
  const summary = [`Visual regression: ${now.size} pictures, ${r.same} the same, ${r.changed.length} changed, ${r.missing.length} missing, ${r.added.length} new.`, ...r.changed.map(c => `- changed: ${c.name}, ${c.where}`), ...r.missing.map(m => `- missing: ${m}`)].join('\n');
  write(path.join(OUT, 'report.md'), `${summary}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
  console.log(summary);
  code = (r.changed.length || r.missing.length) && !accepted ? 1 : 0;
  if (accepted) console.log('The label "design-change" is set: the differences are reported and do not stop the change.');
}
await browser.close();
process.exit(code);
