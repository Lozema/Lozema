namespace Lozema.AspNetCore.Planning;

/// <summary>
/// The new dates that a plan needs so that every link and every first day holds. Tasks only move to a later day and keep their number of working days.
/// The same steps as src/Lozema.React/planning/planDates.ts, and both run tests/planning/cases.json: a change here is a change there.
/// </summary>
public sealed class PlanDates
{
    private const int DaysOfWeek = 7, MostDays = 3650;

    private readonly record struct Dates(DateOnly Start, DateOnly End);

    /// <summary>The first day that a link or limit allows, for the start or for the end of the task.</summary>
    private readonly record struct Need(DateOnly Day, bool IsForEnd, string? Because);

    private readonly PlanDaysOff daysOff;
    private readonly Dictionary<string, PlanTask> known = [];
    private readonly List<PlanTask> all = [];
    private readonly Dictionary<string, List<PlanTask>> above = [], below = [];
    private readonly Dictionary<string, List<PlanLink>> links = [];
    private readonly Dictionary<string, Dates> given = [], dates = [];
    private readonly Dictionary<string, PlanChange> changes = [];
    private readonly Dictionary<string, List<PlanProblem>> problems = [];

    private PlanDates(IEnumerable<PlanTask> tasks, PlanDaysOff daysOff)
    {
        this.daysOff = daysOff;
        foreach (var task in tasks)
        {
            if (!known.TryAdd(task.Id, task))
                throw new ArgumentException($"Two tasks have the id {task.Id}.", nameof(tasks));
            all.Add(task);
            given[task.Id] = new(task.IsMilestone ? task.End : task.Start, task.End < task.Start && !task.IsMilestone ? task.Start : task.End);
        }
    }

    /// <summary>Works out the new dates. It changes and saves nothing.</summary>
    /// <param name="tasks">All tasks of the plan. Links and parents that are not among them count for nothing.</param>
    /// <param name="daysOff">Days on which nobody works. Without it people work on every day.</param>
    /// <exception cref="ArgumentException">Two tasks have the same id.</exception>
    public static DatePlan Propose(IEnumerable<PlanTask> tasks, PlanDaysOff? daysOff = null)
    {
        ArgumentNullException.ThrowIfNull(tasks);
        return new PlanDates(tasks, daysOff ?? PlanDaysOff.None).Run();
    }

    private DatePlan Run()
    {
        if (FindAbove() is { } nested)
            return new(nested, [], [], []);
        FindLinks();
        var (order, circle) = Order();
        if (circle.Count > 0)
            return new(circle, [], [], []);
        foreach (var task in order)
            Place(task);
        return new([], [.. all.Where(task => changes.ContainsKey(task.Id)).Select(task => changes[task.Id])], [.. all.SelectMany(task => problems.GetValueOrDefault(task.Id) ?? [])], Chain());
    }

    private PlanTask? ParentOf(PlanTask task) => task.Parent is null ? null : known.GetValueOrDefault(task.Parent);

    private bool IsPhase(PlanTask task) => below.ContainsKey(task.Id);

    /// <summary>What stands above each task, the nearest first. Gives the circle when phases lie in each other.</summary>
    private List<string>? FindAbove()
    {
        foreach (var task in all)
        {
            var list = new List<PlanTask>();
            for (var one = ParentOf(task); one is not null; one = ParentOf(one))
            {
                if (one == task)
                    return [task.Id, .. list.Select(phase => phase.Id)];
                /* A circle further up is found from one of its own tasks. */
                if (list.Contains(one))
                    break;
                list.Add(one);
            }
            above[task.Id] = list;
            if (ParentOf(task) is { } parent)
                Into(below, parent.Id, task);
        }
        return null;
    }

    /// <summary>A phase that waits holds back all of its tasks. A link to its end holds only the one that ends last.</summary>
    private void FindLinks()
    {
        var bound = all.Where(task => IsPhase(task) && LinksIn(task).Any()).ToDictionary(phase => phase.Id, phase => all.Where(task => !IsPhase(task) && above[task.Id].Contains(phase)).MaxBy(task => given[task.Id].End)!.Id);
        foreach (var task in all)
            links[task.Id] = IsPhase(task) ? [] : [.. LinksIn(task), .. above[task.Id].SelectMany(phase => LinksIn(phase).Where(link => !HoldsEnd(link) || bound[phase.Id] == task.Id))];
    }

    private IEnumerable<PlanLink> LinksIn(PlanTask task) => task.After.Where(link => known.ContainsKey(link.Id)).Select(link => link with { Days = Math.Clamp(link.Days, -MostDays, MostDays) });

    /// <summary>Each task after all that it waits for, and a phase after its tasks. Or the tasks that wait for each other.</summary>
    private (List<PlanTask> Order, List<string> Circle) Order()
    {
        var waits = all.ToDictionary(task => task.Id, task => IsPhase(task) ? below[task.Id].ConvertAll(one => one.Id) : links[task.Id].ConvertAll(link => link.Id));
        var followers = new Dictionary<string, List<PlanTask>>();
        foreach (var task in all)
            foreach (var first in waits[task.Id])
                Into(followers, first, task);
        var open = waits.ToDictionary(pair => pair.Key, pair => pair.Value.Count);
        var order = all.FindAll(task => open[task.Id] == 0);
        for (var at = 0; at < order.Count; at++)
            foreach (var next in followers.GetValueOrDefault(order[at].Id) ?? [])
                if (--open[next.Id] == 0)
                    order.Add(next);
        if (order.Count == all.Count)
            return (order, []);
        var path = new List<string>();
        var id = all.First(task => open[task.Id] > 0).Id;
        while (!path.Contains(id))
        {
            path.Add(id);
            id = waits[id].First(first => open[first] > 0);
        }
        return ([], path[path.IndexOf(id)..]);
    }

    private void Place(PlanTask task)
    {
        if (IsPhase(task))
            dates[task.Id] = new(below[task.Id].Min(one => dates[one.Id].Start), below[task.Id].Max(one => dates[one.Id].End));
        else
            Move(task);
        if (task.NotAfter is { } last && dates[task.Id].End > last)
            Into(problems, task.Id, new(task.Id, PlanProblemKind.TooLate, last));
    }

    private void Move(PlanTask task)
    {
        var old = dates[task.Id] = given[task.Id];
        var off = OffOf(task);
        var length = 0;
        for (var day = old.Start; day <= old.End; day = day.AddDays(1))
            length += IsOff(day, off) ? 0 : 1;
        var start = old.Start;
        string? because = null;
        var limits = above[task.Id].Prepend(task).Where(one => one.NotBefore is not null).Select(one => new Need(one.NotBefore!.Value, false, null));
        foreach (var need in links[task.Id].Select(link => NeedOf(link, task)).Concat(limits))
        {
            /* What holds already stays, also on a day off. */
            if ((need.IsForEnd ? old.End : old.Start) >= need.Day)
                continue;
            var first = WorkingDay(need.Day, off, 1);
            var from = need.IsForEnd ? Span(first, length, off, -1) : first;
            if (from > start)
                (start, because) = (from, need.Because);
        }
        if (start == old.Start || task.Progress >= 100)
            return;
        if (task.IsFixed || task.Progress > 0)
        {
            Into(problems, task.Id, new(task.Id, PlanProblemKind.CannotMove, start));
            return;
        }
        var end = Span(start, length, off, 1);
        var next = dates[task.Id] = new(start, task.IsMilestone ? start : end > old.End ? end : old.End);
        changes[task.Id] = new(task.Id, next.Start, next.End, old.Start, old.End, because);
    }

    /// <summary>Back from the last task over the links that leave no day between.</summary>
    private List<string> Chain()
    {
        var chain = new List<string>();
        var last = all.Where(task => !IsPhase(task)).MaxBy(task => dates[task.Id].End);
        while (last is not null)
        {
            var task = last;
            chain.Add(task.Id);
            var tight = links[task.Id].Find(link =>
            {
                var need = NeedOf(link, task);
                return WorkingDay(need.Day, OffOf(task), 1) >= (need.IsForEnd ? dates[task.Id].End : dates[task.Id].Start);
            });
            last = tight is null ? null : known[tight.Id];
            while (last is not null && IsPhase(last))
            {
                var phase = dates[last.Id];
                last = below[last.Id].Find(one => ComesFromEnd(tight!) ? dates[one.Id].End == phase.End : dates[one.Id].Start == phase.Start);
            }
        }
        chain.Reverse();
        return chain;
    }

    private static bool ComesFromEnd(PlanLink link) => link.Kind is PlanLinkKind.EndToStart or PlanLinkKind.EndToEnd;

    private static bool HoldsEnd(PlanLink link) => link.Kind is PlanLinkKind.EndToEnd or PlanLinkKind.StartToEnd;

    /// <summary>Days count with both ends, so what follows the end of a task starts on the next day.</summary>
    private Need NeedOf(PlanLink link, PlanTask task)
    {
        var first = dates[link.Id];
        var (fromEnd, forEnd) = (ComesFromEnd(link), HoldsEnd(link));
        var shift = fromEnd == forEnd || task.IsMilestone || (forEnd && known[link.Id].IsMilestone) ? 0 : forEnd ? -1 : 1;
        return new((fromEnd ? first.End : first.Start).AddDays(link.Days + shift), forEnd, link.Id);
    }

    /// <summary>Somebody has to work on some day, so a week without any counts as one without days off.</summary>
    private PlanDaysOff OffOf(PlanTask task) => (task.DaysOff ?? daysOff) is var off && off.Weekdays.Distinct().Count() < DaysOfWeek ? off : PlanDaysOff.None;

    private static bool IsOff(DateOnly day, PlanDaysOff off) => off.Weekdays.Contains(day.DayOfWeek) || off.Days.Contains(day);

    private static DateOnly WorkingDay(DateOnly day, PlanDaysOff off, int step)
    {
        while (IsOff(day, off))
            day = day.AddDays(step);
        return day;
    }

    /// <summary>So many working days further on or back, the first one included.</summary>
    private static DateOnly Span(DateOnly from, int length, PlanDaysOff off, int step)
    {
        for (var left = length; left > 1; left--)
            from = WorkingDay(from.AddDays(step), off, step);
        return from;
    }

    private static void Into<T>(Dictionary<string, List<T>> lists, string key, T one)
    {
        if (lists.TryGetValue(key, out var list))
            list.Add(one);
        else
            lists[key] = [one];
    }
}
