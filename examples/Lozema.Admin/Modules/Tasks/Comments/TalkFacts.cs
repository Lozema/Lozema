namespace Lozema.Admin.Tasks;

/// <summary>What people said about a task, for the search and the cards. Internal notes count only for those who read them.</summary>
public sealed class CommentFact : ITaskFact
{
    public string Key => "comments";
    public TaskWord Word { get; } = new("comments", "تعليقات", "comments");

    public string Condition(TaskActor actor, string table) => Talk.Condition(table, "TaskComments", Holds(actor));

    public string Counts(TaskActor actor) => Talk.Counts("TaskComments", Holds(actor));

    private static string Holds(TaskActor actor) => $"""x."RemovedDate" IS NULL AND {TaskComments.Sees(actor, "x")}""";
}

/// <summary>The files of a task and of its comments. One that is still being written about, or was removed, does not count.</summary>
public sealed class FileFact : ITaskFact
{
    public string Key => "attachments";
    public TaskWord Word { get; } = new("attachment", "مرفقات", "attachment");

    public string Condition(TaskActor actor, string table) => Talk.Condition(table, "TaskFiles", Holds(actor));

    public string Counts(TaskActor actor) => Talk.Counts("TaskFiles", Holds(actor));

    private static string Holds(TaskActor actor) => $"""NOT x."IsDraft" AND x."RemovedDate" IS NULL AND {TaskComments.Sees(actor, "x")}""";
}

internal static class Talk
{
    public static string Condition(string tasks, string table, string counts) => $"""{tasks}."TaskId" IN (SELECT x."TaskId" FROM "{table}" x WHERE {counts})""";

    public static string Counts(string table, string counts) => $"""SELECT x."TaskId", count(*)::int AS "All", NULL::int AS "Done" FROM "{table}" x WHERE x."TaskId" = ANY(@ids) AND {counts} GROUP BY 1""";
}
