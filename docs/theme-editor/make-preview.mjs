/* Writes the page with all components, which the theme editor shows in a frame. Called by docs/library/site/make.mjs. */
import fs from 'node:fs';
import path from 'node:path';

const titles = { ar: ['rtl', 'كل المكونات'], en: ['ltr', 'All components'] };

/** `out` is the folder of the site. */
export const makePreview = out => {
  for (const [lang, [dir, title]] of Object.entries(titles)) {
    fs.mkdirSync(path.join(out, lang, 'stage'), { recursive: true });
    fs.writeFileSync(path.join(out, lang, 'stage/all-components.html'), `<!doctype html>
<html lang="${lang}" dir="${dir}" data-lz-theme="haly">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${title}</title>
<link rel="stylesheet" href="../../assets/lozema-core.css">
<link rel="stylesheet" href="../../assets/site.css">
</head>
<body><main class="te-everything" data-everything></main><noscript>JavaScript</noscript><script type="module" src="../../assets/site.js"></script></body>
</html>
`);
  }
};
