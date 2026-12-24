using System.Data;

namespace Lozema.Admin.Tasks;

public sealed class TimeEntryItem
{
    public int TimeEntryId { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = "";
    /// <summary>With <see cref="Title"/> empty when the task is gone, or when the reader may not see it.</summary>
    public int? TaskId { get; set; }
    public string? Title { get; set; }
    public string? ProjectName { get; set; }
    public DateOnly Day { get; set; }
    public int Minutes { get; set; }
    /// <summary>Of somebody else only when the reader may see the task.</summary>
    public string? Note { get; set; }
    public bool IsBillable { get; set; }
    /// <summary>It was counted by the timer.</summary>
    public bool ByTimer { get; set; }
    public string State { get; set; } = "";
    public string? ReviewerName { get; set; }
    public string? ReviewNote { get; set; }
    public int Version { get; set; }
}

public sealed class TimerNow
{
    public int? TaskId { get; set; }
    /// <summary>Empty when the person may not see the task any more.</summary>
    public string? Title { get; set; }
    public DateOnly Day { get; set; }
    /// <summary>Counted until this answer.</summary>
    public int Seconds { get; set; }
    public bool IsRunning { get; set; }
}

public sealed class TimePerson
{
    public int UserId { get; set; }
    public string Name { get; set; } = "";
    /// <summary>In the period.</summary>
    public int Minutes { get; set; }
    public int Waiting { get; set; }
    /// <summary>The oldest day that waits for approval, in any period.</summary>
    public DateOnly? OldestWaiting { get; set; }
}

public sealed class TimeSum
{
    /// <summary>Of a task, a project or a person. Empty for what belongs to none of them.</summary>
    public int? Id { get; set; }
    public DateOnly? Day { get; set; }
    public string? Name { get; set; }
    public int Minutes { get; set; }
    public int Billable { get; set; }
    public int Approved { get; set; }
    /// <summary>Of tasks and projects.</summary>
    public int? Estimated { get; set; }
}

/// <summary>What people read about hours. Sums hold the hours of a task only for whoever may see that task, or the hours of that person.</summary>
public static class TimeReads
{
    public const int MostRows = 1000;

    public static IReadOnlyList<TimeEntryItem> Entries(IDbConnection connection, TaskActor actor, DateOnly from, DateOnly to, int? userId, int? taskId) =>
        [.. connection.Query<TimeEntryItem>($"""
            SELECT e."TimeEntryId", e."UserId", u."DisplayName" AS "UserName", t."TaskId", t."Title", p."Name" AS "ProjectName", e."Day", e."Minutes",
                CASE WHEN e."UserId" = {Me(actor)} OR t."TaskId" IS NOT NULL THEN e."Note" END AS "Note", e."IsBillable", e."StartedAt" IS NOT NULL AS "ByTimer", e."State", r."DisplayName" AS "ReviewerName", e."ReviewNote", e."Version"
            FROM "TimeEntries" e JOIN "Users" u ON u."UserId" = e."UserId" LEFT JOIN "Users" r ON r."UserId" = e."ReviewerId"
            LEFT JOIN "Tasks" t ON t."TaskId" = e."TaskId" AND {TaskAccess.SeesTask(actor, "t")}
            LEFT JOIN "Projects" p ON p."ProjectId" = t."ProjectId" AND {TaskAccess.SeesProject(actor, "p")}
            WHERE e."CompanyId" = {actor.CompanyId} AND {TimeAccess.SeesTimeOf(actor, "e.\"UserId\"")} AND e."Day" BETWEEN @from AND @to
                AND (@userId::int IS NULL OR e."UserId" = @userId) AND (@taskId::int IS NULL OR t."TaskId" = @taskId)
            ORDER BY e."Day" DESC, e."TimeEntryId" DESC LIMIT {MostRows}
            """, new { from, to, userId, taskId })];

    public static TimerNow? Timer(IDbConnection connection, TaskActor actor, DateTimeOffset now) =>
        connection.Query<TimerNow>($"""
            SELECT t."TaskId", t."Title", m."Day", m."Seconds" + CASE WHEN m."RunningSince" IS NULL THEN 0 ELSE GREATEST(0, floor(extract(epoch FROM @now - m."RunningSince")))::int END AS "Seconds", m."RunningSince" IS NOT NULL AS "IsRunning"
            FROM "TaskTimers" m LEFT JOIN "Tasks" t ON t."TaskId" = m."TaskId" AND {TaskAccess.SeesTask(actor, "t")} WHERE m."UserId" = {Me(actor)}
            """, new { now }).FirstOrDefault();

    /// <summary>The hours of everybody on tasks that the person may see. Whose they are is not told here.</summary>
    public static IReadOnlyDictionary<int, int> OfTasks(IDbConnection connection, TaskActor actor, IEnumerable<int> taskIds) =>
        connection.Query<TimeSum>($"""
            SELECT e."TaskId" AS "Id", sum(e."Minutes")::int AS "Minutes" FROM "TimeEntries" e JOIN "Tasks" t ON t."TaskId" = e."TaskId" AND {TaskAccess.SeesTask(actor, "t")}
            WHERE e."TaskId" = ANY(@ids) GROUP BY e."TaskId"
            """, new { ids = taskIds.Distinct().ToArray() }).ToDictionary(one => one.Id!.Value, one => one.Minutes);

    /// <summary>The same for projects that the person may see: as many hours as belong to tasks that they may see there.</summary>
    public static IReadOnlyDictionary<int, int> OfProjects(IDbConnection connection, TaskActor actor, IEnumerable<int> projectIds) =>
        connection.Query<TimeSum>($"""
            SELECT t."ProjectId" AS "Id", sum(e."Minutes")::int AS "Minutes" FROM "TimeEntries" e JOIN "Tasks" t ON t."TaskId" = e."TaskId" AND {TaskAccess.SeesTask(actor, "t")}
            JOIN "Projects" p ON p."ProjectId" = t."ProjectId" AND {TaskAccess.SeesProject(actor, "p")} WHERE t."ProjectId" = ANY(@ids) GROUP BY t."ProjectId"
            """, new { ids = projectIds.Distinct().ToArray() }).ToDictionary(one => one.Id!.Value, one => one.Minutes);

    /// <summary>The people whose hours this person reviews, by name.</summary>
    public static IReadOnlyList<TimePerson> People(IDbConnection connection, TaskActor actor, DateOnly from, DateOnly to) =>
        [.. connection.Query<TimePerson>($"""
            SELECT u."UserId", u."DisplayName" AS "Name", COALESCE(sum(e."Minutes") FILTER (WHERE e."Day" BETWEEN @from AND @to), 0)::int AS "Minutes",
                COALESCE(sum(e."Minutes") FILTER (WHERE e."Day" BETWEEN @from AND @to AND e."State" = '{TimeState.Submitted}'), 0)::int AS "Waiting", min(e."Day") FILTER (WHERE e."State" = '{TimeState.Submitted}') AS "OldestWaiting"
            FROM "Users" u JOIN "TimeEntries" e ON e."UserId" = u."UserId" AND e."CompanyId" = {actor.CompanyId}
            WHERE u."UserId" <> {Me(actor)} AND {TimeAccess.SeesTimeOf(actor, "u.\"UserId\"")} AND (e."State" = '{TimeState.Submitted}' OR e."Day" BETWEEN @from AND @to)
            GROUP BY u."UserId", u."DisplayName" ORDER BY u."DisplayName", u."UserId" LIMIT {MostRows}
            """, new { from, to })];

    /// <param name="scope">A word of <see cref="TimeScope"/>.</param>
    /// <param name="by">A word of <see cref="TimeGroup"/>.</param>
    public static IReadOnlyList<TimeSum> Sums(IDbConnection connection, TaskActor actor, DateOnly from, DateOnly to, string scope, string by)
    {
        var (key, name, estimated, order) = by switch
        {
            TimeGroup.Day => ("NULL::int", "NULL::text", "NULL::int", "e.\"Day\""),
            TimeGroup.Task => ("t.\"TaskId\"", "t.\"Title\"", "t.\"EstimatedMinutes\"", "\"Minutes\" DESC, \"Id\""),
            TimeGroup.Project => ("p.\"ProjectId\"", "p.\"Name\"", "p.\"EstimatedMinutes\"", "\"Minutes\" DESC, \"Id\""),
            // By name and never by the number of hours: this is no order of rank.
            TimeGroup.Person => ("u.\"UserId\"", "u.\"DisplayName\"", "NULL::int", "u.\"DisplayName\", u.\"UserId\""),
            _ => throw new ArgumentOutOfRangeException(nameof(by)),
        };
        var day = by == TimeGroup.Day ? "e.\"Day\"" : "NULL::date";
        var whose = scope switch
        {
            TimeScope.Mine => $"""e."UserId" = {Me(actor)}""",
            TimeScope.People => TimeAccess.SeesTimeOf(actor, "e.\"UserId\""),
            // Hours of everybody, as far as the reader sees the work. Hours on hidden work are not even counted.
            TimeScope.Work => "t.\"TaskId\" IS NOT NULL",
            _ => throw new ArgumentOutOfRangeException(nameof(scope)),
        };
        return [.. connection.Query<TimeSum>($"""
            SELECT {key} AS "Id", {day} AS "Day", {name} AS "Name", {estimated} AS "Estimated", sum(e."Minutes")::int AS "Minutes",
                COALESCE(sum(e."Minutes") FILTER (WHERE e."IsBillable"), 0)::int AS "Billable", COALESCE(sum(e."Minutes") FILTER (WHERE e."State" = '{TimeState.Approved}'), 0)::int AS "Approved"
            FROM "TimeEntries" e JOIN "Users" u ON u."UserId" = e."UserId"
            LEFT JOIN "Tasks" t ON t."TaskId" = e."TaskId" AND {TaskAccess.SeesTask(actor, "t")}
            LEFT JOIN "Projects" p ON p."ProjectId" = t."ProjectId" AND {TaskAccess.SeesProject(actor, "p")}
            WHERE e."CompanyId" = {actor.CompanyId} AND e."Day" BETWEEN @from AND @to AND {whose}
            GROUP BY 1, 2, 3, 4{(by == TimeGroup.Person ? ", u.\"UserId\", u.\"DisplayName\"" : "")} ORDER BY {order} LIMIT {MostRows}
            """, new { from, to })];
    }

    private static int Me(TaskActor actor)
    {
        ArgumentNullException.ThrowIfNull(actor);
        return actor.UserId;
    }
}

public static class TimeScope
{
    public const string Mine = "mine", People = "people", Work = "work";
}

public static class TimeGroup
{
    public const string Day = "day", Task = "task", Project = "project", Person = "person";
}
