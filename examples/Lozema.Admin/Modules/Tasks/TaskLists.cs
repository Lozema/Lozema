using System.Data;
using Lozema.AspNetCore.Search;

namespace Lozema.Admin.Tasks;

/// <summary>The people and the tags of tasks, which have tables of their own.</summary>
internal static class TaskLists
{
    private sealed class Person
    {
        public int TaskId { get; set; }
        public int UserId { get; set; }
        public string Role { get; set; } = "";
    }

    private sealed class Tag
    {
        public int TaskId { get; set; }
        public string Name { get; set; } = "";
    }

    public static readonly IReadOnlyDictionary<string, ListField<int>> Roles = new Dictionary<string, ListField<int>>
    {
        [TaskPersonRole.Assignee] = TaskRow.Fields.AssigneeIds, [TaskPersonRole.Reviewer] = TaskRow.Fields.ReviewerIds, [TaskPersonRole.Follower] = TaskRow.Fields.FollowerIds,
    };

    public static void Fill(IDbConnection connection, IReadOnlyCollection<TaskRow> tasks)
    {
        var ids = tasks.Select(task => task.TaskId!.Value).ToArray();
        var people = connection.Query<Person>("""SELECT "TaskId", "UserId", "Role" FROM "TaskPeople" WHERE "TaskId" = ANY(@ids) ORDER BY "UserId" """, new { ids }).ToLookup(one => (one.TaskId, one.Role));
        var tags = connection.Query<Tag>("""SELECT l."TaskId", t."Name" FROM "TaskTagLinks" l JOIN "TaskTags" t USING ("TagId") WHERE l."TaskId" = ANY(@ids) ORDER BY t."Name" """, new { ids }).ToLookup(one => one.TaskId);
        foreach (var task in tasks)
        {
            foreach (var (role, field) in Roles)
                field[task] = [.. people[(task.TaskId!.Value, role)].Select(one => one.UserId)];
            task.Tags = [.. tags[task.TaskId!.Value].Select(one => one.Name)];
        }
    }

    public static void WritePeople(IDbConnection connection, int taskId, string role, IReadOnlyList<int> added, IReadOnlyList<int> removed)
    {
        if (removed.Count > 0)
            connection.Execute("""DELETE FROM "TaskPeople" WHERE "TaskId" = @taskId AND "Role" = @role AND "UserId" = ANY(@people)""", new { taskId, role, people = removed.ToArray() });
        if (added.Count > 0)
            connection.Execute("""INSERT INTO "TaskPeople" ("TaskId", "UserId", "Role") SELECT @taskId, unnest(@people), @role ON CONFLICT DO NOTHING""", new { taskId, role, people = added.ToArray() });
    }

    /// <summary>A name that only differs in what Arabic writes in several ways, such as a hamza, is the tag that exists already.</summary>
    public static void WriteTags(IDbConnection connection, TaskActor actor, int taskId, IReadOnlyList<string> tags)
    {
        connection.Execute("""DELETE FROM "TaskTagLinks" WHERE "TaskId" = @taskId""", new { taskId });
        // In one order for everybody, so that two people who make the same new tags do not wait for each other.
        foreach (var name in tags.Order(StringComparer.Ordinal))
        {
            connection.Execute("""INSERT INTO "TaskTags" ("CompanyId", "Name") VALUES (@CompanyId, @name) ON CONFLICT DO NOTHING""", new { actor.CompanyId, name });
            connection.Execute($"""
                INSERT INTO "TaskTagLinks" ("TaskId", "TagId") SELECT @taskId, "TagId" FROM "TaskTags"
                WHERE "CompanyId" = @CompanyId AND {ArabicSearch.TextFunction}("Name") = {ArabicSearch.TextFunction}(@name) ON CONFLICT DO NOTHING
                """, new { actor.CompanyId, taskId, name });
        }
    }
}
