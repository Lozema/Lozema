import type { Page, Request } from 'playwright';

/**
 * Waits until nothing has been on its way for half a second, as `networkidle` does. Call it before the page is opened, and what it returns after that.
 * On a slow machine Playwright now and then never reports `networkidle`, although the last request, a font, has ended: 5 of 412 openings of one page.
 */
export const watchRequests = (page: Page) => {
  const running = new Set<Request>();
  let changed = Date.now();
  page.on('request', request => { running.add(request); changed = Date.now(); });
  const ended = (request: Request) => { running.delete(request); changed = Date.now(); };
  page.on('requestfinished', ended);
  page.on('requestfailed', ended);
  return async () => {
    await page.waitForLoadState('load');
    const until = Date.now() + 30_000;
    while (running.size || Date.now() - changed < 500) {
      if (Date.now() > until) throw new Error(`Still on its way after 30 seconds: ${[...running].map(request => request.url()).join(', ')}`);
      await page.waitForTimeout(50);
    }
  };
};
