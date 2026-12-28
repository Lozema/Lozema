-- TM-19.1: invented tasks, the same each time. `tasks` is how many. Called by tasks.mjs, after `migrate` and `demo-data`.
\set ON_ERROR_STOP on
DO $$ BEGIN
  IF current_database() !~ '^lozema_perf_[0-9]+$' THEN RAISE EXCEPTION 'Only a database named lozema_perf_<number> is filled with invented tasks, and this is %.', current_database(); END IF;
  IF EXISTS (SELECT 1 FROM "Tasks") THEN RAISE EXCEPTION 'This database has tasks already.'; END IF;
END $$;
SET synchronous_commit = off;
SET maintenance_work_mem = '512MB';

BEGIN;
-- A number from 0 up to k that looks random and is the same in every run.
CREATE FUNCTION pg_temp.r(n int, seed int, k int) RETURNS int LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$ SELECT (((hashint8extended(n, seed) % k) + k) % k)::int $$;
CREATE TEMP TABLE people AS SELECT (row_number() OVER (ORDER BY "UserId") - 1)::int AS at, "UserId" AS id FROM "Users" WHERE "IsActive" = 1;
CREATE TEMP TABLE one AS SELECT (SELECT count(*)::int FROM people) AS people, (SELECT min("CompanyId") FROM "Companies") AS company, :tasks::int AS tasks, greatest(60, :tasks / 250) AS projects, 40 AS teams,
  (SELECT "UserId" FROM "Users" WHERE "Username" = 'demo-editor') AS reader, timestamptz '2026-12-24 09:00Z' AS now;
CREATE UNIQUE INDEX ON people (at) INCLUDE (id);
ANALYZE people;

INSERT INTO "Teams" ("CompanyId", "ArabicName", "EnglishName", "InsertDate", "InsertUserId") SELECT company, 'فريق ' || n, 'Team ' || n, now, 0 FROM one, generate_series(1, 40) n;
CREATE TEMP TABLE team AS SELECT (row_number() OVER (ORDER BY "TeamId") - 1)::int AS at, "TeamId" AS id FROM "Teams";
INSERT INTO "TeamMembers" ("TeamId", "UserId", "IsLead") SELECT DISTINCT ON (t.id, p.id) t.id, p.id, k = 0 FROM team t, one, generate_series(0, 14) k JOIN people p ON true WHERE p.at = pg_temp.r(t.at * 100 + k, 1, one.people);
-- The reader of the measurements is in ten teams and in fifty projects.
INSERT INTO "TeamMembers" ("TeamId", "UserId") SELECT id, reader FROM team, one WHERE at < 10 ON CONFLICT DO NOTHING;

INSERT INTO "Projects" ("CompanyId", "Code", "Name", "WorkflowId", "OwnerId", "Visibility", "Status", "Priority", "Color", "InsertDate", "InsertUserId")
SELECT company, 'PR' || n, (ARRAY['حملة', 'تطوير', 'صيانة', 'افتتاح', 'دراسة', 'تدريب'])[1 + n % 6] || ' ' || (ARRAY['العيد', 'المتجر', 'الفرع', 'المنصة', 'المخزن'])[1 + n % 5] || ' ' || n,
  (SELECT "WorkflowId" FROM "TaskWorkflows" WHERE "IsDefault" AND "CompanyId" = company), p.id, (ARRAY['private', 'private', 'private', 'team', 'team', 'private', 'private', 'team', 'private', 'company'])[1 + n % 10], 'active', 'normal', 1 + n % 5, now, p.id
FROM one, generate_series(1, one.projects) n JOIN people p ON true WHERE p.at = pg_temp.r(n, 2, one.people);
CREATE TEMP TABLE project AS SELECT (row_number() OVER (ORDER BY "ProjectId") - 1)::int AS at, "ProjectId" AS id FROM "Projects";
CREATE UNIQUE INDEX ON project (at) INCLUDE (id);
INSERT INTO "ProjectMembers" ("ProjectId", "UserId", "Role") SELECT DISTINCT ON (j.id, p.id) j.id, p.id, (ARRAY['manager', 'member', 'member', 'viewer'])[1 + k % 4] FROM project j, one, generate_series(0, 7) k JOIN people p ON true WHERE p.at = pg_temp.r(j.at * 100 + k, 3, one.people) ORDER BY j.id, p.id, k;
INSERT INTO "ProjectMembers" ("ProjectId", "UserId", "Role") SELECT id, reader, 'member' FROM project, one WHERE at < 50 ON CONFLICT DO NOTHING;
INSERT INTO "ProjectTeams" ("ProjectId", "TeamId", "Role") SELECT j.id, t.id, 'member' FROM project j JOIN team t ON t.at = pg_temp.r(j.at, 4, 40);
INSERT INTO "ProjectMilestones" ("ProjectId", "Name", "DueDate", "Position") SELECT id, 'مرحلة ' || k, (now + (k * 40 - 60) * interval '1 day')::date, k FROM project, one, generate_series(1, 4) k;
CREATE TEMP TABLE milestone AS SELECT "ProjectId" AS project, "Position" AS k, "MilestoneId" AS id FROM "ProjectMilestones";
CREATE UNIQUE INDEX ON milestone (project, k) INCLUDE (id);
INSERT INTO "TaskTags" ("CompanyId", "Name") SELECT company, (ARRAY['عاجل', 'عميل', 'عقد', 'تصميم', 'مالية', 'محتوى'])[1 + n % 6] || ' ' || n FROM one, generate_series(1, 60) n;
CREATE TEMP TABLE tag AS SELECT (row_number() OVER (ORDER BY "TagId") - 1)::int AS at, "TagId" AS id FROM "TaskTags";
CREATE TEMP TABLE status AS SELECT "Category" AS state, "StatusId" AS id FROM "TaskStatuses" JOIN "TaskWorkflows" w USING ("WorkflowId"), one WHERE w."IsDefault" AND w."CompanyId" = company;
ANALYZE;

-- Made over three years. Twenty beside each other belong to one project, and three of them are parts of the first. The older ones are mostly done.
CREATE TEMP TABLE made AS
SELECT n, 1000 + n AS id, now - (tasks - n) * (interval '1095 days' / tasks) AS at,
  CASE WHEN pg_temp.r(n, 5, 100) < CASE WHEN n < tasks * 0.75 THEN 95 ELSE 25 END THEN CASE WHEN pg_temp.r(n, 6, 12) = 0 THEN 'cancelled' ELSE 'done' END
    ELSE (ARRAY['backlog', 'todo', 'todo', 'todo', 'active', 'active', 'review', 'waiting', 'blocked'])[1 + pg_temp.r(n, 7, 9)] END AS state,
  CASE WHEN pg_temp.r(n / 20, 8, 10) > 0 THEN pg_temp.r(n / 20, 9, projects) END AS project,
  (ARRAY['project', 'project', 'project', 'project', 'project', 'project', 'team', 'people', 'private', 'company'])[1 + pg_temp.r(n, 10, 10)] AS seen,
  pg_temp.r(n, 11, people) AS owner, pg_temp.r(n, 12, people) AS assignee, pg_temp.r(n, 13, 40) AS team, pg_temp.r(n, 14, 10) AS dice
FROM one, generate_series(1, one.tasks) n;

INSERT INTO "Tasks" ("TaskId", "CompanyId", "Title", "Description", "DescriptionText", "Kind", "ProjectId", "MilestoneId", "ParentId", "StatusId", "State", "Priority", "Visibility", "OwnerId", "AssigneeId", "TeamId", "StartDate", "DueDate",
  "DueTime", "TimeZone", "EstimatedMinutes", "CompletedDate", "ArchivedDate", "ArchivedUserId", "InsertDate", "InsertUserId", "UpdateDate", "UpdateUserId")
SELECT m.id, company, w.title, '<p>' || w.words || '</p>', w.words, (ARRAY['task', 'task', 'task', 'request', 'issue', 'meeting'])[1 + n % 6], j.id, CASE WHEN dice < 4 THEN g.id END,
  -- The first of twenty is above three others. A private one stands alone, or its number would tell that it is there.
  CASE WHEN n % 20 IN (1, 2, 3) AND n > 20 THEN 1000 + n - n % 20 END,
  s.id, m.state, (ARRAY['none', 'none', 'normal', 'normal', 'normal', 'low', 'high', 'high', 'urgent', 'low'])[1 + pg_temp.r(n, 15, 10)], v.seen, o.id,
  CASE WHEN v.seen = 'private' THEN CASE WHEN dice < 5 THEN o.id END WHEN dice > 0 THEN a.id END, CASE WHEN v.seen = 'team' OR (v.seen <> 'private' AND dice = 1) THEN t.id END,
  d.day - 5, d.day, CASE WHEN d.day IS NOT NULL AND n % 4 = 0 THEN '15:30' END, CASE WHEN d.day IS NOT NULL AND n % 4 = 0 THEN 'Asia/Riyadh' END, CASE WHEN n % 3 = 0 THEN 30 * (1 + n % 16) END,
  CASE WHEN m.state = 'done' THEN least(m.at + dice * interval '3 days', now) END, z.day, CASE WHEN z.day IS NOT NULL THEN o.id END, m.at, o.id, least(m.at + dice * interval '3 days', now), o.id
FROM made m CROSS JOIN one JOIN people o ON o.at = m.owner JOIN people a ON a.at = m.assignee JOIN team t ON t.at = m.team JOIN status s ON s.state = m.state LEFT JOIN project j ON j.at = m.project
  LEFT JOIN milestone g ON g.project = j.id AND g.k = 1 + n % 4
  CROSS JOIN LATERAL (SELECT CASE WHEN m.seen = 'project' AND j.id IS NULL THEN 'people' ELSE m.seen END AS seen) v
  CROSS JOIN LATERAL (SELECT CASE WHEN dice < 8 THEN (m.at + (pg_temp.r(n, 16, 60) - 5) * interval '1 day')::date END AS day) d
  CROSS JOIN LATERAL (SELECT CASE WHEN m.state IN ('done', 'cancelled') AND n < tasks * 0.5 AND n % 5 = 0 THEN m.at + interval '60 days' END AS day) z
  CROSS JOIN LATERAL (SELECT (ARRAY['مراجعة', 'إعداد', 'تجهيز', 'متابعة', 'اعتماد', 'تحديث', 'Review', 'Prepare'])[1 + pg_temp.r(n, 17, 8)] || ' ' || (ARRAY['عقد المورد', 'تقرير المبيعات', 'صور المنتجات', 'خطة الشحن', 'ميزانية الفرع', 'قائمة الأسعار', 'the invoice', 'رسالة العميل'])[1 + pg_temp.r(n, 18, 8)] || ' ' || n AS title,
    'تفاصيل العمل رقم ' || n || ': ' || (ARRAY['يلزم التأكد من الأرقام قبل الإرسال', 'بانتظار رد القسم المالي', 'يُسلَّم قبل نهاية الأسبوع', 'راجع الملف المرفق أولًا'])[1 + pg_temp.r(n, 19, 4)] AS words) w;
SELECT setval(pg_get_serial_sequence('"Tasks"', 'TaskId'), 1000 + :tasks);

INSERT INTO "TaskPeople" ("TaskId", "UserId", "Role") SELECT "TaskId", p.id, (ARRAY['assignee', 'reviewer', 'follower'])[1 + k] FROM "Tasks" t, one, generate_series(0, 2) k JOIN people p ON true
  WHERE t."Visibility" <> 'private' AND pg_temp.r(t."TaskId", 20 + k, 100) < 30 AND p.at = pg_temp.r(t."TaskId", 30 + k, one.people);
INSERT INTO "TaskTagLinks" ("TaskId", "TagId") SELECT DISTINCT "TaskId", g.id FROM "Tasks" t, generate_series(0, 1) k JOIN tag g ON true WHERE pg_temp.r(t."TaskId", 40 + k, 100) < 30 AND g.at = pg_temp.r(t."TaskId", 50 + k, 60);
INSERT INTO "TaskEvents" ("TaskId", "Time", "UserId", "Kind", "Data") SELECT "TaskId", "InsertDate" + k * interval '1 day', "OwnerId", CASE k WHEN 0 THEN 'created' ELSE 'status' END, '{}' FROM "Tasks", generate_series(0, 2) k WHERE k = 0 OR pg_temp.r("TaskId", 60 + k, 10) < 7;
COMMIT;
VACUUM (ANALYZE);
