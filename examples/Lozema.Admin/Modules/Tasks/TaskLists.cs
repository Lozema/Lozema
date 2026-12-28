using System.Data;
using Lozema.AspNetCore.Search;

namespace Lozema.Admin.Tasks;

/// <summary>What every answer with tasks holds beside them, for the list, its groups and the board. <see cref="TaskLists.Finish"/> fills it.</summary>
public interface ITaskAnswer
{
    /// <summary>The names of everybody in the lists of these tasks.</summary>
    IReadOnlyDictionary<string, string> People { get; set; }
    /// <summary>The values of own fields, by task and field, see <see cref="TaskFieldValues"/>. A task without any is missing.</summary>
    IReadOnlyDictionary<int, IReadOnlyDictionary<int, object>> OwnValues { get; set; }
}

/// <summary>The people and the tags of tasks, which have tables of their own.</summary>
internal static class TaskLists
{
    private sealed class PersonOrTag
    {
        public int TaskId { get; set; }
        public int UserId { get; set; }
        public string? Role { get; set; }
        public string? Name { get; set; }
    }

    public static readonly IReadOnlyDictionary<string, ListField<int>> Roles = new Dictionary<string, ListField<int>>
    {
        [TaskPersonRole.Assignee] = TaskRow.Fields.AssigneeIds, [TaskPersonRole.Reviewer] = TaskRow.Fields.ReviewerIds, [TaskPersonRole.Follower] = TaskRow.Fields.FollowerIds,
    };

    /// <returns>The names of these people.</returns>
    public static Dictionary<string, string> Fill(IDbConnection connection, IReadOnlyCollection<TaskRow> tasks)
    {
        var ids = tasks.Select(task => task.TaskId!.Value).ToArray();
        // One question for both. A person has a role and a tag has none.
        var both = connection.Query<PersonOrTag>("""
            SELECT p."TaskId", p."UserId", p."Role", u."DisplayName" AS "Name" FROM "TaskPeople" p JOIN "Users" u USING ("UserId") WHERE p."TaskId" = ANY(@ids)
            UNION ALL SELECT l."TaskId", 0, NULL, t."Name" FROM "TaskTagLinks" l JOIN "TaskTags" t USING ("TagId") WHERE l."TaskId" = ANY(@ids) ORDER BY "UserId", "Name"
            """, new { ids }).ToList();
        var people = both.Where(one => one.Role is not null).ToLookup(one => (one.TaskId, one.Role));
        var tags = both.Where(one => one.Role is null).ToLookup(one => one.TaskId);
        foreach (var task in tasks)
        {
            foreach (var (role, field) in Roles)
                field[task] = [.. people[(task.TaskId!.Value, (string?)role)].Select(one => one.UserId)];
            task.Tags = [.. tags[task.TaskId!.Value].Select(one => one.Name!)];
        }
        return both.Where(one => one.Role is not null).DistinctBy(one => one.UserId).ToDictionary(one => one.UserId.ToString(CultureInfo.InvariantCulture), one => one.Name!);
    }

    /// <summary>What every list of tasks adds to its rows before it answers: people, tags, and whether the reader may change them.</summary>
    public static T Finish<T>(IDbConnection connection, TaskActor actor, IReadOnlyCollection<TaskRow> tasks, T answer) where T : ITaskAnswer
    {
        if (tasks.Count == 0)
            return answer;
        var people = Fill(connection, tasks);
        var rights = TaskAccess.RightsTo(connection, actor, tasks.Select(task => task.TaskId!.Value));
        foreach (var task in tasks)
            task.MayEdit = rights.TryGetValue(task.TaskId!.Value, out var one) && one.MayEdit;
        (answer.OwnValues, answer.People) = (TaskFieldValues.Seen(connection, actor, [.. tasks.Select(task => task.TaskId!.Value)], people), people);
        return answer;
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
