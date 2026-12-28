using System.Data;
using System.Text.Json;

namespace Lozema.Admin.Tasks;

/// <summary>
/// The checklists of a task in copies and templates, with nothing done and without the days of their items. A person comes along only when
/// people do, and only where they see the new task.
/// </summary>
public sealed class ChecklistPlans(TaskActors actors) : ITaskPlanPart
{
    private sealed record PlannedList(string? Name, List<PlannedItem>? Items);
    private sealed record PlannedItem(string? Title, bool IsRequired, int? AssigneeId);

    private sealed class StoredItem
    {
        public int TaskId { get; set; }
        public int ChecklistId { get; set; }
        public string Name { get; set; } = "";
        public string? Title { get; set; }
        public bool IsRequired { get; set; }
        public int? AssigneeId { get; set; }
    }

    public string Key => "checklists";

    public IReadOnlyDictionary<int, JsonElement> Read(IDbConnection connection, TaskActor actor, IReadOnlyDictionary<int, int> keys, int? projectId, bool withPeople)
    {
        ArgumentNullException.ThrowIfNull(keys);
        return connection.Query<StoredItem>("""
            SELECT l."TaskId", l."ChecklistId", l."Name", i."Title", COALESCE(i."IsRequired", false) AS "IsRequired", i."AssigneeId"
            FROM "TaskChecklists" l LEFT JOIN "TaskCheckItems" i USING ("ChecklistId") WHERE l."TaskId" = ANY(@ids) ORDER BY l."Position", l."ChecklistId", i."Position", i."ItemId"
            """, new { ids = keys.Keys.ToArray() }).GroupBy(one => one.TaskId).ToDictionary(task => keys[task.Key], task => JsonSerializer.SerializeToElement(task.GroupBy(one => one.ChecklistId)
                .Select(list => new PlannedList(list.First().Name, [.. list.Where(one => one.Title is not null).Select(one => new PlannedItem(one.Title, one.IsRequired, withPeople ? one.AssigneeId : null))]))));
    }

    /// <summary>What a person could not have written on the page is left out.</summary>
    public void Write(IUnitOfWork uow, TaskActor actor, IReadOnlyDictionary<int, int> taskIds, IReadOnlyDictionary<int, JsonElement> values, int? projectId)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(taskIds);
        ArgumentNullException.ThrowIfNull(values);
        foreach (var (key, value) in values)
        {
            var place = 0;
            foreach (var list in ListsOf(value).Where(list => list?.Name.TrimToNull() is { Length: <= ChecklistDesk.LongestName }).Take(ChecklistDesk.MostLists))
            {
                var items = (list.Items ?? []).Where(item => item?.Title.TrimToNull() is { Length: <= ChecklistDesk.LongestTitle }).Take(ChecklistDesk.MostItems).ToList();
                uow.Connection.Execute("""
                    WITH made AS (INSERT INTO "TaskChecklists" ("TaskId", "Name", "Position") VALUES (@task, @name, @place) RETURNING "ChecklistId")
                    INSERT INTO "TaskCheckItems" ("ChecklistId", "Title", "IsRequired", "AssigneeId", "Position")
                    SELECT "ChecklistId", i.title, i.required, u."UserId", i.place FROM made, unnest(@titles, @needed, @people) WITH ORDINALITY i (title, required, person, place) LEFT JOIN "Users" u ON u."UserId" = i.person
                    """, new
                {
                    task = taskIds[key], name = list.Name!.Trim(), place = ++place, titles = items.Select(item => item.Title!.Trim()).ToArray(), needed = items.Select(item => item.IsRequired).ToArray(),
                    people = items.Select(item => item.AssigneeId is int person && (person == actor.UserId || actor.Has(TaskPermissions.Assign)) ? person : (int?)null).ToArray(),
                });
            }
            ChecklistDesk.LeaveStrangers(uow.Connection, actors, taskIds[key]);
        }
    }

    private static List<PlannedList> ListsOf(JsonElement value)
    {
        try
        {
            return value.Deserialize<List<PlannedList>>() ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }
}
