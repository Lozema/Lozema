namespace Lozema.Admin.Tasks;

/// <summary>The points of all checklists of a task. Whoever sees the task sees them.</summary>
public sealed class ChecklistFact : ITaskFact
{
    public string Key => "checklist";
    public TaskWord Word { get; } = new("checklist", "قائمة تحقق", "checklist");

    public string Condition(TaskActor actor, string table) => $"""{table}."TaskId" IN (SELECT l."TaskId" FROM "TaskChecklists" l JOIN "TaskCheckItems" i USING ("ChecklistId"))""";

    public string Counts(TaskActor actor) =>
        """SELECT l."TaskId", count(*)::int AS "All", count(i."DoneDate")::int AS "Done" FROM "TaskChecklists" l JOIN "TaskCheckItems" i USING ("ChecklistId") WHERE l."TaskId" = ANY(@ids) GROUP BY 1""";
}
