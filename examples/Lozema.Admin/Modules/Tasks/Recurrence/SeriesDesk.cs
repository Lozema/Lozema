using System.Data;
using Lozema.Admin.Audit;
using Lozema.Admin.Host.Services;

namespace Lozema.Admin.Tasks;

/// <summary>For which tasks of a series a change holds.</summary>
public static class SeriesScope
{
    public const string One = "one", Following = "following", All = "all";
}

/// <summary>What every new task of a series holds.</summary>
public sealed class SeriesTemplate
{
    public TaskRow Task { get; set; } = new();
    /// <summary>Days from the start to the day it is due. Null for a task without a start.</summary>
    public int? SpanDays { get; set; }
}

public sealed class TaskSeries
{
    public int SeriesId { get; set; }
    public int CompanyId { get; set; }
    public int ActorId { get; set; }
    public required RecurrenceRule Rule { get; set; }
    public required SeriesTemplate Template { get; set; }
    public string TimeZone { get; set; } = "";
    public int DaysAhead { get; set; }
    public bool IsPaused { get; set; }
    public DateOnly NotBefore { get; set; }
    public bool IsOver { get; set; }
    public string? Problem { get; set; }
    public int Version { get; set; }
}

public sealed class PlannedOccurrence
{
    /// <summary>By which the series knows it.</summary>
    public DateOnly Day { get; init; }
    public DateOnly DueDate { get; init; }
}

/// <summary>
/// TM-11.3. Tasks that come again. Every occurrence has a row with the day of the rule as its key, written in the transaction that makes the
/// task, so a second job, a repeated one or one that was stopped half way never makes it twice.
/// <para>The series is locked before its tasks. A task is made with the rights of whoever saved the rule or the template last.</para>
/// </summary>
public sealed class SeriesDesk(TaskDesk desk, TaskActors actors, TaskParts parts, TimeProvider clock)
{
    /// <summary>In "TaskEvents".</summary>
    public const string EventKind = "recurrence";
    public const int MostAhead = 60;
    /// <summary>After the server was off, the days of this time are made up for. Older ones are let go.</summary>
    public const int MadeUpDays = 31;

    private static readonly TaskRow.RowFields F = TaskRow.Fields;

    /// <summary>What a new task takes over. Its dates follow from the rule, its status begins anew.</summary>
    private static readonly Field[] Kept =
    [
        F.Title, F.Description, F.Kind, F.ProjectId, F.SectionId, F.MilestoneId, F.ParentId, F.CategoryId, F.Priority, F.Visibility, F.OwnerId, F.AssigneeId, F.TeamId,
        F.StartTime, F.DueTime, F.TimeZone, F.EstimatedMinutes, F.AssigneeIds, F.ReviewerIds, F.FollowerIds, F.Tags,
    ];

    private sealed class Stored
    {
        public int SeriesId { get; set; }
        public int CompanyId { get; set; }
        public int ActorId { get; set; }
        public string Rule { get; set; } = "";
        public string Template { get; set; } = "";
        public string TimeZone { get; set; } = "";
        public int DaysAhead { get; set; }
        public bool IsPaused { get; set; }
        public DateOnly NotBefore { get; set; }
        public bool IsOver { get; set; }
        public string? Problem { get; set; }
        public int Version { get; set; }
    }

    public sealed class Occurrence
    {
        public DateOnly Day { get; set; }
        public int? TaskId { get; set; }
        public bool IsSkipped { get; set; }
        public string? State { get; set; }
        public DateOnly? DueDate { get; set; }
        public DateTime? CompletedDate { get; set; }
        public bool IsArchived { get; set; }
    }

    public static TaskSeries? Read(IDbConnection connection, int seriesId, bool isLocking = false, bool isWaiting = true) =>
        ReadMany(connection, [seriesId], isLocking ? isWaiting ? "FOR UPDATE" : "FOR UPDATE SKIP LOCKED" : "").FirstOrDefault();

    public static IEnumerable<TaskSeries> ReadMany(IDbConnection connection, int[] ids) => ReadMany(connection, ids, "");

    private static IEnumerable<TaskSeries> ReadMany(IDbConnection connection, int[] ids, string locking) => connection.Query<Stored>($"""
        SELECT "SeriesId", "CompanyId", "ActorId", "Rule"::text AS "Rule", "Template"::text AS "Template", "TimeZone", "DaysAhead"::int AS "DaysAhead", "IsPaused", "NotBefore", "IsOver", "Problem", "Version"
        FROM "TaskSeries" WHERE "SeriesId" = ANY(@ids) ORDER BY "SeriesId" {locking}
        """, new { ids }).Select(one => new TaskSeries
        {
            SeriesId = one.SeriesId, CompanyId = one.CompanyId, ActorId = one.ActorId, Rule = JSON.Parse<RecurrenceRule>(one.Rule)!, Template = JSON.Parse<SeriesTemplate>(one.Template)!, TimeZone = one.TimeZone,
            DaysAhead = one.DaysAhead, IsPaused = one.IsPaused, NotBefore = one.NotBefore, IsOver = one.IsOver, Problem = one.Problem, Version = one.Version,
        });

    public static int? SeriesOf(IDbConnection connection, int taskId) => connection.Query<int?>("""SELECT "SeriesId" FROM "TaskOccurrences" WHERE "TaskId" = @taskId""", new { taskId }).FirstOrDefault();

    /// <summary>The latest first.</summary>
    public static List<Occurrence> Occurrences(IDbConnection connection, int seriesId) => [.. connection.Query<Occurrence>("""
        SELECT o."Day", o."TaskId", o."IsSkipped", t."State", t."DueDate", t."CompletedDate", t."ArchivedDate" IS NOT NULL AS "IsArchived"
        FROM "TaskOccurrences" o LEFT JOIN "Tasks" t USING ("TaskId") WHERE o."SeriesId" = @seriesId ORDER BY o."Day" DESC
        """, new { seriesId })];

    public DateOnly Today(TaskSeries series)
    {
        ArgumentNullException.ThrowIfNull(series);
        return DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(clock.GetUtcNow(), ReaderZone.Of(series.TimeZone)).DateTime);
    }

    /// <summary>The next days that have no task yet, in order. For a rule after completion there is none until the last task is completed.</summary>
    public static IEnumerable<PlannedOccurrence> Planned(TaskSeries series, IReadOnlyCollection<Occurrence> there, WorkWeek week, DateOnly today)
    {
        ArgumentNullException.ThrowIfNull(there);
        return Planned(series, there.Count, there.Select(one => one.Day).ToHashSet(), week, today);
    }

    /// <param name="count">How many there are already, the skipped ones too.</param>
    /// <param name="used">Their days, at least those of the last half year.</param>
    public static IEnumerable<PlannedOccurrence> Planned(TaskSeries series, int count, IReadOnlySet<DateOnly> used, WorkWeek week, DateOnly today)
    {
        ArgumentNullException.ThrowIfNull(series);
        ArgumentNullException.ThrowIfNull(used);
        if (series.IsPaused || series.IsOver)
            yield break;
        var left = (series.Rule.Times ?? int.MaxValue) - count;
        var since = today.AddDays(-MadeUpDays);
        foreach (var (day, due) in series.Rule.Days(week, since > series.NotBefore ? since : series.NotBefore))
        {
            if (left <= 0)
                yield break;
            if (used.Contains(day))
                continue;
            left--;
            yield return new() { Day = day, DueDate = due };
        }
    }

    /// <summary>Makes a task come again, or gives its series another rule. What was made already stays.</summary>
    public int Save(IUnitOfWork uow, TaskActor actor, int taskId, RecurrenceRule? rule, string? timeZone, int daysAhead, int? version)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        var connection = uow.Connection;
        if (rule is null)
            throw parts.Refuse("WrongRule", "Rule", RecurrenceTexts.WrongRule);
        if (daysAhead is < 0 or > MostAhead)
            throw parts.Refuse("WrongValue", "DaysAhead", RecurrenceTexts.WrongAhead, MostAhead);
        var zone = ReaderZone.Of(timeZone).Id;
        if (!actor.Has(TaskPermissions.Create))
            throw parts.Refuse("AccessDenied", null, TaskRuleTexts.NoRight);
        var (series, task) = Locked(uow, actor, taskId, version);
        // A new rule begins after what is there already.
        var last = series is null ? null : Occurrences(connection, series.SeriesId).FirstOrDefault();
        var from = (series is null ? task.DueDate : last?.DueDate ?? last?.Day ?? task.DueDate) ?? throw parts.Refuse("DueNeeded", nameof(TaskRow.DueDate), RecurrenceTexts.DueNeeded);
        rule = rule with { From = from, WeekStart = (int)WorkDayStore.Read(connection, actor.CompanyId).FirstDay };
        if (!rule.IsValid())
            throw parts.Refuse("WrongRule", "Rule", RecurrenceTexts.WrongRule);
        var values = new { id = series?.SeriesId, actor.CompanyId, actor.UserId, rule = JSON.Stringify(rule), template = JSON.Stringify(series?.Template ?? TemplateOf(task)), zone, ahead = (short)daysAhead, from, now = clock.GetUtcNow() };
        if (series is not null)
        {
            connection.Execute("""
                UPDATE "TaskSeries" SET "ActorId" = @UserId, "Rule" = @rule::jsonb, "TimeZone" = @zone, "DaysAhead" = @ahead, "NotBefore" = greatest("NotBefore", @from), "IsOver" = false, "Problem" = NULL,
                    "UpdateDate" = @now, "UpdateUserId" = @UserId WHERE "SeriesId" = @id
                """, values);
            Tell(uow, actor, task, Line(series.Rule), Line(rule));
            return series.SeriesId;
        }
        var id = connection.Query<int>("""
            INSERT INTO "TaskSeries" ("CompanyId", "ActorId", "Rule", "Template", "TimeZone", "DaysAhead", "NotBefore", "InsertDate", "InsertUserId")
            VALUES (@CompanyId, @UserId, @rule::jsonb, @template::jsonb, @zone, @ahead, @from, @now, @UserId) RETURNING "SeriesId"
            """, values).Single();
        connection.Execute("""INSERT INTO "TaskOccurrences" ("SeriesId", "Day", "TaskId") VALUES (@id, @from, @taskId)""", new { id, from, taskId });
        Tell(uow, actor, task, null, Line(rule));
        return id;
    }

    /// <summary>The tasks stay and belong together no more.</summary>
    public void Remove(IUnitOfWork uow, TaskActor actor, int taskId)
    {
        var (series, task) = LockedSeries(uow, actor, taskId, null);
        uow.Connection.Execute("""DELETE FROM "TaskSeries" WHERE "SeriesId" = @SeriesId""", new { series.SeriesId });
        Tell(uow, actor, task, Line(series.Rule), null);
    }

    /// <summary>What falls into a pause is not made up for.</summary>
    public void SetPaused(IUnitOfWork uow, TaskActor actor, int taskId, bool isPaused)
    {
        var (series, task) = LockedSeries(uow, actor, taskId, null);
        if (series.IsPaused == isPaused)
            return;
        uow.Connection.Execute("""
            UPDATE "TaskSeries" SET "IsPaused" = @isPaused, "NotBefore" = CASE WHEN @isPaused THEN "NotBefore" ELSE greatest("NotBefore", @today) END, "Problem" = NULL, "UpdateDate" = @now, "UpdateUserId" = @UserId WHERE "SeriesId" = @SeriesId
            """, new { series.SeriesId, isPaused, today = Today(series), now = clock.GetUtcNow(), actor.UserId });
        Tell(uow, actor, task, isPaused ? null : "paused", isPaused ? "paused" : null);
    }

    /// <summary>Leaves one out. A day that has no task yet is only marked; the task itself is cancelled.</summary>
    /// <param name="day">Null for the task itself.</param>
    public void Skip(IUnitOfWork uow, TaskActor actor, int taskId, DateOnly? day)
    {
        var (series, task) = LockedSeries(uow, actor, taskId, null);
        var connection = uow.Connection;
        if (day is DateOnly planned)
        {
            MustBePlanned(connection, series, planned);
            connection.Execute("""INSERT INTO "TaskOccurrences" ("SeriesId", "Day", "IsSkipped") VALUES (@SeriesId, @planned, true)""", new { series.SeriesId, planned });
        }
        else
        {
            var status = connection.Query<int?>($"""
                SELECT s."StatusId" FROM "TaskStatuses" s JOIN "TaskStatuses" own ON own."WorkflowId" = s."WorkflowId" WHERE own."StatusId" = @StatusId AND s."Category" = '{TaskState.Cancelled}' ORDER BY s."Position" LIMIT 1
                """, new { task.StatusId }).FirstOrDefault() ?? throw parts.Refuse("WrongStatus", null, RecurrenceTexts.NoCancelled);
            desk.Update(uow, actor, taskId, new TaskRow { StatusId = status }, null);
            connection.Execute("""UPDATE "TaskOccurrences" SET "IsSkipped" = true WHERE "TaskId" = @taskId""", new { taskId });
        }
        Tell(uow, actor, task, null, $"skipped {day ?? task.DueDate:yyyy-MM-dd}");
    }

    /// <summary>Makes a planned one now, so that it can be changed alone before its time.</summary>
    public int MakeEarly(IUnitOfWork uow, TaskActor actor, int taskId, DateOnly day)
    {
        var (series, _) = LockedSeries(uow, actor, taskId, null);
        return Make(uow, actor, series, MustBePlanned(uow.Connection, series, day)) ?? throw parts.Refuse("NotPlanned", "Day", RecurrenceTexts.NotPlanned);
    }

    private PlannedOccurrence MustBePlanned(IDbConnection connection, TaskSeries series, DateOnly day) =>
        Planned(series, Occurrences(connection, series.SeriesId), WorkDayStore.Read(connection, series.CompanyId), Today(series)).TakeWhile(one => one.Day <= day).FirstOrDefault(one => one.Day == day)
            ?? throw parts.Refuse("NotPlanned", "Day", RecurrenceTexts.NotPlanned);

    /// <summary>Changes one task, this one and those after it, or all. Tasks that are completed or put away stay as they were.</summary>
    /// <param name="wish">Only the fields that it names change.</param>
    public void Change(IUnitOfWork uow, TaskActor actor, int taskId, TaskRow wish, int? version, string? scope)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(wish);
        if (scope == SeriesScope.One)
        {
            desk.Update(uow, actor, taskId, wish, version ?? throw new ValidationError("Required", "Version", "Version is needed."));
            return;
        }
        if (scope is not (SeriesScope.Following or SeriesScope.All))
            throw parts.Refuse("WrongValue", "Scope", RecurrenceTexts.WrongScope);
        if (wish.IsAssigned(F.StartDate) || wish.IsAssigned(F.DueDate))
            throw parts.Refuse("DatesByRule", nameof(TaskRow.DueDate), RecurrenceTexts.DatesByRule);
        if (!actor.Has(TaskPermissions.Create))
            throw parts.Refuse("AccessDenied", null, TaskRuleTexts.NoRight);
        var (series, _) = LockedSeries(uow, actor, taskId, null);
        var there = Occurrences(uow.Connection, series.SeriesId);
        var here = there.Single(one => one.TaskId == taskId).Day;
        foreach (var one in there.Where(one => one.TaskId is not null && (one.TaskId == taskId || (TaskState.IsOpen(one.State) && !one.IsArchived && (scope == SeriesScope.All || one.Day > here)))).OrderBy(one => one.TaskId))
            desk.Update(uow, actor, one.TaskId!.Value, wish.Clone(), one.TaskId == taskId ? version ?? throw new ValidationError("Required", "Version", "Version is needed.") : null);
        // As it was stored, so cleaned and with everything that follows from the change.
        var now = desk.Seen(uow.Connection, actor, taskId, null);
        foreach (var field in Kept.Where(wish.IsAssigned))
            field.AsObject(series.Template.Task, field.AsObject(now));
        if (wish.IsAssigned(F.StartTime) || wish.IsAssigned(F.DueTime))
            series.Template.Task.TimeZone = now.TimeZone;
        uow.Connection.Execute("""UPDATE "TaskSeries" SET "ActorId" = @UserId, "Template" = @template::jsonb, "Problem" = NULL, "UpdateDate" = @now, "UpdateUserId" = @UserId WHERE "SeriesId" = @SeriesId""",
            new { series.SeriesId, actor.UserId, template = JSON.Stringify(series.Template), now = clock.GetUtcNow() });
    }

    /// <summary>Makes the tasks of one series that are due to be made. For the job: a series that somebody holds is left for the next run.</summary>
    public int MakeDue(IUnitOfWork uow, int seriesId)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var connection = uow.Connection;
        if (Read(connection, seriesId, isLocking: true, isWaiting: false) is not { IsPaused: false, IsOver: false } series)
            return 0;
        var (week, today, there) = (WorkDayStore.Read(connection, series.CompanyId), Today(series), Occurrences(connection, seriesId));
        var actor = actors.Of(connection, series.ActorId);
        var made = 0;
        bool isOver;
        if (series.Rule.AfterCompletion)
        {
            var next = AfterLast(series, there, week, today);
            isOver = there.Count >= series.Rule.Times || next?.Day > series.Rule.Until;
            if (!isOver && next is not null && Make(uow, actor, series, next) is not null)
                made++;
        }
        else
        {
            foreach (var one in Planned(series, there, week, today).TakeWhile(one => one.DueDate <= today.AddDays(series.DaysAhead)))
                if (Make(uow, actor, series, one) is not null)
                    made++;
            isOver = !Planned(series, Occurrences(connection, seriesId), week, today).Any();
        }
        if (isOver || series.Problem is not null)
            connection.Execute("""UPDATE "TaskSeries" SET "IsOver" = @isOver, "Problem" = NULL WHERE "SeriesId" = @seriesId""", new { seriesId, isOver });
        return made;
    }

    /// <summary>Null as long as the last one is open.</summary>
    private static PlannedOccurrence? AfterLast(TaskSeries series, List<Occurrence> there, WorkWeek week, DateOnly today)
    {
        if (there.FirstOrDefault() is not { } last || (last.TaskId is not null && TaskState.IsOpen(last.State) && !last.IsArchived))
            return null;
        var done = last.CompletedDate is DateTime moment ? DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(moment, DateTimeKind.Utc), ReaderZone.Of(series.TimeZone)))
            : last.IsSkipped ? last.Day : today;
        var day = series.Rule.After(done);
        // Somebody who is early does not get the same day again.
        if (day <= last.Day)
            day = last.Day.AddDays(1);
        if (day < series.NotBefore)
            day = series.NotBefore;
        return new() { Day = day, DueDate = series.Rule.DueOn(day, week) };
    }

    private int? Make(IUnitOfWork uow, TaskActor actor, TaskSeries series, PlannedOccurrence planned)
    {
        var connection = uow.Connection;
        if (connection.Execute("""INSERT INTO "TaskOccurrences" ("SeriesId", "Day") VALUES (@SeriesId, @Day) ON CONFLICT DO NOTHING""", new { series.SeriesId, planned.Day }) == 0)
            return null;
        var task = new TaskRow { DueDate = planned.DueDate };
        if (series.Template.SpanDays is int span)
            task.StartDate = planned.DueDate.AddDays(-span);
        foreach (var field in Kept.Where(series.Template.Task.IsAssigned))
            field.AsObject(task, field.AsObject(series.Template.Task));
        var id = desk.Create(uow, actor, task);
        connection.Execute("""UPDATE "TaskOccurrences" SET "TaskId" = @id WHERE "SeriesId" = @SeriesId AND "Day" = @Day""", new { id, series.SeriesId, planned.Day });
        if (ListsFrom(connection, series, planned, id) is int from)
            ChecklistDesk.Copy(connection, actors, from, id);
        return id;
    }

    /// <summary>
    /// The latest one before it whose checklists everybody who sees the new task may see too. Somebody can make a single one narrower than its
    /// series and write into it what the others must not read.
    /// </summary>
    private int? ListsFrom(IDbConnection connection, TaskSeries series, PlannedOccurrence planned, int taskId)
    {
        const int Most = 20;
        var earlier = connection.Query<int>($"""
            SELECT t."TaskId" FROM "TaskOccurrences" o JOIN "Tasks" t USING ("TaskId") JOIN "Tasks" n ON n."TaskId" = @taskId
            WHERE o."SeriesId" = @SeriesId AND o."Day" < @Day AND (n."Visibility" IN ('{TaskVisibility.Private}', '{TaskVisibility.People}') OR t."Visibility" = '{TaskVisibility.Company}'
                OR (t."Visibility" = n."Visibility" AND t."ProjectId" IS NOT DISTINCT FROM n."ProjectId" AND t."TeamId" IS NOT DISTINCT FROM n."TeamId"))
            ORDER BY o."Day" DESC LIMIT {Most}
            """, new { taskId, series.SeriesId, planned.Day }).ToList();
        if (earlier.Count == 0)
            return null;
        var seen = connection.Query<int>("""
            SELECT "OwnerId" FROM "Tasks" WHERE "TaskId" = @taskId UNION SELECT "AssigneeId" FROM "Tasks" WHERE "TaskId" = @taskId AND "AssigneeId" IS NOT NULL UNION SELECT "UserId" FROM "TaskPeople" WHERE "TaskId" = @taskId
            """, new { taskId }).ToList().Select(person => TaskAccess.RightsTo(connection, actors.Of(connection, person), earlier)).ToList();
        return earlier.Where(one => seen.TrueForAll(rights => rights.ContainsKey(one))).Select(one => (int?)one).FirstOrDefault();
    }

    private static SeriesTemplate TemplateOf(TaskRow task)
    {
        var template = new SeriesTemplate { SpanDays = task.StartDate is DateOnly start ? task.DueDate!.Value.DayNumber - start.DayNumber : null };
        foreach (var field in Kept.Where(field => field.AsObject(task) is not null))
            field.AsObject(template.Task, field.AsObject(task));
        return template;
    }

    /// <summary>The series before the task, as everywhere here.</summary>
    private (TaskSeries? Series, TaskRow Task) Locked(IUnitOfWork uow, TaskActor actor, int taskId, int? version)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var connection = uow.Connection;
        desk.Seen(connection, actor, taskId, null);
        var series = SeriesOf(connection, taskId) is int id ? Read(connection, id, isLocking: true) : null;
        var task = parts.LockToChange(connection, actor, taskId);
        // Somebody else may have made a series of it a moment ago.
        if (series?.SeriesId != SeriesOf(connection, taskId) || (series is not null && version is not null && version != series.Version))
            throw DataValidation.ConcurrencyConflictError(parts.Texts);
        // What comes next is decided by whoever may change the latest one, not by somebody who only had an old one.
        if (series is not null && Occurrences(connection, series.SeriesId).Find(one => one.TaskId is not null && one.TaskId != taskId && !one.IsArchived) is { } latest)
        {
            var rights = TaskAccess.RightsTo(connection, actor, [latest.TaskId!.Value]);
            if (!rights.TryGetValue(latest.TaskId.Value, out var own) || !own.MayEdit)
                throw parts.Refuse("AccessDenied", null, TaskRuleTexts.NotYours);
        }
        return (series, task);
    }

    private (TaskSeries Series, TaskRow Task) LockedSeries(IUnitOfWork uow, TaskActor actor, int taskId, int? version)
    {
        var (series, task) = Locked(uow, actor, taskId, version);
        return (series ?? throw parts.Refuse("NoSeries", null, RecurrenceTexts.NoSeries), task);
    }

    /// <summary>For the history and the audit log, short and without a language.</summary>
    private static string Line(RecurrenceRule rule) => string.Join(' ', new[]
    {
        $"{rule.Every}×{rule.Unit}", rule.Weekdays.Count > 0 && rule.Unit == RecurrenceUnit.Week ? string.Join(',', rule.Weekdays) : null,
        rule.Unit != RecurrenceUnit.Month ? null : rule.InMonth == RecurrenceInMonth.Weekday ? $"{rule.Nth}/{rule.Weekday}" : rule.InMonth == RecurrenceInMonth.Date ? $"{rule.MonthDay ?? rule.From.Day}" : rule.InMonth,
        rule.OnDayOff == RecurrenceDayOff.Keep ? null : rule.OnDayOff, rule.AfterCompletion ? "after" : null, $"{rule.From:yyyy-MM-dd}…{rule.Until:yyyy-MM-dd}", rule.Times is null ? null : $"#{rule.Times}",
    }.OfType<string>());

    private void Tell(IUnitOfWork uow, TaskActor actor, TaskRow task, string? old, string? now)
    {
        if (old != now)
            parts.Tell(uow, actor, task, EventKind, [new() { Field = nameof(AuditFieldTexts.Recurrence), Old = old, New = now }]);
    }
}
