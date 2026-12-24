/* Makes the component library as a folder of plain pages, ready for any web server: docs/library/dist/site.
   Everything on a page comes from the source: the code from samples.tsx, the tests from tests/browser. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { openTypes } from './api.mjs';
import { groups, parts, tall } from './catalog.mjs';
import { otherNames } from './names.mjs';
import { propWords } from './props.mjs';
import { themeNames } from './themes.mjs';
import { usage } from './usage.mjs';

const SOURCE = 'https://github.com/ornev-tech/Lozema/blob/develop';
const escape = text => text.replace(/[&<>"]/g, sign => `&#${sign.charCodeAt(0)};`);

/* What people write for a part that is not a React component. */
const plainCode = {
  Colors: '.my-note {\n  background: var(--lozema-bg-subtle);\n  color: var(--lozema-text-primary);\n}\n',
  AppShell: `<!-- The whole markup: ${SOURCE}/src/Lozema.Core/components/shell/shell.md -->\n<body class="lz-app" data-lz-side="open">\n  <header class="lz-top">...</header>\n  <div class="lz-shell">\n    <div class="lz-side"><nav class="lz-nav">...</nav></div>\n    <main class="lz-main" id="main" tabindex="-1">...</main>\n  </div>\n  <script type="module">\n    import { startShell } from './lozema-core.js';\n    startShell();\n  </script>\n</body>\n`,
  QuickSearch: `<!-- What the server answers: ${SOURCE}/src/Lozema.Core/components/shell/shell.md -->\n<button type="button" class="lz-btn lz-search-btn" data-lz-search="/search" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">\n  <span>...</span><kbd aria-hidden="true">Ctrl K</kbd>\n</button>\n`,
};

/** Names that are types only. */
const typeNames = new Set(['CalendarView', 'DateRange', 'FilterField', 'FilterGroup', 'GridField', 'GridFilter', 'IconName', 'PivotLayout', 'SavedView']);
const named = one => (typeNames.has(one) ? `type ${one}` : one);

/** The code of each sample in one language: t('ar', 'en') becomes the words of that language, and the imports are named in full. */
export const codeOf = (source, name, lang) => {
  if (plainCode[name]) return plainCode[name];
  const start = source.indexOf(`export const ${name}: Sample = `);
  if (start < 0) return null;
  const end = source.slice(start).search(/;\n(\n|$)/);
  const names = { '@lozema/react': new Set(), '@lozema/react/charts': new Set(), '@lozema/react/content': new Set(), '@lozema/react/advanced-forms': new Set(), '@lozema/react/advanced-choices': new Set(), '@lozema/react/rich-text': new Set(), '@lozema/react/event-calendar': new Set(), '@lozema/react/advanced-charts': new Set(), '@lozema/react/advanced-records': new Set(), '@lozema/react/image-manager': new Set(), '@lozema/react/grid-tools': new Set(), '@lozema/react/grid-import': new Set(), '@lozema/react/pivot-table': new Set(), '@lozema/react/record-picker': new Set() };
  const from = { L: '@lozema/react', Charts: '@lozema/react/charts', Content: '@lozema/react/content', Advanced: '@lozema/react/advanced-forms', Choices: '@lozema/react/advanced-choices', Rich: '@lozema/react/rich-text', Events: '@lozema/react/event-calendar', Figures: '@lozema/react/advanced-charts', Records: '@lozema/react/advanced-records', Images: '@lozema/react/image-manager', Grids: '@lozema/react/grid-tools', Imports: '@lozema/react/grid-import', Pivots: '@lozema/react/pivot-table', Pickers: '@lozema/react/record-picker' };
  const text = "('(?:[^'\\\\]|\\\\.)*'|\"[^\"]*\")";
  let code = source.slice(start, start + end + 1)
    .replace(`export const ${name}: Sample = `, `export const Example = `)
    .replace('({ t }) =>', '() =>')
    .replace(new RegExp(`=\\{t\\(${text}, ${text}\\)\\}`, 'g'), (_, ar, en) => `="${(lang === 'ar' ? ar : en).slice(1, -1)}"`)
    .replace(new RegExp(`\\{t\\(${text}, ${text}\\)\\}`, 'g'), (_, ar, en) => (lang === 'ar' ? ar : en).slice(1, -1))
    .replace(new RegExp(`\\bt\\(${text}, ${text}\\)( as 'ar' \\| 'en')?`, 'g'), (_, ar, en) => (lang === 'ar' ? ar : en))
    .replace(new RegExp(`\\b(${Object.keys(from).join('|')})\\.(\\w+)`, 'g'), (_, group, one) => { names[from[group]].add(one); return one; });
  for (const one of ['showToast', 'announce']) if (code.includes(`${one}(`)) names['@lozema/react'].add(one);
  const core = ['formatMoney', 'iconNames', 'IconName'].filter(one => new RegExp(`\\b${one}\\b`).test(code)).map(named);
  const imports = [
    core.length ? `import { ${core.join(', ')} } from '@lozema/core';` : '',
    ...Object.entries(names).map(([file, used]) => (used.size ? `import { ${[...used].toSorted().map(named).join(', ')} } from '${file}';` : '')),
    code.includes('useState') ? "import { useState } from 'react';" : '',
  ].filter(Boolean);
  if (/\bwait\(/.test(code)) imports.push('', '/* Stands for your request to the server. */', 'const wait = (ms: number) => new Promise(done => setTimeout(done, ms));');
  code = `${imports.join('\n')}\n\n${code}\n`;
  return code.trimStart();
};

/** What a property is for, in one language: from the comment in the code, or from props.mjs. */
export const wordsOf = (part, { name, doc }, lang) => {
  const own = propWords[`${part}.${name}`] ?? propWords[name];
  if (!own) throw new Error(`${part}.${name} has no words in docs/library/site/props.mjs`);
  if (lang === 'ar') return typeof own === 'string' ? own : own[0];
  if (doc) return doc;
  if (typeof own === 'string') throw new Error(`${part}.${name} has no English words in props.mjs or in the code`);
  return own[1];
};

/** When to use a part, its keys and the rest of its words, in one language. */
export const usageOf = (name, lang) => {
  const at = lang === 'ar' ? 0 : 1;
  const { when, not, keys = [], reader, arabic, near } = usage[name];
  return {
    when: when[at], not: not[at], reader: reader[at], arabic: arabic[at],
    keys: keys.map(([pressed, ...both]) => ({ keys: pressed, words: both[at] })),
    near: near.split(' ').map(other => ({ name: other, title: parts.find(one => one.name === other)[lang] })),
  };
};

/** The names of the tests in one file, as they are written there. */
export const testsOf = source => [...source.matchAll(/^\s*test\((?:'((?:[^'\\]|\\.)+)'|"([^"]+)")/gm)].map(found => (found[1] ?? found[2]).replaceAll("\\'", "'"));

const words = {
  ar: { dir: 'rtl', title: 'مكتبة مكونات لوزيما', intro: 'كل مكوّن بمثاله الحي وحالاته وشيفرته وشكله في كل مظهر واختباراته.', status: 'قيد التطوير: لم يُنشر إصدار بعد.', skip: 'تجاوز إلى المحتوى', menu: 'القائمة الجانبية', back: 'الرجوع إلى الصفحة السابقة', search: 'ابحث عن مكوّن', language: 'اللغة', theme: 'المظهر', main: 'المكونات', home: 'كل المكونات', editor: 'محرر المظهر', device: 'مثل الجهاز', contrast: 'تباين عالٍ', count: 'عدد المكونات' },
  en: { dir: 'ltr', title: 'Lozema component library', intro: 'Every component with its live example, its states, its code, its look in every theme and its tests.', status: 'In development: nothing has been released yet.', skip: 'Skip to content', menu: 'Side menu', back: 'Back to the previous page', search: 'Find a component', language: 'Language', theme: 'Theme', main: 'Components', home: 'All components', editor: 'Theme editor', device: 'Same as the device', contrast: 'High contrast', count: 'Components' },
};

const page = ({ lang, name, title, body, icon }) => {
  const w = words[lang];
  const other = lang === 'ar' ? 'en' : 'ar';
  const button = 'lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn';
  const link = one => `<a href="${one.name}.html" data-lz-other="${escape(one[other])}" data-lz-words="${one.name} ${escape(otherNames[one.name].join(' '))}"${one.name === name ? ' aria-current="page"' : ''}><span>${escape(one[lang])}</span></a>`;
  const list = (id, label, sign, items) => `<div><button type="button" class="${button}" popovertarget="${id}" data-lz-name><span class="lz-sr">${label}</span>${icon(sign)}</button><div class="lz-pop lz-list-pop" id="${id}" popover>${items}</div></div>`;
  const looks = [...Object.entries(themeNames).map(([id, both]) => [id, both[lang === 'ar' ? 0 : 1]]), ['device', w.device], ['contrast', w.contrast]];
  return `<!doctype html>
<html lang="${lang}" dir="${w.dir}" data-lz-theme="haly">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${escape(title)}</title>
<link rel="stylesheet" href="../assets/lozema-core.css">
<link rel="stylesheet" href="../assets/site.css">
<link rel="stylesheet" media="print" href="../assets/lozema-print.css">
</head>
<body class="lz-app" data-lz-side="open">
<a class="lz-skip" href="#main">${w.skip}</a>
<header class="lz-top">
<button type="button" class="${button}" data-lz-toggle-side aria-expanded="false" aria-label="${w.menu}" data-lz-name>${icon('menu')}</button>
<button type="button" class="${button}" data-lz-back="index.html" aria-label="${w.back}" data-lz-name>${icon('arrow')}</button>
<a class="lz-logo lz-logo-header" href="index.html" aria-label="Lozema"></a>
<div class="lz-top-mid"><button type="button" class="lz-btn lz-search-btn" data-lz-search aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">${icon('search')}<span>${w.search}</span><kbd aria-hidden="true">Ctrl K</kbd></button></div>
<div class="lz-top-end">
${list('languages', w.language, 'globe', `<a class="lz-item" lang="ar" dir="rtl" href="../ar/${name}.html">العربية</a><a class="lz-item" lang="en" dir="ltr" href="../en/${name}.html">English</a>`)}
${list('looks', w.theme, 'sun', looks.map(([id, text]) => `<button type="button" class="lz-item" data-lz-choose-theme="${id}" data-lz-command="${w.theme}: ${text}" aria-pressed="${id === 'haly'}">${text}</button>`).join(''))}
</div>
</header>
<div class="lz-shell">
<div class="lz-side"><nav class="lz-nav" aria-label="${w.main}"><a href="index.html" data-lz-other="${words[other].home}"${name === 'index' ? ' aria-current="page"' : ''}>${icon('home')}<span>${w.home}</span></a><a href="theme-editor.html" data-lz-other="${words[other].editor}"${name === 'theme-editor' ? ' aria-current="page"' : ''}>${icon('edit')}<span>${w.editor}</span></a>${groups.map(group => `<h2>${escape(group[lang])}</h2>${group.parts.map(link).join('')}`).join('')}</nav></div>
<main class="lz-main" id="main" tabindex="-1">${body}</main>
</div>
<script type="module" src="../assets/site.js"></script>
</body>
</html>
`;
};

/** `bundle` is esbuild with the settings of the other files. */
export const makeSite = async ({ root, bundle }) => {
  const here = path.join(root, 'docs/library/site');
  const out = path.join(root, 'docs/library/dist/site');
  const core = path.join(root, 'src/Lozema.Core/dist');
  const samples = fs.readFileSync(path.join(here, 'samples.tsx'), 'utf8');
  const plays = fs.readFileSync(path.join(here, 'play.tsx'), 'utf8');
  const { version, exports: files } = JSON.parse(fs.readFileSync(path.join(root, 'src/Lozema.React/package.json'), 'utf8'));
  const types = openTypes(root);
  const components = Object.assign({}, ...Object.values(files).map(({ types: file }) => types.componentsOf(path.join('src/Lozema.React', file))));
  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(core, path.join(out, 'assets'), { recursive: true });
  await bundle({ entryPoints: { site: path.join(here, 'site.tsx') }, outdir: path.join(out, 'assets'), minify: true, format: 'esm', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, plugins: [
    /* The frame and the examples use the same copy of the core. */
    { name: 'core', setup: build => build.onResolve({ filter: /^@lozema\/core$/ }, () => ({ path: './lozema-core.js', external: true })) },
    /* The playground can change the properties of a component inside an example, see tried.tsx. */
    { name: 'tried', setup: build => build.onResolve({ filter: /^react\/jsx-runtime$/ }, ({ importer }) => (/library\/site\/(samples|play)\.tsx$/.test(importer) ? { path: path.join(here, 'tried.tsx') } : null)) },
  ] });
  const { iconMarkup } = await import(pathToFileURL(path.join(core, 'lozema-core.js')).href);
  for (const lang of ['ar', 'en']) {
    const w = words[lang];
    fs.mkdirSync(path.join(out, lang), { recursive: true });
    const write = (name, title, body) => fs.writeFileSync(path.join(out, lang, `${name}.html`), page({ lang, name, title, body, icon: iconMarkup }));
    write('index', w.title, `<h1>${w.title}</h1><p>${w.intro}</p><p class="lz-muted">${w.status} ${w.count}: <bdi class="lz-num">${parts.length}</bdi></p>
${groups.map(group => `<section class="lib-part"><h2>${escape(group[lang])}</h2><ul class="site-parts">${group.parts.map(one => `<li class="lz-card"><h3><a href="${one.name}.html">${escape(one[lang])}</a></h3><p>${escape(one.use[lang])}</p></li>`).join('')}</ul></section>`).join('\n')}`);
    write('theme-editor', `${w.editor} - ${w.title}`, '<div data-theme-editor></div><noscript>JavaScript</noscript>');
    for (const one of parts) {
      const code = codeOf(samples, one.name, lang);
      if (!code) throw new Error(`${one.name} has no example in docs/library/site/samples.tsx`);
      const tests = one.group.tests.map(file => {
        const address = `tests/browser/${file}.test.ts`;
        return { file: address, href: `${SOURCE}/${address}`, names: testsOf(fs.readFileSync(path.join(root, address), 'utf8')) };
      });
      const { props = [], html = false } = components[one.name] ?? {};
      const own = plays.includes(`export const ${one.name}: Sample = `) ? codeOf(plays, one.name, lang) : code;
      const tag = plainCode[one.name] ? null : types.tagOf(own, one.name);
      /* The words between the tags are a property too, also where the type takes them from HTML. */
      const all = tag?.children && !props.some(prop => prop.name === 'children') ? [{ name: 'children', type: 'ReactNode', kind: 'node', required: true, doc: '' }, ...props] : props;
      const data = JSON.stringify({
        name: one.name, title: one[lang], use: one.use[lang], group: one.group[lang], from: one.group.from, id: otherNames[one.name][0], version, code, html, tests, tall: tall.has(one.name), usage: usageOf(one.name, lang),
        properties: all.map(({ doc, ...prop }) => ({ ...prop, words: wordsOf(one.name, { name: prop.name, doc }, lang) })),
        play: { code: own, ...(tag ? { tag } : {}), field: one.name !== 'Field' && /<Field\b/.test(own) },
      }).replaceAll('<', '\\u003c');
      write(one.name, `${one[lang]} - ${w.title}`, `<div data-part></div><script type="application/json">${data}</script><noscript>JavaScript</noscript>`);
      /* The frame of the playground. Its language, theme and direction come from the address. */
      fs.mkdirSync(path.join(out, lang, 'stage'), { recursive: true });
      fs.writeFileSync(path.join(out, lang, 'stage', `${one.name}.html`), `<!doctype html>\n<html lang="${lang}" dir="${w.dir}" data-lz-theme="haly">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width">\n<title>${escape(one[lang])}</title>\n<link rel="stylesheet" href="../../assets/lozema-core.css">\n<link rel="stylesheet" href="../../assets/site.css">\n<link rel="stylesheet" media="print" href="../../assets/lozema-print.css">\n</head>\n<body><main data-stage></main><script type="application/json">${data}</script><noscript>JavaScript</noscript><script type="module" src="../../assets/site.js"></script></body>\n</html>\n`);
    }
  }
  types.close();
  fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>${words.ar.title}</title><meta http-equiv="refresh" content="0;url=ar/index.html"><a href="ar/index.html">${words.ar.title}</a></html>\n`);
};
