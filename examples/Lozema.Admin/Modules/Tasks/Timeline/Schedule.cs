namespace Lozema.Admin.Tasks;

/// <summary>A task as the plan sees it: a stretch of days.</summary>
/// <param name="Start">Null when only the end is known. Then it lasts one day.</param>
/// <param name="IsMilestone">It lasts no time and stands at the end of its day.</param>
public sealed record PlannedTask(int TaskId, DateOnly? Start, DateOnly Due, bool IsMilestone = false);

public sealed record PlannedLink(int BeforeId, int TaskId, string Kind, int LagDays);

/// <summary>How far a task can be late before the end of the project moves, in work days. Below zero its dates break a link already.</summary>
public sealed record PlannedSlack(int TaskId, int Days)
{
    public bool IsCritical => Days <= 0;
}

/// <summary>
/// TM-12.2 and TM-12.3. Pure arithmetic with work days, without a database. Work days are numbered; a task covers the numbers from its start
/// up to, and without, its end. So "finish to start" without a distance means that the second one begins on the next work day.
/// <code>
/// fs: start of the second >= end of the first + distance        ss: start of the second >= start of the first + distance
/// ff: end of the second >= end of the first + distance          sf: end of the second >= start of the first + distance
/// </code>
/// </summary>
public sealed class Schedule
{
    private readonly WorkWeek week;
    private readonly List<DateOnly> days = [];
    private readonly DateOnly first;
    private readonly Dictionary<DateOnly, int> before = [];
    private DateOnly known;

    /// <param name="from">No date of the plan lies before it, or after <paramref name="to"/>. A new date may lie later.</param>
    public Schedule(WorkWeek week, DateOnly from, DateOnly to)
    {
        this.week = week;
        first = from;
        Extend(to);
    }

    /// <summary>Numbers of work days, the end without its own.</summary>
    private readonly record struct Stretch(int Start, int End)
    {
        public int Length => End - Start;
    }

    private void Extend(DateOnly to)
    {
        for (var day = before.Count == 0 ? first : known.AddDays(1); day <= to; day = day.AddDays(1))
        {
            before[day] = days.Count;
            if (week.IsWorkDay(day))
                days.Add(day);
        }
        if (before.Count > 0 && to > known)
            known = to;
    }

    /// <summary>How many work days lie before this day.</summary>
    private int Before(DateOnly day)
    {
        if (day > known)
            Extend(day);
        return before[day < first ? first : day];
    }

    private DateOnly Day(int number)
    {
        // A distance back may lead to before the plan. The plan never pushes a task there.
        if (number < 0)
            return first;
        while (days.Count <= number)
            Extend(known.AddDays(31));
        return days[number];
    }

    private Stretch Of(PlannedTask task)
    {
        var end = Before(task.Due.AddDays(1));
        return new(task.IsMilestone ? end : Math.Min(Before(task.Start ?? task.Due), end), end);
    }

    /// <summary>The earliest start that a link leaves to the second task.</summary>
    private static int Earliest(PlannedLink link, Stretch first, int length) => link.Kind switch
    {
        DependencyKind.FinishToStart => first.End + link.LagDays,
        DependencyKind.StartToStart => first.Start + link.LagDays,
        DependencyKind.FinishToFinish => first.End + link.LagDays - length,
        DependencyKind.StartToFinish => first.Start + link.LagDays - length,
        _ => throw new ArgumentOutOfRangeException(nameof(link), link.Kind, "Unknown kind of a link."),
    };

    /// <summary>The latest end that a link leaves to the first task.</summary>
    private static int Latest(PlannedLink link, int secondStart, int secondEnd, int length) => link.Kind switch
    {
        DependencyKind.FinishToStart => secondStart - link.LagDays,
        DependencyKind.StartToStart => secondStart - link.LagDays + length,
        DependencyKind.FinishToFinish => secondEnd - link.LagDays,
        DependencyKind.StartToFinish => secondEnd - link.LagDays + length,
        _ => throw new ArgumentOutOfRangeException(nameof(link), link.Kind, "Unknown kind of a link."),
    };

    /// <summary>
    /// What has to move when some tasks get new dates. A task only moves later, never earlier, and only when a task before it moved and no
    /// longer leaves it its dates. It keeps its length in work days.
    /// </summary>
    /// <param name="tasks">With the dates that a person wants for those that are in <paramref name="wished"/>.</param>
    /// <param name="stays">Tasks that cannot move. They are part of the answer, and what waits for them stays as it is.</param>
    /// <returns>New dates in the order in which one follows from the other. Without the wished ones.</returns>
    public IReadOnlyList<PlannedTask> Follow(IEnumerable<PlannedTask> tasks, IEnumerable<PlannedLink> links, IReadOnlySet<int> wished, IReadOnlySet<int> stays)
    {
        ArgumentNullException.ThrowIfNull(wished);
        ArgumentNullException.ThrowIfNull(stays);
        var all = tasks.ToDictionary(task => task.TaskId);
        var known = links.Where(link => all.ContainsKey(link.BeforeId) && all.ContainsKey(link.TaskId)).ToList();
        var into = known.ToLookup(link => link.TaskId);
        var now = all.ToDictionary(one => one.Key, one => Of(one.Value));
        var moved = wished.ToHashSet();
        var answer = new List<PlannedTask>();
        foreach (var id in InOrder(all.Keys, known))
        {
            if (wished.Contains(id) || !into[id].Any(link => moved.Contains(link.BeforeId) && Earliest(link, now[link.BeforeId], now[id].Length) > now[id].Start))
                continue;
            var old = now[id];
            var start = into[id].Max(link => Earliest(link, now[link.BeforeId], old.Length));
            var task = all[id];
            var place = new Stretch(start, start + old.Length);
            answer.Add(task with
            {
                Start = task.Start is null ? null : task.IsMilestone ? Day(place.End - 1) : Day(place.Start),
                Due = task.IsMilestone ? Day(place.End - 1) : Day(Math.Max(place.Start, place.End - 1)),
            });
            if (stays.Contains(id))
                continue;
            now[id] = place;
            moved.Add(id);
        }
        return answer;
    }

    /// <summary>The links that these dates do not keep.</summary>
    public IReadOnlyList<PlannedLink> Broken(IEnumerable<PlannedTask> tasks, IEnumerable<PlannedLink> links)
    {
        var now = tasks.ToDictionary(task => task.TaskId, Of);
        return [.. links.Where(link => now.ContainsKey(link.BeforeId) && now.ContainsKey(link.TaskId) && Earliest(link, now[link.BeforeId], now[link.TaskId].Length) > now[link.TaskId].Start)];
    }

    /// <summary>
    /// For each task how many work days it can be late without moving the last day of the plan, with the dates as they are now. The critical
    /// path is those with none.
    /// </summary>
    public IReadOnlyList<PlannedSlack> Slack(IEnumerable<PlannedTask> tasks, IEnumerable<PlannedLink> links)
    {
        var all = tasks.ToDictionary(task => task.TaskId);
        if (all.Count == 0)
            return [];
        var known = links.Where(link => all.ContainsKey(link.BeforeId) && all.ContainsKey(link.TaskId)).ToList();
        var from = known.ToLookup(link => link.BeforeId);
        var now = all.ToDictionary(one => one.Key, one => Of(one.Value));
        var end = now.Values.Max(one => one.End);
        var latest = new Dictionary<int, int>();
        foreach (var id in Enumerable.Reverse(InOrder(all.Keys, known)))
            latest[id] = from[id].Select(link => Latest(link, latest[link.TaskId] - now[link.TaskId].Length, latest[link.TaskId], now[id].Length)).Append(end).Min();
        return [.. all.Keys.Order().Select(id => new PlannedSlack(id, latest[id] - now[id].End))];
    }

    /// <summary>Each task after those it waits for. Circles cannot be stored, see <see cref="DependencyDesk"/>.</summary>
    private static List<int> InOrder(IEnumerable<int> ids, List<PlannedLink> links)
    {
        var from = links.ToLookup(link => link.BeforeId, link => link.TaskId);
        var open = ids.ToDictionary(id => id, _ => 0);
        foreach (var link in links)
            open[link.TaskId]++;
        var ready = new Queue<int>(open.Where(one => one.Value == 0).Select(one => one.Key).Order());
        var order = new List<int>(open.Count);
        while (ready.TryDequeue(out var id))
        {
            order.Add(id);
            foreach (var next in from[id])
                if (--open[next] == 0)
                    ready.Enqueue(next);
        }
        return order.Count == open.Count ? order : throw new InvalidOperationException("The links between the tasks form a circle.");
    }
}
