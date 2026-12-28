using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public sealed class TaskGroupsRequest : ListRequest
{
    public TaskFilter? Filter { get; set; }
    /// <summary>One of <see cref="TaskGrouping.Words"/>.</summary>
    public string? By { get; set; }
    /// <summary>The keys of the groups that are folded. Their tasks take no place on a page.</summary>
    public List<string>? Folded { get; set; }
    /// <summary>The key of one group whose tasks alone are wanted. A group that somebody adds meanwhile cannot get between them, as it can with <see cref="Folded"/>.</summary>
    public string? Only { get; set; }
}

public sealed class TaskPlace
{
    public required string Group { get; init; }
    public required int TaskId { get; init; }
}

public sealed class TaskGroupsResponse : ServiceResponse, ITaskAnswer
{
    /// <summary>Every group that has a task, in order, also those on other pages.</summary>
    public required IReadOnlyList<TaskGroup> Groups { get; init; }
    /// <summary>The rows of this page. With tags a task can stand in two of them.</summary>
    public required IReadOnlyList<TaskPlace> Places { get; init; }
    public required IReadOnlyList<TaskRow> Entities { get; init; }
    public IReadOnlyDictionary<string, string> People { get; set; } = new Dictionary<string, string>();
    public IReadOnlyDictionary<int, IReadOnlyDictionary<int, object>> OwnValues { get; set; } = new Dictionary<int, IReadOnlyDictionary<int, object>>();
    /// <summary>The rows on all pages.</summary>
    public required int TotalCount { get; init; }
    /// <summary>The tasks, each counted once.</summary>
    public required int Tasks { get; init; }
    public int Skip { get; init; }
    public int Take { get; init; }
}

/// <summary>The list of tasks in groups.</summary>
[Route("Services/Tasks/View/[action]")]
[ConnectionKey(typeof(TaskRow)), ServiceAuthorize(TaskPermissions.View)]
public sealed class TaskViewEndpoint(TaskActors actors, ITextLocalizer texts, TimeProvider clock) : ServiceEndpoint
{
    private const int MostRows = 1000, MostFolded = 1000;

    [HttpPost]
    public async Task<TaskGroupsResponse> Groups(IDbConnection connection, TaskGroupsRequest request, [FromServices] IServiceProvider services, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        var by = TaskGrouping.Of(request.By, actor, ProjectOf(request), () => ReaderZone.Of(request.TimeZone), clock.GetUtcNow(), texts);
        var handler = services.GetRequiredService<ITaskListHandler>();
        handler.Filter = request.Filter ?? new();
        var found = await TaskFound.ReadAsync(connection, handler, request, cancellationToken);

        var counts = found.Count(by).ToDictionary(one => one.Key, one => one.Count);
        var groups = by.Name(connection, counts.Keys);
        foreach (var group in groups)
            group.Count = counts[group.Key];
        var folded = (request.Folded ?? []).Take(MostFolded).ToHashSet();
        var open = groups.Where(group => request.Only is { } only ? group.Key == only : !folded.Contains(group.Key)).ToList();

        // Only the groups that this page touches are read.
        var (skip, take) = (Math.Max(request.Skip, 0), request.Take is > 0 and <= MostRows ? request.Take : MostRows);
        var (before, first, touched) = (0, 0, new List<string>());
        foreach (var group in open)
        {
            if (before + group.Count > skip && before < skip + take)
            {
                if (touched.Count == 0)
                    first = skip - before;
                touched.Add(group.Key);
            }
            before += group.Count;
        }
        var places = found.Take(by, touched, Math.Max(first, 0), take);
        var tasks = await ReadAsync(services, connection, handler.Filter, [.. places.Select(place => place.TaskId).Distinct()], cancellationToken);
        var known = tasks.Select(task => task.TaskId!.Value).ToHashSet();
        return TaskLists.Finish(connection, actor, tasks, new TaskGroupsResponse
        {
            Groups = groups, Places = [.. places.Where(place => known.Contains(place.TaskId)).Select(place => new TaskPlace { Group = place.Key, TaskId = place.TaskId })],
            Entities = tasks, TotalCount = before, Tasks = by.IsManifold ? found.Total() : counts.Values.Sum(), Skip = skip, Take = take,
        });
    }

    /// <summary>The project that a list is about, when it is one.</summary>
    internal static int? ProjectOf(ListRequest request) =>
        request.EqualityFilter?.GetValueOrDefault(nameof(TaskRow.ProjectId)) is { } value && int.TryParse(Convert.ToString(value, CultureInfo.InvariantCulture), CultureInfo.InvariantCulture, out var project) ? project : null;

    /// <summary>These tasks as the plain list shows them, in no order. The list asks again who may see them.</summary>
    internal static async Task<List<TaskRow>> ReadAsync(IServiceProvider services, IDbConnection connection, TaskFilter filter, List<int> taskIds, CancellationToken cancellationToken)
    {
        List<TaskRow> tasks = [];
        // A board with many lanes shows more cards than one list may hold.
        foreach (var some in taskIds.Chunk(TaskListHandler.Most))
        {
            // A handler keeps what it was asked, so each question gets one of its own. Without Take, or it would first ask which tasks stand on the page.
            var handler = services.GetRequiredService<ITaskListHandler>();
            handler.Filter = new() { Archived = filter.Archived, Report = filter.Report };
            tasks.AddRange((await handler.ListAsync(connection, new ListRequest { Criteria = new Criteria(nameof(TaskRow.TaskId)).In(some), ExcludeTotalCount = true }, cancellationToken)).Entities);
        }
        return tasks;
    }
}
