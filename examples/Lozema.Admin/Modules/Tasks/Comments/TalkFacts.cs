using System.Data;

namespace Lozema.Admin.Tasks;

/// <summary>What people said about a task, for the search and the cards. Internal notes count only for those who read them.</summary>
public sealed class CommentFact : ITaskFact
{
    public string Key => "comments";
    public TaskWord Word { get; } = new("comments", "تعليقات", "comments");

    public string Condition(TaskActor actor, string table) => Talk.Condition(table, "TaskComments", Counts(actor));

    public IReadOnlyDictionary<int, TaskCount> Count(IDbConnection connection, TaskActor actor, IReadOnlyCollection<int> taskIds) =>
        Talk.Count(connection, "TaskComments", Counts(actor), taskIds);

    private static string Counts(TaskActor actor) => $"""x."RemovedDate" IS NULL AND {TaskComments.Sees(actor, "x")}""";
}

/// <summary>The files of a task and of its comments. One that is still being written about, or was removed, does not count.</summary>
public sealed class FileFact : ITaskFact
{
    public string Key => "attachments";
    public TaskWord Word { get; } = new("attachment", "مرفقات", "attachment");

    public string Condition(TaskActor actor, string table) => Talk.Condition(table, "TaskFiles", Counts(actor));

    public IReadOnlyDictionary<int, TaskCount> Count(IDbConnection connection, TaskActor actor, IReadOnlyCollection<int> taskIds) =>
        Talk.Count(connection, "TaskFiles", Counts(actor), taskIds);

    private static string Counts(TaskActor actor) => $"""NOT x."IsDraft" AND x."RemovedDate" IS NULL AND {TaskComments.Sees(actor, "x")}""";
}

internal static class Talk
{
    private sealed class Counted
    {
        public int TaskId { get; set; }
        public int All { get; set; }
    }

    public static string Condition(string tasks, string table, string counts) => $"""{tasks}."TaskId" IN (SELECT x."TaskId" FROM "{table}" x WHERE {counts})""";

    public static IReadOnlyDictionary<int, TaskCount> Count(IDbConnection connection, string table, string counts, IReadOnlyCollection<int> taskIds) => connection.Query<Counted>($"""
        SELECT x."TaskId", count(*)::int AS "All" FROM "{table}" x WHERE x."TaskId" = ANY(@ids) AND {counts} GROUP BY 1
        """, new { ids = taskIds.ToArray() }).ToDictionary(one => one.TaskId, one => new TaskCount(one.All));
}
