using System.Data;
using Lozema.Admin.Audit;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>A task in a tree, with what a line of it shows.</summary>
public sealed class SubtaskNode
{
    public int TaskId { get; set; }
    /// <summary>The nearest task above it that the reader sees. Null for the first level.</summary>
    public int? ParentId { get; set; }
    /// <summary>1 for the first level.</summary>
    public int Level { get; set; }
    public string Title { get; set; } = "";
    public string Kind { get; set; } = "";
    public int StatusId { get; set; }
    public string StatusName { get; set; } = "";
    public string StatusTone { get; set; } = "";
    public string State { get; set; } = "";
    public string Priority { get; set; } = "";
    public string Visibility { get; set; } = "";
    public int? AssigneeId { get; set; }
    public string? AssigneeName { get; set; }
    public DateOnly? StartDate { get; set; }
    public DateOnly? DueDate { get; set; }
    public string? DueTime { get; set; }
    public DateTime? DueAt { get; set; }
    public int Version { get; set; }
    public bool MayEdit { get; set; }
}

public sealed class SubtaskTreeResponse : ServiceResponse
{
    /// <summary>In the order in which they are read: each task, then everything under it.</summary>
    public required IReadOnlyList<SubtaskNode> Tasks { get; init; }
    /// <summary>There are more than the answer holds.</summary>
    public required bool IsCut { get; init; }
}

public sealed class CompletionCheck
{
    public int TaskId { get; set; }
    /// <summary>Of those that the reader sees.</summary>
    public int OpenSubtasks { get; set; }
    public int OpenRequiredItems { get; set; }
    /// <summary>One of <see cref="WhenOpen"/>.</summary>
    public string WhenOpen { get; set; } = "";
}

public sealed class CompletionResponse : ServiceResponse
{
    /// <summary>Only tasks that have something open.</summary>
    public required IReadOnlyList<CompletionCheck> Tasks { get; init; }
}

public sealed class SubtaskRuleRequest : ServiceRequest
{
    /// <summary>Null for the company.</summary>
    public int? ProjectId { get; set; }
    public string? WhenOpen { get; set; }
}

public sealed class SubtaskRuleResponse : ServiceResponse
{
    /// <summary>What holds.</summary>
    public required string WhenOpen { get; init; }
    /// <summary>What the project says itself. Null when it follows the company.</summary>
    public required string? Own { get; init; }
    public required bool MayChange { get; init; }
}

/// <summary>
/// The tree under a task. Adding, moving, promoting and ordering subtasks are changes of tasks, so <see cref="TaskDesk"/> does them:
/// Task/Create and Task/Update with ParentId, and Task/Move.
/// </summary>
[Route("Services/Tasks/Subtask/[action]")]
[ConnectionKey("Default"), ServiceAuthorize(TaskPermissions.View)]
public sealed class SubtaskEndpoint(TaskActors actors, TaskDesk desk, SubtaskRules rules) : ServiceEndpoint
{
    private const int MostTasks = 2000;

    [HttpPost]
    public SubtaskTreeResponse Tree(IDbConnection connection, TaskIdRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        desk.Seen(connection, actor, request.TaskId, null);
        // The way from the top holds the place of every task above, so sorting by it puts each task right under its parent.
        var found = connection.Query<SubtaskNode>($"""
            WITH RECURSIVE below AS (
                SELECT t."TaskId", t."ParentId", ARRAY[t."Position"] AS way, ARRAY[t."TaskId"] AS ids FROM "Tasks" t WHERE t."ParentId" = @TaskId AND t."ArchivedDate" IS NULL
                UNION ALL SELECT t."TaskId", t."ParentId", b.way || t."Position", b.ids || t."TaskId" FROM "Tasks" t JOIN below b ON t."ParentId" = b."TaskId" WHERE t."ArchivedDate" IS NULL)
            SELECT t."TaskId", t."ParentId", t."Title", t."Kind", t."StatusId", {TaskDesk.Name("s")} AS "StatusName", s."Tone" AS "StatusTone", t."State", t."Priority", t."Visibility", t."AssigneeId", u."DisplayName" AS "AssigneeName",
                t."StartDate", t."DueDate", t."DueTime", t."DueAt", t."Version", cardinality(b.ids) AS "Level"
            FROM below b JOIN "Tasks" t USING ("TaskId") JOIN "TaskStatuses" s ON s."StatusId" = t."StatusId" LEFT JOIN "Users" u ON u."UserId" = t."AssigneeId"
            WHERE {TaskAccess.SeesTask(actor, "t")} ORDER BY b.way, b.ids LIMIT {MostTasks + 1}
            """, new { request.TaskId }).ToList();
        var isCut = found.Count > MostTasks;
        if (isCut)
            found.RemoveAt(MostTasks);
        Lift(connection, request.TaskId, found);
        var rights = TaskAccess.RightsTo(connection, actor, found.Select(node => node.TaskId));
        foreach (var node in found)
        {
            node.MayEdit = rights.TryGetValue(node.TaskId, out var one) && one.MayEdit;
            node.DueAt = node.DueAt is { } moment ? DateTime.SpecifyKind(moment, DateTimeKind.Utc) : null;
        }
        return new() { Tasks = found, IsCut = isCut };
    }

    /// <summary>A task under one that the reader does not see goes to the nearest one above that they do see.</summary>
    private static void Lift(IDbConnection connection, int top, List<SubtaskNode> found)
    {
        var levels = new Dictionary<int, int> { [top] = 0 };
        foreach (var node in found)
            levels[node.TaskId] = node.Level;
        var closed = found.Select(node => node.ParentId!.Value).Where(id => !levels.ContainsKey(id)).ToHashSet();
        var above = new Dictionary<int, int>();
        if (closed.Count > 0)
            foreach (var pair in connection.Query<Link>("""
                WITH RECURSIVE up AS (SELECT "TaskId", "ParentId" FROM "Tasks" WHERE "TaskId" = ANY(@ids) UNION SELECT t."TaskId", t."ParentId" FROM "Tasks" t JOIN up u ON t."TaskId" = u."ParentId")
                SELECT "TaskId", "ParentId" FROM up WHERE "ParentId" IS NOT NULL
                """, new { ids = closed.ToArray() }))
                above[pair.TaskId] = pair.ParentId;
        foreach (var node in found)
        {
            var parent = node.ParentId!.Value;
            while (!levels.ContainsKey(parent))
                parent = above[parent];
            node.ParentId = parent == top ? null : parent;
            levels[node.TaskId] = node.Level = levels[parent] + 1;
        }
    }

    private sealed class Link
    {
        public int TaskId { get; set; }
        public int ParentId { get; set; }
    }

    /// <summary>What a page asks before it completes tasks, so that it can name what is open.</summary>
    [HttpPost]
    public CompletionResponse BeforeDone(IDbConnection connection, TasksRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        var ids = (request.TaskIds ?? []).Distinct().Take(TaskDesk.MostAtOnce).ToArray();
        return new()
        {
            Tasks = [.. connection.Query<CompletionCheck>($"""
                WITH RECURSIVE below AS (
                    SELECT t."TaskId" AS top, x."TaskId", x."State" FROM "Tasks" t JOIN "Tasks" x ON x."ParentId" = t."TaskId" WHERE t."TaskId" = ANY(@ids) AND x."ArchivedDate" IS NULL
                    UNION ALL SELECT b.top, x."TaskId", x."State" FROM "Tasks" x JOIN below b ON x."ParentId" = b."TaskId" WHERE x."ArchivedDate" IS NULL AND b."State" <> '{TaskState.Cancelled}'),
                counted AS (SELECT b.top, count(*)::int AS many FROM below b JOIN "Tasks" x USING ("TaskId") WHERE b."State" NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}') AND {TaskAccess.SeesTask(actor, "x")} GROUP BY b.top),
                items AS (SELECT l."TaskId", count(*)::int AS many FROM "TaskChecklists" l JOIN "TaskCheckItems" i USING ("ChecklistId") WHERE l."TaskId" = ANY(@ids) AND i."IsRequired" AND i."DoneDate" IS NULL GROUP BY 1)
                SELECT t."TaskId", COALESCE(c.many, 0) AS "OpenSubtasks", COALESCE(i.many, 0) AS "OpenRequiredItems",
                    COALESCE((SELECT r."WhenOpen" FROM "SubtaskRules" r WHERE r."CompanyId" = t."CompanyId" AND (r."ProjectId" = t."ProjectId" OR r."ProjectId" IS NULL) ORDER BY r."ProjectId" NULLS LAST LIMIT 1), '{SubtaskRules.Usual}') AS "WhenOpen"
                FROM "Tasks" t LEFT JOIN counted c ON c.top = t."TaskId" LEFT JOIN items i ON i."TaskId" = t."TaskId"
                WHERE t."TaskId" = ANY(@ids) AND COALESCE(c.many, i.many) > 0 AND {TaskAccess.SeesTask(actor, "t")} ORDER BY t."TaskId"
                """, new { ids })],
        };
    }

    [HttpPost]
    public SubtaskRuleResponse Rule(IDbConnection connection, SubtaskRuleRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        var level = request.ProjectId is int project ? TaskAccess.LevelOf(connection, actor, project) ?? throw new ValidationError("EntityNotFound", TaskRuleTexts.NoSuchProject.ToString(Localizer)) : ProjectLevel.None;
        return new()
        {
            WhenOpen = SubtaskRules.Of(connection, actor.CompanyId, request.ProjectId),
            Own = connection.Query<string>("""SELECT "WhenOpen" FROM "SubtaskRules" WHERE "CompanyId" = @CompanyId AND "ProjectId" IS NOT DISTINCT FROM @ProjectId""", new { actor.CompanyId, request.ProjectId }).FirstOrDefault(),
            MayChange = request.ProjectId is null ? actor.Has(TaskPermissions.Settings) : level >= ProjectLevel.Manager,
        };
    }

    [HttpPost]
    public SubtaskRuleResponse SaveRule(IUnitOfWork uow, SubtaskRuleRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        rules.Save(uow, actors.Current, request.ProjectId, request.WhenOpen);
        return Rule(uow.Connection, request);
    }
}
