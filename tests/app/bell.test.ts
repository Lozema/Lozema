import type { Browser } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { launch } from '../lib/browser.mjs';
import { call, open, sql } from './app.ts';
import { check } from './check.ts';

/* CX-11: deciding from the bell, on a page that has nothing to do with the decision. */
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

const words = {
  ar: { approve: 'موافقة', reject: 'رفض', reason: 'السبب', approved: 'تمت الموافقة.', late: 'لم يتغير شيء', group: 'الموافقات', high: 'مهم' },
  en: { approve: 'Approve', reject: 'Reject', reason: 'Reason', approved: 'Approved.', late: 'Nothing was changed', group: 'Approvals', high: 'Important' },
} as const;

test.each([['ar', 'app-ar', 'app-en'], ['en', 'app-en', 'app-ar']] as const)('approving and rejecting from the bell, in %s', async (lang, name, other) => {
  const w = words[lang];
  const asker = await open(browser, other, '/tasks/mine');
  const me = sql<number>(`SELECT "UserId" FROM "Users" WHERE "Username" = '${name}'`);
  const ask = async (Title: string) => {
    const { TaskId } = await call<{ TaskId: number }>(asker, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title, Visibility: 'company' } });
    await call(asker, 'Approvals/Approval/Ask', { RequestId: crypto.randomUUID(), Subject: 'task', SubjectId: TaskId, UserIds: [me], InOrder: false });
    return TaskId;
  };
  const state = (task: number) => sql<string>(`SELECT to_json("State") FROM "Approvals" WHERE "SubjectId" = ${task}`);
  const [yes, no, gone] = [await ask(`Bell yes ${lang}`), await ask(`Bell no ${lang}`), await ask(`Bell gone ${lang}`)];

  /* Another group, or the list needs no titles. */
  sql(`WITH n AS (INSERT INTO "Notices" ("UserId", "Kind", "Values") VALUES (${me}, 'AccessChanged', '["Bell"]') RETURNING "NoticeId") SELECT to_json("NoticeId") FROM n`);

  const page = await open(browser, name, '/account/profile');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const unread = async () => Number(await page.locator('.lz-count [data-lz-unread]').first().getAttribute('data-lz-unread'));
  const bell = page.locator('#shell-notices');
  const item = (task: number) => bell.locator('li', { has: page.locator(`a[href$="/tasks/${task}"]`) });
  const before = await unread();
  await page.locator('[popovertarget="shell-notices"]').click();
  await item(yes).getByText(w.high, { exact: true }).waitFor();
  expect(await bell.locator('.lz-notice-group h3').first().innerText()).toContain(w.group);
  await check(page, errors);

  await item(yes).getByRole('button', { name: w.approve, exact: true }).click();
  await item(yes).getByText(w.approved).waitFor();
  expect(state(yes)).toBe('approved');
  expect(await unread()).toBe(before - 1);

  await item(no).getByRole('button', { name: w.reject, exact: true }).click();
  await item(no).getByRole('textbox', { name: w.reason }).fill('Too expensive');
  await item(no).getByRole('button', { name: w.reject, exact: true }).click();
  await expect.poll(() => state(no)).toBe('rejected');
  expect(sql<string>(`SELECT to_json(s."Comment") FROM "ApprovalSteps" s JOIN "Approvals" a USING ("ApprovalId") WHERE a."SubjectId" = ${no}`)).toBe('Too expensive');

  /* The question is taken back while the list is open. */
  await call(asker, 'Approvals/Approval/Withdraw', { ApprovalId: sql<number>(`SELECT "ApprovalId" FROM "Approvals" WHERE "SubjectId" = ${gone}`) });
  await item(gone).getByRole('button', { name: w.approve, exact: true }).click();
  await item(gone).getByText(w.late).waitFor();
  expect(state(gone)).toBe('withdrawn');
  await page.reload();
  await expect.poll(unread).toBe(before - 3);
  await page.context().close();
  await asker.context().close();
}, 90_000);
