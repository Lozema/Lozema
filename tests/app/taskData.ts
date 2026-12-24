import { type Browser } from 'playwright';
import { call, open, sql } from './app.ts';

/**
 * A project with one task in every status and priority, `rounds` times: each round is 40 tasks. They are written into the database at once,
 * because a service call for each would take minutes. Every seventh is late, every fifth has somebody, every tenth is under the one before it.
 */
export async function filledProject(browser: Browser, code: string, rounds: number): Promise<number> {
  const page = await open(browser, 'app-ar', '/tasks/board');
  const { ProjectId } = await call<{ ProjectId: number }>(page, 'Tasks/Project/Create', { RequestId: crypto.randomUUID(), Entity: { Code: code, Name: `مشروع ${code}` } });
  const { TaskId } = await call<{ TaskId: number }>(page, 'Tasks/Task/Create', { RequestId: crypto.randomUUID(), Entity: { Title: 'مراجعة عقد التوريد مع المورد', ProjectId, Tags: ['عاجل', 'عقود'] } });
  await page.context().close();
  sql(`
    WITH added AS (
      INSERT INTO "Tasks" ("CompanyId", "Title", "ProjectId", "StatusId", "State", "Priority", "Visibility", "OwnerId", "AssigneeId", "DueDate", "EstimatedMinutes", "InsertDate", "InsertUserId", "CompletedDate", "ParentId")
      SELECT t."CompanyId", CASE n % 3 WHEN 0 THEN 'تجهيز قائمة الأسعار الجديدة ' ELSE 'Prepare the new price list ' END || n, t."ProjectId", s."StatusId", s."Category", p.priority, t."Visibility", t."OwnerId",
        CASE WHEN n % 5 = 0 THEN t."OwnerId" END, current_date + (n % 7) * 3 - 3, CASE WHEN n % 4 = 0 THEN 90 END, now(), t."InsertUserId", CASE WHEN s."Category" = 'done' THEN now() END,
        CASE WHEN n % 10 = 0 THEN t."TaskId" END
      FROM "Tasks" t, generate_series(1, ${rounds}) n, "TaskStatuses" s JOIN "TaskWorkflows" w USING ("WorkflowId"), unnest(ARRAY['none', 'low', 'normal', 'high', 'urgent']) p(priority)
      WHERE t."TaskId" = ${TaskId} AND w."IsDefault" RETURNING 1
    ) SELECT count(*) FROM added`);
  return ProjectId;
}
