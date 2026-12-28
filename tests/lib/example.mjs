import { watchRequests } from './quiet.ts';

/** Opens one live example of the component library in a new page. It fails when the page reports an error. With `isQuiet` it also waits for what loads after the page is there. */
export const openExample = async (browser, server, name, lang, { isQuiet = false, ...options } = {}) => {
  const url = `/example-${name}-${lang}`;
  server.pages.set(url, `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-lz-theme="haly"><meta name="viewport" content="width=device-width"><title>${name}</title><link rel="stylesheet" href="/src/Lozema.Core/dist/lozema-core.css"><link rel="stylesheet" href="/docs/library/dist/examples.css"><main class="lib-page" data-example="${name}"></main><script type="module" src="/docs/library/dist/examples.js"></script></html>`);
  const page = await browser.newPage(options);
  page.on('pageerror', error => { throw error; });
  const quiet = watchRequests(page);
  await page.goto(server.url + url);
  if (isQuiet) await quiet();
  await page.evaluate(() => document.fonts.ready);
  return page;
};
