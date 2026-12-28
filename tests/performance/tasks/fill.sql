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
  -- The third project is a large one, with about 3,000 tasks at every size, for the timeline and the curves of a project.
  CASE WHEN n / 20 % greatest(1, tasks / 3000) = 0 THEN 2 WHEN pg_temp.r(n / 20, 8, 10) > 0 THEN pg_temp.r(n / 20, 9, projects) END AS project,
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
-- The history that the reports count from: made, begun, for some blocked for two days or finished and opened again, and then what the task is now.
INSERT INTO "TaskEvents" ("TaskId", "Time", "UserId", "Kind", "Data")
SELECT t."TaskId", least(t."InsertDate" + h.share * (t."UpdateDate" - t."InsertDate"), t."UpdateDate"), t."OwnerId", CASE h.k WHEN 0 THEN 'created' ELSE 'status' END,
  CASE h.k WHEN 0 THEN jsonb_build_object('To', h.after) ELSE jsonb_build_object('From', f.id::text, 'To', u.id::text, 'FromState', h.before, 'ToState', h.after) END
FROM "Tasks" t CROSS JOIN LATERAL (SELECT k, share, lag(state) OVER (ORDER BY k) AS before, state AS after FROM (VALUES
    (0, 0.0, 'todo', true), (1, 0.2, 'active', t."State" NOT IN ('backlog', 'todo')), (2, 0.4, 'blocked', t."State" NOT IN ('backlog', 'todo') AND pg_temp.r(t."TaskId", 60, 12) = 0),
    (3, 0.6, 'active', t."State" NOT IN ('backlog', 'todo') AND pg_temp.r(t."TaskId", 60, 12) = 0), (4, 0.7, 'done', t."State" = 'done' AND pg_temp.r(t."TaskId", 61, 25) = 0),
    (5, 0.8, 'active', t."State" = 'done' AND pg_temp.r(t."TaskId", 61, 25) = 0), (6, 1.0, t."State", t."State" NOT IN ('todo', 'active'))) v (k, share, state, holds) WHERE holds) h
  LEFT JOIN status f ON f.state = h.before LEFT JOIN status u ON u.state = h.after
ORDER BY t."TaskId", h.k;

-- Hours on two of five tasks that were begun, one to three times. Nobody approves their own.
INSERT INTO "TimeEntries" ("CompanyId", "UserId", "TaskId", "Day", "Minutes", "IsBillable", "State", "ReviewerId", "ReviewedAt", "InsertDate", "InsertUserId")
SELECT t."CompanyId", w.id, t."TaskId", (t."InsertDate" + k * interval '1 day')::date, 15 * (1 + pg_temp.r(t."TaskId", 70 + k, 16)), t."TaskId" % 3 = 0, CASE WHEN a.holds THEN 'approved' ELSE 'open' END,
  CASE WHEN a.holds THEN t."OwnerId" END, CASE WHEN a.holds THEN t."UpdateDate" END, t."InsertDate" + k * interval '1 day', w.id
FROM "Tasks" t CROSS JOIN generate_series(0, 2) k CROSS JOIN LATERAL (SELECT coalesce(t."AssigneeId", t."OwnerId") AS id) w CROSS JOIN LATERAL (SELECT w.id <> t."OwnerId" AND t."State" = 'done' AS holds) a
WHERE t."State" NOT IN ('backlog', 'todo') AND pg_temp.r(t."TaskId", 62, 10) < 4 AND k <= pg_temp.r(t."TaskId", 63, 3);

INSERT INTO "TaskComments" ("TaskId", "UserId", "Html", "Text", "InsertDate")
SELECT t."TaskId", coalesce(t."AssigneeId", t."OwnerId"), '<p>' || w.words || '</p>', w.words, t."InsertDate" + (k + 1) * interval '3 hours'
FROM "Tasks" t CROSS JOIN generate_series(0, 2) k CROSS JOIN LATERAL (SELECT (ARRAY['تم إرسال النسخة الأخيرة', 'بانتظار الرد', 'راجعت الأرقام وهي صحيحة', 'Please check the last page'])[1 + pg_temp.r(t."TaskId", 80 + k, 4)] AS words) w
WHERE pg_temp.r(t."TaskId", 64, 10) < 3 AND k <= pg_temp.r(t."TaskId", 65, 3);

-- Chains of eight inside a project: each waits for the one before it.
INSERT INTO "TaskDependencies" ("TaskId", "BeforeId", "InsertDate", "InsertUserId")
SELECT t."TaskId", b."TaskId", t."InsertDate", t."OwnerId" FROM "Tasks" t JOIN "Tasks" b ON b."TaskId" = t."TaskId" - 1 AND b."ProjectId" = t."ProjectId" WHERE t."TaskId" % 20 BETWEEN 8 AND 14 AND t."Visibility" = 'project' AND b."Visibility" = 'project';

-- One task in twenty was asked about. Most have their answer, and some wait for the reader of the measurements.
INSERT INTO "Approvals" ("CompanyId", "Subject", "SubjectId", "UserId", "InsertDate", "InOrder", "SeparateDuties", "State", "EndedDate")
SELECT t."CompanyId", 'task', t."TaskId", t."OwnerId", t."InsertDate", true, false, a.state, CASE WHEN a.state <> 'waiting' THEN least(t."InsertDate" + (1 + pg_temp.r(t."TaskId", 67, 90)) * interval '1 hour', now) END
FROM "Tasks" t CROSS JOIN one CROSS JOIN LATERAL (SELECT CASE WHEN t."State" = 'review' THEN 'waiting' ELSE (ARRAY['approved', 'approved', 'approved', 'rejected', 'changes'])[1 + pg_temp.r(t."TaskId", 68, 5)] END AS state) a
WHERE t."Visibility" <> 'private' AND t."State" IN ('review', 'done') AND t."InsertDate" < now AND pg_temp.r(t."TaskId", 66, 20) = 0;
INSERT INTO "ApprovalSteps" ("ApprovalId", "Position", "UserId", "State", "ActorUserId", "DecidedDate")
SELECT "ApprovalId", 1, p.id, a."State", CASE WHEN a."State" <> 'waiting' THEN p.id END, a."EndedDate" FROM "Approvals" a CROSS JOIN one CROSS JOIN LATERAL (SELECT CASE WHEN a."State" = 'waiting' THEN reader ELSE a."UserId" END AS id) p;

-- The reader may open the reports, which no role gives by itself.
INSERT INTO "UserPermissions" ("UserId", "PermissionKey", "Granted") SELECT reader, 'Tasks:Reports', true FROM one;
COMMIT;
VACUUM (ANALYZE);
