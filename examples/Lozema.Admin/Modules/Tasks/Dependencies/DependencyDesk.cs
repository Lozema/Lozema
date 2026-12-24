using System.Data;
using Lozema.Admin.Audit;

namespace Lozema.Admin.Tasks;

/// <summary>One link of a task, seen from it.</summary>
public sealed class DependencyLine
{
    /// <summary>Null for a task that waits for this one: only from there it can be changed.</summary>
    public int? DependencyId { get; set; }
    /// <summary>One of <see cref="DependencyKind"/>.</summary>
    public string Kind { get; set; } = "";
    public int LagDays { get; set; }
    /// <summary>The reader does not see the other task. Then nothing below is told except whether it is open.</summary>
    public bool IsHidden { get; set; }
    public bool IsOpen { get; set; }
    public int? TaskId { get; set; }
    public string? Title { get; set; }
    public string? State { get; set; }
    public string? StatusName { get; set; }
    public string? StatusTone { get; set; }
    public DateOnly? StartDate { get; set; }
    public DateOnly? DueDate { get; set; }
}

/// <summary>TM-08.4. The only place that writes which task waits for which.</summary>
public sealed class DependencyDesk(TaskParts parts, TimeProvider clock)
{
    /// <summary>In "TaskEvents".</summary>
    public const string EventKind = "dependency";
    public const int MostLag = 365, MostOfOneTask = 50;

    private static readonly string Closed = $"('{TaskState.Done}', '{TaskState.Cancelled}')";

    /// <summary>
    /// A task that stands still: its status says so, or something that has to happen before its start or its end has not happened. A
    /// condition on "Tasks", for lists and searches. It tells that a task waits and never for what.
    /// </summary>
    /// <param name="alias">The name of "Tasks" in the query.</param>
    public static string IsBlocked(string alias) => $"""
        ({alias}."State" = '{TaskState.Blocked}' OR ({alias}."State" NOT IN {Closed} AND {alias}."TaskId" IN (
            SELECT w."TaskId" FROM "TaskDependencies" w JOIN "Tasks" b ON b."TaskId" = w."BeforeId"
            WHERE w."Kind" = '{DependencyKind.FinishToStart}' AND b."ArchivedDate" IS NULL AND b."State" NOT IN {Closed})))
        """;

    /// <summary>What the task waits for, and what waits for it. The caller has asked already whether the reader may see the task.</summary>
    public static (IReadOnlyList<DependencyLine> Before, IReadOnlyList<DependencyLine> After) Read(IDbConnection connection, TaskActor actor, int taskId)
    {
        ArgumentNullException.ThrowIfNull(actor);
        var before = Lines("BeforeId", "TaskId", "true");
        // Somebody who made their own task wait for this one has told nobody here about it, so what the reader does not see is left out.
        var after = Lines("TaskId", "BeforeId", "false");
        foreach (var line in after)
            line.DependencyId = null;
        return (before, after);

        List<DependencyLine> Lines(string other, string own, string withHidden) => [.. connection.Query<DependencyLine>($"""
            SELECT d."DependencyId", d."Kind", d."LagDays"::int AS "LagDays", NOT seen.yes AS "IsHidden", (t."State" NOT IN {Closed} AND t."ArchivedDate" IS NULL) AS "IsOpen", CASE WHEN seen.yes THEN t."TaskId" END AS "TaskId",
                CASE WHEN seen.yes THEN t."Title" END AS "Title", CASE WHEN seen.yes THEN t."State" END AS "State", CASE WHEN seen.yes THEN {TaskDesk.Name("s")} END AS "StatusName",
                CASE WHEN seen.yes THEN s."Tone" END AS "StatusTone", CASE WHEN seen.yes THEN t."StartDate" END AS "StartDate", CASE WHEN seen.yes THEN t."DueDate" END AS "DueDate"
            FROM "TaskDependencies" d JOIN "Tasks" t ON t."TaskId" = d."{other}" JOIN "TaskStatuses" s ON s."StatusId" = t."StatusId", LATERAL (SELECT {TaskAccess.SeesTask(actor, "t")} AS yes) seen
            WHERE d."{own}" = @taskId AND (seen.yes OR {withHidden}) ORDER BY d."DependencyId"
            """, new { taskId })];
    }

    /// <summary>Makes a task wait for another one. The person has to be allowed to change the one that waits, and to see the other.</summary>
    public int Add(IUnitOfWork uow, TaskActor actor, int taskId, int beforeId, string? kind, int lagDays)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        var connection = uow.Connection;
        Settle(kind, lagDays);
        // One at a time in a company, or two people could each add one half of a circle.
        LockAll(connection, actor);
        var task = parts.LockToChange(connection, actor, taskId);
        if (!TaskAccess.RightsTo(connection, actor, [beforeId]).ContainsKey(beforeId))
            throw parts.Refuse("EntityNotFound", "BeforeId", TaskRuleTexts.NoSuchTask);
        if (IsCircle(connection, taskId, beforeId))
            throw parts.Refuse("Circle", "BeforeId", DependencyTexts.Circle);
        if (IsOwnTree(connection, taskId, beforeId))
            throw parts.Refuse("OwnTree", "BeforeId", DependencyTexts.OwnTree);
        if (connection.Query<int>("""SELECT count(*)::int FROM "TaskDependencies" WHERE "TaskId" = @taskId""", new { taskId }).Single() >= MostOfOneTask)
            throw parts.Refuse("TooMany", "BeforeId", DependencyTexts.TooMany, MostOfOneTask);
        var id = connection.Query<int?>("""
            INSERT INTO "TaskDependencies" ("TaskId", "BeforeId", "Kind", "LagDays", "InsertDate", "InsertUserId") VALUES (@taskId, @beforeId, @kind, @lag, @now, @UserId)
            ON CONFLICT DO NOTHING RETURNING "DependencyId"
            """, new { taskId, beforeId, kind, lag = (short)lagDays, now = clock.GetUtcNow(), actor.UserId }).FirstOrDefault() ?? throw parts.Refuse("AlreadyThere", "BeforeId", DependencyTexts.AlreadyThere);
        Tell(uow, actor, task, null, Line(beforeId, kind!, lagDays));
        return id;
    }

    public void Change(IUnitOfWork uow, TaskActor actor, int dependencyId, string? kind, int lagDays)
    {
        Settle(kind, lagDays);
        var (task, old) = Lock(uow, actor, dependencyId);
        var (before, after) = (Line(old.BeforeId, old.Kind, old.LagDays), Line(old.BeforeId, kind!, lagDays));
        if (before == after)
            return;
        uow.Connection.Execute("""UPDATE "TaskDependencies" SET "Kind" = @kind, "LagDays" = @lag WHERE "DependencyId" = @dependencyId""", new { dependencyId, kind, lag = (short)lagDays });
        Tell(uow, actor, task, before, after);
    }

    public void Remove(IUnitOfWork uow, TaskActor actor, int dependencyId)
    {
        var (task, old) = Lock(uow, actor, dependencyId);
        uow.Connection.Execute("""DELETE FROM "TaskDependencies" WHERE "DependencyId" = @dependencyId""", new { dependencyId });
        Tell(uow, actor, task, Line(old.BeforeId, old.Kind, old.LagDays), null);
    }

    private sealed class Stored
    {
        public int TaskId { get; set; }
        public int BeforeId { get; set; }
        public string Kind { get; set; } = "";
        public int LagDays { get; set; }
    }

    private (TaskRow Task, Stored Dependency) Lock(IUnitOfWork uow, TaskActor actor, int dependencyId)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var found = Read();
        if (found is null || !TaskAccess.RightsTo(uow.Connection, actor, [found.TaskId]).ContainsKey(found.TaskId))
            throw parts.Refuse("EntityNotFound", null, DependencyTexts.NoSuchDependency);
        var task = parts.LockToChange(uow.Connection, actor, found.TaskId);
        return (task, Read() ?? throw parts.Refuse("EntityNotFound", null, DependencyTexts.NoSuchDependency));

        Stored? Read() => uow.Connection.Query<Stored>("""SELECT "TaskId", "BeforeId", "Kind", "LagDays"::int AS "LagDays" FROM "TaskDependencies" WHERE "DependencyId" = @dependencyId""", new { dependencyId }).FirstOrDefault();
    }

    private void Settle(string? kind, int lagDays)
    {
        if (kind is null || !StringEnum.GetValues<DependencyKind>().Contains(kind))
            throw parts.Refuse("WrongValue", "Kind", DependencyTexts.WrongKind);
        if (lagDays is < -MostLag or > MostLag)
            throw parts.Refuse("WrongValue", "LagDays", DependencyTexts.WrongLag, -MostLag, MostLag);
    }

    private static void LockAll(IDbConnection connection, TaskActor actor) => connection.Execute("""SELECT pg_advisory_xact_lock(hashtext('Tasks.Dependencies'), @CompanyId)""", new { actor.CompanyId });

    /// <summary>Whether the first one waits already, over any number of steps, for the task that shall wait for it.</summary>
    private static bool IsCircle(IDbConnection connection, int taskId, int beforeId) => taskId == beforeId || connection.Query<int>("""
        WITH RECURSIVE earlier AS (
            SELECT "BeforeId" FROM "TaskDependencies" WHERE "TaskId" = @beforeId
            UNION SELECT d."BeforeId" FROM "TaskDependencies" d JOIN earlier e ON d."TaskId" = e."BeforeId")
        SELECT 1 FROM earlier WHERE "BeforeId" = @taskId LIMIT 1
        """, new { taskId, beforeId }).Any();

    private static bool IsOwnTree(IDbConnection connection, int one, int other) => connection.Query<int>("""
        WITH RECURSIVE up AS (
            SELECT "TaskId" AS start, "ParentId" FROM "Tasks" WHERE "TaskId" IN (@one, @other)
            UNION SELECT u.start, t."ParentId" FROM "Tasks" t JOIN up u ON t."TaskId" = u."ParentId")
        SELECT 1 FROM up WHERE (start = @one AND "ParentId" = @other) OR (start = @other AND "ParentId" = @one) LIMIT 1
        """, new { one, other }).Any();

    /// <summary>With the number of the other task and never its title: not everybody who reads the history sees that one.</summary>
    private static string Line(int taskId, string kind, int lag) => $"T-{taskId} {kind.ToUpperInvariant()}{(lag == 0 ? "" : lag.ToString("+0;-0", CultureInfo.InvariantCulture))}";

    private void Tell(IUnitOfWork uow, TaskActor actor, TaskRow task, string? old, string? now) =>
        parts.Tell(uow, actor, task, EventKind, [new() { Field = nameof(AuditFieldTexts.WaitsFor), Old = old, New = now }]);
}

/// <summary>
/// When a task is completed or cancelled, each task that waited only for this one still gets the event <see cref="Unblocked"/>. Notices and rules listen for it as
/// for any other event of that task.
/// </summary>
public sealed class DependencyWatch(IServiceProvider services) : ITaskListener
{
    /// <summary>In "TaskEvents": nothing that this task waits for is open any more. "To" is the task that was the last one.</summary>
    public const string Unblocked = "unblocked";

    public void Happened(IUnitOfWork uow, TaskActor actor, TaskRow task, IReadOnlyList<TaskEvent> events)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(task);
        if (!events.Any(one => one.Kind == TaskEventKinds.Status && TaskState.IsOpen(one.Data.FromState) && !TaskState.IsOpen(one.Data.ToState)))
            return;
        var free = uow.Connection.Query<int>($"""
            SELECT t."TaskId" FROM "TaskDependencies" d JOIN "Tasks" t USING ("TaskId")
            WHERE d."BeforeId" = @TaskId AND d."Kind" = '{DependencyKind.FinishToStart}' AND t."ArchivedDate" IS NULL AND t."State" NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}')
                AND NOT EXISTS (SELECT 1 FROM "TaskDependencies" o JOIN "Tasks" b ON b."TaskId" = o."BeforeId"
                    WHERE o."TaskId" = d."TaskId" AND o."Kind" = '{DependencyKind.FinishToStart}' AND b."ArchivedDate" IS NULL AND b."State" NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}'))
            ORDER BY t."TaskId"
            """, new { task.TaskId }).ToList();
        if (free.Count == 0)
            return;
        // The events ask for all listeners, so this one cannot ask for the events when it is made.
        var tell = services.GetRequiredService<TaskEvents>();
        foreach (var id in free)
            tell.Tell(uow, actor, TaskDesk.Read(uow.Connection, id)!, [(Unblocked, new() { To = task.TaskId!.Value.ToString(CultureInfo.InvariantCulture) })]);
    }
}
