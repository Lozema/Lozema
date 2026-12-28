using System.Data;

namespace Lozema.Admin.Tasks;

/// <param name="All">Such as every point of a checklist.</param>
/// <param name="Done">Those that are finished, or null where nothing is ever finished, as for a comment.</param>
public sealed record TaskCount(int All, int? Done = null);

/// <summary>
/// What another part of the module knows about tasks: that one has files, comments or a checklist, or waits for another task. The search asks
/// it as <c>has:attachment</c> and <c>blocked:true</c>, and the cards of the board show its numbers. Register it with
/// <c>AddSingleton&lt;ITaskFact, …&gt;</c>. Until somebody does, the search says that it does not know the word.
/// </summary>
public interface ITaskFact
{
    /// <summary>The name in an answer, such as "attachments". It never changes, because saved views and layouts name it.</summary>
    string Key { get; }
    /// <summary>What people type after <c>has:</c>. Null for a fact that is only counted.</summary>
    TaskWord? Word { get; }
    /// <summary>A task with it cannot go on, so <c>blocked:true</c> finds it as well.</summary>
    bool Blocks => false;
    /// <summary>In SQL, whether a task has it. It holds numbers of the server only, and nothing that this actor may not see counts.</summary>
    /// <param name="table">The name of "Tasks" in the query.</param>
    string Condition(TaskActor actor, string table);
    /// <summary>In SQL, a query for "TaskId", "All" and "Done" of the tasks in @ids, see <see cref="TaskCount"/>. The actor may see each of them. One without any may be missing.</summary>
    string Counts(TaskActor actor);
}

internal static class TaskFacts
{
    private sealed class Counted
    {
        public string Key { get; set; } = "";
        public int TaskId { get; set; }
        public int All { get; set; }
        public int? Done { get; set; }
    }

    /// <summary>The numbers of all these facts with one question to the database, however many parts of the module have one.</summary>
    public static Dictionary<string, IReadOnlyDictionary<int, TaskCount>> Count(IDbConnection connection, TaskActor actor, IReadOnlyList<ITaskFact> facts, IReadOnlyCollection<int> taskIds)
    {
        if (facts.Count == 0 || taskIds.Count == 0)
            return [];
        // The keys are words of the program.
        var found = connection.Query<Counted>(string.Join(" UNION ALL ", facts.Select(fact => $"""SELECT '{fact.Key}' AS "Key", c."TaskId", c."All", c."Done" FROM ({fact.Counts(actor)}) c""")), new { ids = taskIds.ToArray() }).ToLookup(one => one.Key);
        return facts.ToDictionary(fact => fact.Key, fact => (IReadOnlyDictionary<int, TaskCount>)found[fact.Key].ToDictionary(one => one.TaskId, one => new TaskCount(one.All, one.Done)));
    }
}

/// <summary>Subtasks that the reader may see. Cancelled and archived ones do not count, as everywhere.</summary>
public sealed class SubtaskFact : ITaskFact
{
    public string Key => "subtasks";
    public TaskWord Word { get; } = new("subtasks", "مهام فرعية", "subtasks");

    public string Condition(TaskActor actor, string table) => $"""{table}."TaskId" IN (SELECT x."ParentId" FROM "Tasks" x WHERE {Holds(actor)})""";

    public string Counts(TaskActor actor) => $"""
        SELECT x."ParentId" AS "TaskId", count(*)::int AS "All", count(*) FILTER (WHERE x."State" = '{TaskState.Done}')::int AS "Done" FROM "Tasks" x WHERE x."ParentId" = ANY(@ids) AND {Holds(actor)} GROUP BY 1
        """;

    private static string Holds(TaskActor actor) =>
        $"""x."ParentId" IS NOT NULL AND x."ArchivedDate" IS NULL AND x."State" <> '{TaskState.Cancelled}' AND {TaskAccess.SeesTask(actor, "x")}""";
}
