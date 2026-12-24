using System.Data;

namespace Lozema.Admin.Tasks;

/// <summary>The points of all checklists of a task. Whoever sees the task sees them.</summary>
public sealed class ChecklistFact : ITaskFact
{
    private sealed class Counted
    {
        public int TaskId { get; set; }
        public int All { get; set; }
        public int Done { get; set; }
    }

    public string Key => "checklist";
    public TaskWord Word { get; } = new("checklist", "قائمة تحقق", "checklist");

    public string Condition(TaskActor actor, string table) => $"""{table}."TaskId" IN (SELECT l."TaskId" FROM "TaskChecklists" l JOIN "TaskCheckItems" i USING ("ChecklistId"))""";

    public IReadOnlyDictionary<int, TaskCount> Count(IDbConnection connection, TaskActor actor, IReadOnlyCollection<int> taskIds) => connection.Query<Counted>("""
        SELECT l."TaskId", count(*)::int AS "All", count(i."DoneDate")::int AS "Done" FROM "TaskChecklists" l JOIN "TaskCheckItems" i USING ("ChecklistId") WHERE l."TaskId" = ANY(@ids) GROUP BY 1
        """, new { ids = taskIds.ToArray() }).ToDictionary(one => one.TaskId, one => new TaskCount(one.All, one.Done));
}
