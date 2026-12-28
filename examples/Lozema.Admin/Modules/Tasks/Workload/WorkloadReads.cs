using System.Data;

namespace Lozema.Admin.Tasks;

/// <summary>A day or a week of the table.</summary>
public sealed class WorkloadColumn
{
    public required DateOnly First { get; init; }
    public required DateOnly Last { get; init; }
    /// <summary>Work time of one person that is left from today on, without holidays. The same for everybody.</summary>
    public required int Capacity { get; init; }
}

public sealed class WorkloadPerson
{
    public required int UserId { get; init; }
    public required string Name { get; init; }
    /// <summary>For each column, everything together.</summary>
    public required IReadOnlyList<int> Planned { get; init; }
    /// <summary>What of it belongs to tasks that the reader may not see. Nothing else is told about them.</summary>
    public required int Hidden { get; init; }
    /// <summary>Open work without a due day, which stands in no column.</summary>
    public required int Undated { get; init; }
    /// <summary>Open tasks without an estimate that the reader may see. They count nothing.</summary>
    public required int NoEstimate { get; init; }
}

public sealed class WorkloadTask
{
    public required int TaskId { get; init; }
    public required string Title { get; init; }
    public string? ProjectName { get; init; }
    public DateOnly? DueDate { get; init; }
    /// <summary>The share of this person in the columns. Null without an estimate.</summary>
    public int? Planned { get; init; }
    /// <summary>The share of this person in everything that is left. Null without an estimate.</summary>
    public int? Left { get; init; }
}

public sealed class WorkloadTeam
{
    public int TeamId { get; set; }
    public string Name { get; set; } = "";
}

/// <summary>
/// The work that is still to be done, by person. What is left of a task is its estimate without the hours that are written down and without the estimates of its subtasks, and it is
/// divided equally among those it is assigned to. Private tasks are left out: they are nobody else's business, not even as a number.
/// </summary>
public static class WorkloadReads
{
    public const int MostPeople = 300;

    private sealed class Person
    {
        public int UserId { get; set; }
        public string Name { get; set; } = "";
    }

    private sealed class Share
    {
        public int UserId { get; set; }
        /// <summary>Empty when the reader may not see the task.</summary>
        public int? TaskId { get; set; }
        public string? Title { get; set; }
        public string? ProjectName { get; set; }
        public DateOnly? StartDate { get; set; }
        public DateOnly? DueDate { get; set; }
        public bool HasEstimate { get; set; }
        public int Minutes { get; set; }
    }

    /// <summary>The teams among which the reader can choose.</summary>
    public static IReadOnlyList<WorkloadTeam> Teams(IDbConnection connection, TaskActor actor)
    {
        ArgumentNullException.ThrowIfNull(actor);
        return [.. connection.Query<WorkloadTeam>($"""
            SELECT t."TeamId", {TaskDesk.Name("t")} AS "Name" FROM "Teams" t WHERE t."IsActive" = 1 AND t."CompanyId" = {actor.CompanyId}
                AND ({(actor.HasAll ? "true" : "false")} OR EXISTS (SELECT 1 FROM "TeamMembers" l WHERE l."TeamId" = t."TeamId" AND l."UserId" = {actor.UserId} AND l."IsLead")) ORDER BY 2, 1
            """)];
    }

    /// <summary>By name and never by the amount of work: this is no order of rank.</summary>
    public static (IReadOnlyList<WorkloadPerson> People, bool HasMore) People(IDbConnection connection, TaskActor actor, WorkWeek week, DateOnly today, IReadOnlyList<WorkloadColumn> columns, int? teamId)
    {
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(columns);
        var people = connection.Query<Person>($"""
            SELECT u."UserId", u."DisplayName" AS "Name" FROM "Users" u WHERE u."IsActive" = 1 AND {TimeAccess.Leads(actor, "u.\"UserId\"")}
                AND (@teamId::int IS NULL OR EXISTS (SELECT 1 FROM "TeamMembers" m WHERE m."TeamId" = @teamId AND m."UserId" = u."UserId"))
                AND (EXISTS (SELECT 1 FROM "TeamMembers" m JOIN "Teams" t ON t."TeamId" = m."TeamId" AND t."IsActive" = 1 AND t."CompanyId" = {actor.CompanyId} WHERE m."UserId" = u."UserId")
                    OR u."UserId" IN (SELECT a."UserId" FROM ({Assigned(actor)}) a))
            ORDER BY u."DisplayName", u."UserId" LIMIT {MostPeople + 1}
            """, new { teamId }).ToList();
        var shown = people.Take(MostPeople).ToList();
        var shares = Shares(connection, actor, [.. shown.Select(one => one.UserId)]).ToLookup(one => one.UserId);
        return ([.. shown.Select(one =>
        {
            var planned = new int[columns.Count];
            var (hidden, undated) = (0, 0);
            foreach (var share in shares[one.UserId])
            {
                if (share.DueDate is null)
                    undated += share.Minutes;
                foreach (var (column, minutes) in InColumns(week, today, columns, share))
                {
                    planned[column] += minutes;
                    hidden += share.TaskId is null ? minutes : 0;
                }
            }
            return new WorkloadPerson { UserId = one.UserId, Name = one.Name, Planned = planned, Hidden = hidden, Undated = undated, NoEstimate = shares[one.UserId].Count(share => share.TaskId is not null && !share.HasEstimate) };
        })], people.Count > MostPeople);
    }

    /// <summary>The tasks behind the numbers of one person, as far as the reader may see them. Null when that person is not theirs to see.</summary>
    public static IReadOnlyList<WorkloadTask>? Tasks(IDbConnection connection, TaskActor actor, WorkWeek week, DateOnly today, IReadOnlyList<WorkloadColumn> columns, int userId)
    {
        if (!connection.Query<int>($"""SELECT u."UserId" FROM "Users" u WHERE u."UserId" = @userId AND {TimeAccess.Leads(actor, "u.\"UserId\"")}""", new { userId }).Any())
            return null;
        return [.. Shares(connection, actor, [userId]).Where(share => share.TaskId is not null).Select(share => new WorkloadTask
        {
            TaskId = share.TaskId!.Value, Title = share.Title!, ProjectName = share.ProjectName, DueDate = share.DueDate,
            Planned = share.HasEstimate ? InColumns(week, today, columns, share).Sum(one => one.Minutes) : null, Left = share.HasEstimate ? share.Minutes : null,
        })];
    }

    private static IEnumerable<(int Column, int Minutes)> InColumns(WorkWeek week, DateOnly today, IReadOnlyList<WorkloadColumn> columns, Share share) =>
        WorkloadPlan.Spread(week, today, share.StartDate, share.DueDate, share.Minutes)
            .Select(one => (Column: columns.TakeWhile(column => column.Last < one.Day).Count(), one.Day, one.Minutes))
            .Where(one => one.Column < columns.Count && columns[one.Column].First <= one.Day).Select(one => (one.Column, one.Minutes));

    private static string Assigned(TaskActor actor) => $"""
        SELECT t."TaskId", t."AssigneeId" AS "UserId" FROM "Tasks" t WHERE t."AssigneeId" IS NOT NULL AND {IsOpen("t", actor)}
        UNION SELECT p."TaskId", p."UserId" FROM "TaskPeople" p JOIN "Tasks" t ON t."TaskId" = p."TaskId" WHERE p."Role" = '{TaskPersonRole.Assignee}' AND {IsOpen("t", actor)}
        """;

    private static string IsOpen(string task, TaskActor actor) =>
        $"""({task}."CompanyId" = {actor.CompanyId} AND {task}."State" NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}') AND {task}."ArchivedDate" IS NULL AND {task}."Visibility" <> '{TaskVisibility.Private}')""";

    /// <summary>What is left of each open task for each of these people. Minutes that do not divide go to those with the smallest numbers, so nothing is lost.</summary>
    private static IEnumerable<Share> Shares(IDbConnection connection, TaskActor actor, int[] userIds) => connection.Query<Share>($"""
        WITH a AS (SELECT x."TaskId", x."UserId", row_number() OVER (PARTITION BY x."TaskId" ORDER BY x."UserId") AS "Place", count(*) OVER (PARTITION BY x."TaskId") AS "People" FROM ({Assigned(actor)}) x),
        o AS (SELECT t.*, GREATEST(0, t."EstimatedMinutes"
                - COALESCE((SELECT sum(e."Minutes") FROM "TimeEntries" e WHERE e."TaskId" = t."TaskId"), 0)
                - COALESCE((SELECT sum(c."EstimatedMinutes") FROM "Tasks" c WHERE c."ParentId" = t."TaskId" AND c."ArchivedDate" IS NULL AND c."State" <> '{TaskState.Cancelled}'), 0))::int AS "Left"
            FROM "Tasks" t WHERE t."TaskId" IN (SELECT a."TaskId" FROM a WHERE a."UserId" = ANY(@userIds)))
        SELECT a."UserId", v."TaskId", v."Title", p."Name" AS "ProjectName", o."StartDate", o."DueDate", o."EstimatedMinutes" IS NOT NULL AS "HasEstimate",
            COALESCE(o."Left" / a."People" + CASE WHEN a."Place" <= o."Left" % a."People" THEN 1 ELSE 0 END, 0)::int AS "Minutes"
        FROM a JOIN o ON o."TaskId" = a."TaskId"
        LEFT JOIN "Tasks" v ON v."TaskId" = o."TaskId" AND {TaskAccess.SeesTask(actor, "v")}
        LEFT JOIN "Projects" p ON p."ProjectId" = v."ProjectId" AND {TaskAccess.SeesProject(actor, "p")}
        WHERE a."UserId" = ANY(@userIds) ORDER BY o."DueDate" NULLS LAST, o."TaskId"
        """, new { userIds });
}
