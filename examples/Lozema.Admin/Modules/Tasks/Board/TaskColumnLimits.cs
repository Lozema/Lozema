using System.Data;
using System.Diagnostics;

namespace Lozema.Admin.Tasks;

public sealed class TaskColumnLimit
{
    public int StatusId { get; set; }
    public int Most { get; set; }
    public bool Refuses { get; set; }
    /// <summary>The tasks in it that this reader may see, whatever the filters of the board are.</summary>
    public int Used { get; set; }
}

/// <summary>
/// The most cards that a status of a project should hold. Going over it warns, or refuses the card, as the manager chose. It holds for every
/// way into the status: the board, a list, several at once, a rule. Private tasks are never counted and never refused, because a full column
/// would tell others that they exist.
/// </summary>
public sealed class TaskColumnLimits(ITextLocalizer texts) : ITaskListener
{
    private const int Highest = 1000;
    private static readonly TimeSpan LongestWait = TimeSpan.FromSeconds(2), Pause = TimeSpan.FromMilliseconds(25);

    private const string Counted = $"""t."ArchivedDate" IS NULL AND t."Visibility" <> '{TaskVisibility.Private}'""";

    private sealed class Known
    {
        public int Level { get; set; }
        public int? StatusId { get; set; }
        public int Most { get; set; }
        public bool Refuses { get; set; }
        public int Used { get; set; }
    }

    /// <summary>What this person is in the project, which is null when the project does not exist for them, and its limits.</summary>
    public static (ProjectLevel? Level, Dictionary<string, TaskColumnLimit> Limits) Of(IDbConnection connection, TaskActor actor, int projectId)
    {
        var known = connection.Query<Known>($"""
            SELECT {TaskAccess.LevelIn(actor, "q.\"ProjectId\"")} AS "Level", l."StatusId", COALESCE(l."Most", 0) AS "Most", COALESCE(l."Refuses", false) AS "Refuses",
                CASE WHEN l."StatusId" IS NULL THEN 0 ELSE (SELECT count(*)::int FROM "Tasks" t WHERE t."ProjectId" = l."ProjectId" AND t."StatusId" = l."StatusId" AND {Counted} AND {TaskAccess.SeesTask(actor, "t")}) END AS "Used"
            FROM "Projects" q LEFT JOIN "TaskColumnLimits" l USING ("ProjectId") WHERE q."ProjectId" = @projectId AND {TaskAccess.SeesProject(actor, "q")}
            """, new { projectId }).ToList();
        return ((ProjectLevel?)known.FirstOrDefault()?.Level, known.Where(one => one.StatusId is not null).ToDictionary(one => one.StatusId!.Value.ToString(CultureInfo.InvariantCulture),
            one => new TaskColumnLimit { StatusId = one.StatusId!.Value, Most = one.Most, Refuses = one.Refuses, Used = one.Used }));
    }

    public static bool MayChange(TaskActor actor, ProjectLevel? level)
    {
        ArgumentNullException.ThrowIfNull(actor);
        return level is ProjectLevel.Manager && actor.Has(TaskPermissions.Projects);
    }

    public void Set(IUnitOfWork uow, TaskActor actor, TaskLimitRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(request);
        var connection = uow.Connection;
        var level = TaskAccess.LevelOf(connection, actor, request.ProjectId);
        if (level is null)
            throw new ValidationError("NoSuchProject", nameof(request.ProjectId), TaskRuleTexts.NoSuchProject.ToString(texts));
        if (!MayChange(actor, level))
            throw new ValidationError("AccessDenied", null, TaskViewTexts.OnlyManagers.ToString(texts));
        if (!connection.Query<int>("""SELECT 1 FROM "TaskStatuses" s JOIN "Projects" p USING ("WorkflowId") WHERE p."ProjectId" = @ProjectId AND s."StatusId" = @StatusId""", new { request.ProjectId, request.StatusId }).Any())
            throw new ValidationError("WrongStatus", nameof(request.StatusId), TaskRuleTexts.WrongStatus.ToString(texts));
        if (request.Most is null)
        {
            connection.Execute("""DELETE FROM "TaskColumnLimits" WHERE "ProjectId" = @ProjectId AND "StatusId" = @StatusId""", new { request.ProjectId, request.StatusId });
            return;
        }
        if (request.Most is < 1 or > Highest)
            throw new ValidationError("WrongValue", nameof(request.Most), string.Format(CultureInfo.CurrentCulture, TaskViewTexts.WrongLimit.ToString(texts), Highest));
        connection.Execute("""
            INSERT INTO "TaskColumnLimits" ("ProjectId", "StatusId", "Most", "Refuses") VALUES (@ProjectId, @StatusId, @Most, @Refuses)
            ON CONFLICT ("ProjectId", "StatusId") DO UPDATE SET "Most" = excluded."Most", "Refuses" = excluded."Refuses"
            """, new { request.ProjectId, request.StatusId, request.Most, request.Refuses });
    }

    public void Check(IUnitOfWork uow, TaskActor actor, TaskRow? before, TaskRow after)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(after);
        if (!IsIn(after) || (before is not null && IsIn(before) && before.ProjectId == after.ProjectId && before.StatusId == after.StatusId))
            return;
        var place = new { after.ProjectId, after.StatusId, id = after.TaskId ?? 0 };
        var connection = uow.Connection;
        if (connection.Query<int?>("""SELECT "Most" FROM "TaskColumnLimits" WHERE "ProjectId" = @ProjectId AND "StatusId" = @StatusId AND "Refuses" """, place).FirstOrDefault() is not int most)
            return;
        TakeTurn(connection, place);
        if (connection.Query<int>($"""SELECT count(*)::int FROM "Tasks" t WHERE t."ProjectId" = @ProjectId AND t."StatusId" = @StatusId AND t."TaskId" <> @id AND {Counted}""", place).Single() < most)
            return;
        var name = connection.Query<string>($"""SELECT {TaskDesk.Name("s")} FROM "TaskStatuses" s WHERE s."StatusId" = @StatusId""", place).Single();
        throw new ValidationError("ColumnFull", nameof(TaskRow.StatusId), string.Format(CultureInfo.CurrentCulture, TaskViewTexts.ColumnFull.ToString(texts), name, most));

        static bool IsIn(TaskRow task) => task.ProjectId is not null && task.ArchivedDate is null && task.Visibility != TaskVisibility.Private;
    }

    /// <summary>
    /// One card after the other into a full column, or two would take the last place. The task is locked already, and somebody who changes many
    /// tasks may hold the column and wait for this one. So this asks for a while and then gives up, and never waits in the database.
    /// </summary>
    private void TakeTurn(IDbConnection connection, object place)
    {
        for (var since = Stopwatch.StartNew(); !connection.Query<bool>("""SELECT pg_try_advisory_xact_lock(hashtext('Tasks.Column'), @StatusId # @ProjectId)""", place).Single(); Thread.Sleep(Pause))
            if (since.Elapsed > LongestWait)
                throw new ValidationError("ColumnBusy", nameof(TaskRow.StatusId), TaskViewTexts.ColumnBusy.ToString(texts));
    }
}
