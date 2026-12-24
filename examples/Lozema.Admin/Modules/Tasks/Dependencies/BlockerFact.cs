using System.Data;

namespace Lozema.Admin.Tasks;

/// <summary>
/// The open tasks that a task has to wait for before it can begin. Only those that the reader sees count here. That a task waits for a hidden
/// one is told on its own page alone, see <see cref="DependencyDesk"/>.
/// </summary>
public sealed class BlockerFact : ITaskFact
{
    private sealed class Counted
    {
        public int TaskId { get; set; }
        public int All { get; set; }
    }

    public string Key => "blockers";
    public TaskWord Word { get; } = new("blockers", "ما تنتظره", "blockers");
    public bool Blocks => true;

    public string Condition(TaskActor actor, string table) => $"""{table}."TaskId" IN (SELECT w."TaskId" {Waiting(actor)})""";

    public IReadOnlyDictionary<int, TaskCount> Count(IDbConnection connection, TaskActor actor, IReadOnlyCollection<int> taskIds) => connection.Query<Counted>($"""
        SELECT w."TaskId", count(*)::int AS "All" {Waiting(actor)} AND w."TaskId" = ANY(@ids) GROUP BY 1
        """, new { ids = taskIds.ToArray() }).ToDictionary(one => one.TaskId, one => new TaskCount(one.All));

    private static string Waiting(TaskActor actor) => $"""
        FROM "TaskDependencies" w JOIN "Tasks" b ON b."TaskId" = w."BeforeId" WHERE w."Kind" = '{DependencyKind.FinishToStart}' AND b."ArchivedDate" IS NULL AND b."State" NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}') AND {TaskAccess.SeesTask(actor, "b")}
        """;
}
