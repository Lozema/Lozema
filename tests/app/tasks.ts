import type { Page } from 'playwright';
import { call, sql } from './app.ts';

/* What the tests of the task pages share. */
/* WebKit calls a request that ended because the page was left a failed check of access. No such check exists for the application's own address, so there it says nothing else. */
const isCutOff = (page: Page, message: string) => message.endsWith('due to access control checks.') && message.includes(`/${new URL(page.url()).host}/`);
export const errorsOf = (page: Page): string[] => { const errors: string[] = []; page.on('pageerror', error => { if (!isCutOff(page, error.message)) errors.push(error.message); }); return errors; };
export const addTask = async (page: Page, Entity: object): Promise<number> => (await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity })).TaskId;
export const userId = (name: string): number => sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = '${name}'`);
export const dialog = (page: Page) => page.locator('dialog[open]');
/** The size that `open` gives. `check` leaves another. */
export const wide = (page: Page) => page.setViewportSize({ width: 1280, height: 760 });
/* The smallest picture there is. */
export const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
