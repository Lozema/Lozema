namespace Lozema.Admin.Tasks;

/// <summary>What a number of a report counts. A page writes each in its own way.</summary>
public static class ReportUnits
{
    public const string Count = "count", Percent = "percent", Hours = "hours", Minutes = "minutes", Days = "days";
}

/// <summary>
/// One number of a report. <paramref name="Holds"/> says in SQL, on "Tasks" with the name T0, which tasks it is made from, so the way from
/// a number to its tasks can never show others than those that were counted.
/// </summary>
/// <param name="Sum">How the number comes from them.</param>
public sealed record ReportMeasure(string Key, LocalText Name, string Unit, string Holds, string Sum)
{
    /// <summary>False for a number that says nothing about all rows together.</summary>
    public bool HasTotal { get; init; } = true;

    public static ReportMeasure Count(string key, LocalText name, string holds = "true") => new(key, name, ReportUnits.Count, holds, $"count(*) FILTER (WHERE {holds})");
    /// <summary>Of the tasks for which the one holds, how many of a hundred have the other as well. It leads to those.</summary>
    public static ReportMeasure Share(string key, LocalText name, string part, string of = "true") =>
        new(key, name, ReportUnits.Percent, $"({of}) AND ({part})", $"100.0 * count(*) FILTER (WHERE ({of}) AND ({part})) / NULLIF(count(*) FILTER (WHERE {of}), 0)");
    public static ReportMeasure Average(string key, LocalText name, string unit, string value, string holds = "true") => new(key, name, unit, holds, $"avg({value}) FILTER (WHERE {holds})");
    /// <summary>Half of the tasks needed less. One forgotten task does not move it, as it does an average.</summary>
    public static ReportMeasure Median(string key, LocalText name, string unit, string value, string holds = "true") =>
        new(key, name, unit, holds, $"percentile_cont(0.5) WITHIN GROUP (ORDER BY ({value})::float8) FILTER (WHERE {holds})");
    public static ReportMeasure Total(string key, LocalText name, string unit, string value, string holds = "true") => new(key, name, unit, holds, $"COALESCE(sum({value}) FILTER (WHERE {holds}), 0)");
    public static ReportMeasure Most(string key, LocalText name, string unit, string value, string holds = "true") => new(key, name, unit, holds, $"max({value}) FILTER (WHERE {holds})");
}

/// <param name="Among">Which tasks the report is about.</param>
public sealed record ReportPlan(string Among, IReadOnlyList<ReportMeasure> Measures)
{
    /// <summary>The moment that puts a task into a part of the period, for a report by time.</summary>
    public string? Moment { get; init; }
}

/// <summary>What a report knows while it is made. Every text in it holds only what the server wrote, so it can stand in a query.</summary>
public sealed record ReportFrame(TaskActor Actor, ReportPeriod Period, TimeZoneInfo Zone, DateTimeOffset Now)
{
    public string Start => Moment(Period.Start);
    public string End => Moment(Period.End);
    public string AtNow => Moment(Now.UtcDateTime);
    public string Today => Day(DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(Now, Zone).DateTime));
    public string Overdue => TaskDue.Condition(TaskDue.Overdue, Zone, Now, "T0")!;

    /// <summary>The day of a moment where the reader is.</summary>
    public string DayOf(string moment) => $"({moment} AT TIME ZONE '{Zone.Id}')::date";

    public static string Day(DateOnly day) => $"DATE '{day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)}'";
    public static string Moment(DateTime moment) => $"TIMESTAMPTZ '{moment.ToString("yyyy-MM-dd HH:mm:ss.ffffff", CultureInfo.InvariantCulture)}Z'";
}

/// <summary>
/// A report about tasks. Another part of the module, such as time tracking or approvals, registers its own with
/// <c>AddSingleton(new TaskReport(…))</c>, and has the page, the filters, the way to the tasks and the file with it.
/// </summary>
/// <param name="Key">The name in an address. It never changes.</param>
/// <param name="Formula">How each number is made, in words for the reader. The same stands in docs/tasks/metrics.md.</param>
/// <param name="By">The ways to divide it, the usual one first: <see cref="ByTime"/> or those of <see cref="TaskGrouping"/>.</param>
/// <param name="Plan">With the names T0 for the task, and for a report of ends also S for its status and P for the part.</param>
public sealed record TaskReport(string Key, LocalText Name, LocalText Formula, IReadOnlyList<string> By, Func<ReportFrame, ReportPlan> Plan)
{
    public const string ByTime = "time";

    /// <summary>False for a report about the present.</summary>
    public bool OverPeriod { get; init; } = true;
    /// <summary>It says how things stood at the end of each part, so a task counts in many of them, and it is about one project.</summary>
    public bool OfEnds { get; init; }
}
