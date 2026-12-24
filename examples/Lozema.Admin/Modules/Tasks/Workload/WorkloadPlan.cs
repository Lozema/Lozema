namespace Lozema.Admin.Tasks;

/// <summary>On which days the work of a task that is still to be done is expected. It is an even plan, not a promise, and it moves nothing.</summary>
public static class WorkloadPlan
{
    /// <summary>
    /// Evenly over the work days from the start to the due day, and never before today. What is overdue counts on the next work day. Without a due day there is no plan, so nothing comes back.
    /// </summary>
    public static IEnumerable<(DateOnly Day, int Minutes)> Spread(WorkWeek week, DateOnly today, DateOnly? start, DateOnly? due, int minutes)
    {
        ArgumentNullException.ThrowIfNull(week);
        if (due is not { } last || minutes <= 0)
            yield break;
        var first = start is { } day && day > today ? day : today;
        var days = new List<DateOnly>();
        // Nobody plans further than this in work days, and a due day by mistake in the year 9999 must not cost a million steps.
        const int most = 3 * 366;
        for (var one = first; one <= last && one.DayNumber - first.DayNumber < most; one = one.AddDays(1))
            if (week.IsWorkDay(one))
                days.Add(one);
        if (days.Count == 0)
            days.Add(week.OnOrAfter(first));
        // The minutes that do not divide go to the first days, so the sum is exact.
        var (each, more) = Math.DivRem(minutes, days.Count);
        for (var i = 0; i < days.Count; i++)
            if (each + (i < more ? 1 : 0) is > 0 and var part)
                yield return (days[i], part);
    }
}
