using System.Data;

namespace Lozema.Admin.Tasks;

/// <param name="States">Which meanings of a status are in it. Null for all.</param>
/// <param name="IsSmall">It is found quickly as a whole, so nothing is won by asking for each group.</param>
internal sealed record TaskPart(SqlQuery Query, IReadOnlyList<string>? States, bool IsSmall = false);

/// <summary>
/// Which tasks a list holds, without reading them: the query of <see cref="ITaskListHandler"/> with its rights, filters and search, to be
/// counted or divided into groups. So a group or a column can never hold a task that the plain list would not show. It may have parts that share no
/// task, each found with an index of its own.
/// </summary>
internal sealed class TaskFound(IDbConnection connection, params TaskPart[] queries)
{
    /// <summary>With more cells than these, one reading of all tasks is faster than a small query for each cell.</summary>
    private const int MostSmall = 64;

    private readonly TaskPart[] parts = queries;

    private sealed class Counted
    {
        public string? Key { get; set; }
        public string? Other { get; set; }
        public int Count { get; set; }
    }

    private sealed class Placed
    {
        public string? Key { get; set; }
        public string? Other { get; set; }
        public int TaskId { get; set; }
    }

    public static async Task<TaskFound> ReadAsync(IDbConnection connection, ITaskListHandler handler, ListRequest request, CancellationToken cancellationToken)
    {
        // Without columns. Take and Skip belong to whoever divides the list.
        var query = await ((IListQueryCaptureAsync)handler).CaptureQueryAsync(connection, new()
        {
            ContainsText = request.ContainsText, Criteria = request.Criteria, EqualityFilter = request.EqualityFilter, Sort = request.Sort, TimeZone = request.TimeZone, ColumnSelection = ColumnSelection.KeyOnly,
        }, cancellationToken);
        return new(connection, new TaskPart(query, null));
    }

    /// <summary>Only the tasks for which this holds as well.</summary>
    public TaskFound And(string condition) => new(connection, [.. parts.Select(part => part with { Query = part.Query.Clone().Where(condition) })]);

    /// <summary>Only the few tasks for which this holds as well, a condition with an index of its own.</summary>
    public TaskFound Among(string condition) => new(connection, [.. And(condition).parts.Select(part => part with { IsSmall = true })]);

    /// <summary>Only those whose status means one of these.</summary>
    public TaskFound In(params string[] states) =>
        new(connection, [.. parts.Select(part => new TaskPart(part.Query.Clone().Where($"""T0."State" IN ({string.Join(", ", states.Select(state => $"'{state}'"))})"""), states))]);

    /// <summary>These and those. No task may be in both.</summary>
    public TaskFound Or(TaskFound others) => new(connection, [.. parts, .. others.parts]);

    /// <summary>How many tasks each group has, or each pair of groups. A group without any is missing.</summary>
    public IReadOnlyList<(string Key, string Other, int Count)> Count(TaskGrouping by, TaskGrouping? other = null) => [.. Ask<Counted>(string.Join(" UNION ALL ", parts.Select(part =>
        {
            var counted = Bare(part, by, other).ClearOrderBy().Select(by.Key, nameof(Counted.Key)).Select(other?.Key ?? "NULL::text", nameof(Counted.Other)).Select("count(*)::int", nameof(Counted.Count));
            counted.GroupBy("1, 2");
            return $"({counted})";
        })), parts[0].Query).GroupBy(one => (Key: one.Key ?? "", Other: one.Other ?? ""), (group, some) => (group.Key, group.Other, some.Sum(one => one.Count)))];

    public int Total() => parts.Sum(part =>
    {
        var all = Bare(part).ClearOrderBy().Select("count(*)::int");
        return Ask<int>(all.ToString(), all).Single();
    });

    /// <summary>The tasks of these groups, one group after the other, each in the order of the list.</summary>
    public IReadOnlyList<(string Key, int TaskId)> Take(TaskGrouping by, IReadOnlyList<string> groups, int skip, int take)
    {
        if (groups.Count == 0 || take <= 0)
            return [];
        // Only a board has parts, and it asks by place.
        var rows = Bare(parts.Single(), by).Select(by.Key, nameof(Placed.Key)).Select("""T0."TaskId" """, nameof(Placed.TaskId));
        rows.Where($"({string.Join(" OR ", groups.Select(by.Holds))})");
        // The keys passed Holds, which lets nothing into the text that a query could mistake for something else.
        rows.OrderByFirst($"array_position(ARRAY[{string.Join(", ", groups.Select(group => $"'{group}'"))}]::text[], COALESCE({by.Key}, ''))");
        // Without a last word between equal ones a task could stand on two pages and another on none.
        rows.OrderBy("""T0."TaskId" """, desc: true).Skip(skip).Take(take);
        return [.. Ask<Placed>(rows.ToString(), rows).Select(one => (one.Key ?? "", one.TaskId))];
    }

    /// <summary>The first cards of each column by their place on the boards.</summary>
    public IReadOnlyList<(string Key, int TaskId)> FirstByPlace(TaskGrouping by, IReadOnlyList<string> groups, int each) =>
        [.. First(by, null, [.. groups.Select(group => (group, ""))], each).Select(one => (one.Column, one.TaskId))];

    /// <summary>The first cards of each column in each lane.</summary>
    public IReadOnlyList<(string Column, string Lane, int TaskId)> FirstInCells(TaskGrouping by, TaskGrouping lanesBy, IReadOnlyList<string> columns, IReadOnlyList<string> lanes, int each) =>
        First(by, lanesBy, [.. columns.SelectMany(column => lanes.Select(lane => (column, lane)))], each);

    private List<(string Column, string Lane, int TaskId)> First(TaskGrouping by, TaskGrouping? lanesBy, List<(string Column, string Lane)> cells, int each)
    {
        if (cells.Count == 0)
            return [];
        // One small query for each cell, so that the database walks along an index and stops after a few cards, instead of sorting everything.
        var single = parts.Where(part => !part.IsSmall && cells.Count <= MostSmall).ToList();
        var queries = cells.SelectMany(cell => single.Where(part => by.StateOf(cell.Column) is not { } state || part.States?.Contains(state) != false).Select(part =>
        {
            // The database would look through a whole part to find that nothing in it has this meaning, so such a part is not asked.
            var one = Bare(part, by, lanesBy).ClearOrderBy().Select($"'{cell.Column}'::text", nameof(Placed.Key)).Select($"'{cell.Lane}'::text", nameof(Placed.Other)).Select("""T0."TaskId" """, nameof(Placed.TaskId))
                .Select("""T0."Position" """, "Place").Where(by.Holds(cell.Column)).OrderBy("""T0."Position" """).Take(each);
            return (lanesBy is null ? one : one.Where(lanesBy.Holds(cell.Lane))).ToString();
        })).ToList();
        var whole = parts.Except(single).Select(part =>
        {
            var rows = Bare(part, by, lanesBy).ClearOrderBy().Select($"COALESCE({by.Key}, '')", nameof(Placed.Key)).Select(lanesBy is null ? "''::text" : $"COALESCE({lanesBy.Key}, '')", nameof(Placed.Other))
                .Select("""T0."TaskId" """, nameof(Placed.TaskId)).Select("""T0."Position" """, "Place").Where($"({string.Join(" OR ", cells.Select(cell => cell.Column).Distinct().Select(by.Holds))})");
            return (lanesBy is null ? rows : rows.Where($"({string.Join(" OR ", cells.Select(cell => cell.Lane).Distinct().Select(lanesBy.Holds))})")).ToString();
        }).ToList();
        if (whole.Count > 0)
            queries.Add($"""SELECT "Key", "Other", "TaskId", "Place" FROM (SELECT *, row_number() OVER (PARTITION BY "Key", "Other" ORDER BY "Place") AS "Number" FROM ({string.Join(" UNION ALL ", whole)}) found) numbered WHERE "Number" <= {each}""");
        return queries.Count == 0 ? [] : [.. Ask<Placed>($"""SELECT "Key", "Other", "TaskId" FROM ({string.Join(" UNION ALL ", queries.Select(one => $"({one})"))}) cards ORDER BY "Place" """, parts[0].Query)
            .GroupBy(one => (Column: one.Key ?? "", Lane: one.Other ?? "")).SelectMany(cell => cell.Take(each).Select(one => (cell.Key.Column, cell.Key.Lane, one.TaskId)))];
    }

    /// <summary>For a report: a query of its own over these tasks, which are a table with every column of "Tasks" and the group of each.</summary>
    /// <param name="key">An expression on "Tasks" with the name T0, and <paramref name="name"/> its column.</param>
    public IEnumerable<T> Read<T>(string key, string name, Func<string, string> over)
    {
        var rows = parts.Select(part => Bare(part).ClearOrderBy().Select("T0.*").Select(key, name).ToString());
        return Ask<T>(over(string.Join(" UNION ALL ", rows)), parts[0].Query);
    }

    private static SqlQuery Bare(TaskPart part, params TaskGrouping?[] groupings)
    {
        var bare = part.Query.Clone().ClearSelect();
        bare.CountRecords = false;
        foreach (var grouping in groupings.OfType<TaskGrouping>().DistinctBy(one => one.By))
            grouping.Join(bare);
        return bare;
    }

    private IEnumerable<T> Ask<T>(string text, SqlQuery with) => connection.Query<T>(text, with.Params);
}
