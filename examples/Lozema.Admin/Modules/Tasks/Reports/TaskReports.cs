using System.Data;
using System.Text.Json;
using Lozema.Admin.Host.Services;

namespace Lozema.Admin.Tasks;

/// <summary>A report as a filter of the list: the tasks behind it, behind one of its numbers, or behind one number of one row.</summary>
public sealed class TaskReportFilter
{
    public string? Key { get; set; }
    /// <summary>The first and the last day, such as 2026-12-01, where the reader is.</summary>
    public string? From { get; set; }
    public string? To { get; set; }
    public string? Measure { get; set; }
    /// <summary>How the report was divided, and the key of the row. Without a row it is about all of them.</summary>
    public string? By { get; set; }
    public string? Row { get; set; }
}

public sealed class ReportColumn
{
    public required string Key { get; init; }
    public required string Name { get; init; }
    /// <summary>One of <see cref="ReportUnits"/>.</summary>
    public required string Unit { get; init; }
}

public sealed class ReportRow
{
    public required string Key { get; init; }
    /// <summary>Empty for a part of the period, which has its days instead.</summary>
    public required string Name { get; init; }
    public string? From { get; init; }
    public string? To { get; init; }
    /// <summary>In the order of the columns. Null where there is nothing to divide by.</summary>
    public required IReadOnlyList<double?> Values { get; init; }
}

public sealed class ReportFound
{
    public required IReadOnlyList<ReportColumn> Columns { get; init; }
    public required IReadOnlyList<ReportRow> Rows { get; init; }
    /// <summary>Of all rows, also those that are left out. For a report of ends it is the last one.</summary>
    public required IReadOnlyList<double?> Total { get; init; }
    /// <summary>Rows beyond the first <see cref="TaskReports.MostRows"/>.</summary>
    public required int LeftOut { get; init; }
}

/// <summary>
/// Makes every report from the query of the list, so with its rights, filters and search. A report and the list behind one of its numbers
/// use the same conditions.
/// </summary>
public sealed class TaskReports(IEnumerable<TaskReport> reports, ITextLocalizer texts, TimeProvider clock)
{
    public const int MostRows = 500;

    private readonly TaskReport[] all = [.. reports];

    private sealed class Line
    {
        public string? Key { get; set; }
        public bool IsTotal { get; set; }
        public string Values { get; set; } = "";
    }

    public IReadOnlyList<TaskReport> All => all;

    public TaskReport Of(string? key) => all.FirstOrDefault(report => report.Key == key) ?? throw new ValidationError("NoSuchReport", nameof(TaskReportFilter.Key), TaskReportTexts.NoSuchReport.ToString(texts));

    public LocalText NameOf(string by) => by switch
    {
        TaskReport.ByTime => TaskReportTexts.ByTime,
        TaskGrouping.Project => TaskReportTexts.ByProject,
        TaskGrouping.Team => TaskReportTexts.ByTeam,
        TaskGrouping.Priority => TaskReportTexts.ByPriority,
        TaskGrouping.Status => TaskReportTexts.ByStatus,
        TaskGrouping.Assignee => TaskReportTexts.ByAssignee,
        _ => throw new ArgumentOutOfRangeException(nameof(by)),
    };

    public ReportPeriod PeriodOf(TaskReportFilter filter, string? timeZone)
    {
        ArgumentNullException.ThrowIfNull(filter);
        return new(filter.From, filter.To, ReaderZone.Of(timeZone), clock.GetUtcNow());
    }

    /// <summary>For the list, whose tasks have the name T0.</summary>
    internal IEnumerable<string> Conditions(TaskActor actor, TaskReportFilter filter, string? timeZone)
    {
        var (report, by, frame, plan) = Read(actor, filter, timeZone);
        yield return plan.Among;
        var measure = filter.Measure is null ? null : plan.Measures.FirstOrDefault(one => one.Key == filter.Measure) ?? throw Wrong(nameof(TaskReportFilter.Measure));
        if (report.OfEnds)
        {
            if (measure is null && filter.Row is null)
                yield break;
            var part = filter.Row is null ? PartsOf(report, frame)[^1] : frame.Period.Part(filter.Row);
            yield return $"""EXISTS (SELECT 1 FROM {StandardReports.Spans} S, (SELECT {ReportFrame.Moment(part.End)} AS "End") P WHERE {AtEnd} AND ({measure?.Holds ?? "true"}))""";
            yield break;
        }
        if (measure is not null)
            yield return $"({measure.Holds})";
        if (filter.Row is null)
            yield break;
        if (by != TaskReport.ByTime)
            yield return Grouping(by, frame).Holds(filter.Row);
        else
        {
            var part = frame.Period.Part(filter.Row);
            yield return $"({plan.Moment} >= {ReportFrame.Moment(part.Start)} AND {plan.Moment} < {ReportFrame.Moment(part.End)})";
        }
    }

    /// <param name="handler">With the filter of the list, whose report says which one it is.</param>
    public async Task<ReportFound> MakeAsync(IDbConnection connection, TaskActor actor, ITaskListHandler handler, ListRequest request, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(handler);
        ArgumentNullException.ThrowIfNull(request);
        var filter = handler.Filter.Report ?? throw Wrong(nameof(TaskFilter.Report));
        (filter.Measure, filter.Row) = (null, null);
        var (report, by, frame, plan) = Read(actor, filter, request.TimeZone);
        if (report.OfEnds && TaskViewEndpoint.ProjectOf(request) is null)
            throw new ValidationError("ProjectNeeded", nameof(TaskRow.ProjectId), TaskReportTexts.ProjectNeeded.ToString(texts));

        var found = await TaskFound.ReadAsync(connection, handler, request, cancellationToken);
        var parts = PartsOf(report, frame);
        var byTime = by == TaskReport.ByTime;
        var grouping = byTime ? null : Grouping(by, frame);
        var key = grouping?.Key ?? (report.OfEnds ? "NULL::text" : $"width_bucket({plan.Moment}, ARRAY[{string.Join(", ", parts.Select(part => ReportFrame.Moment(part.Start)))}])::text");
        var values = $"""to_json(ARRAY[{string.Join(", ", plan.Measures.Select(measure => $"({measure.Sum})::float8"))}])::text AS "Values" """;
        var lines = found.Read<Line>(key, "GroupKey", tasks => report.OfEnds
            ? $"""
                SELECT P."At"::text AS "Key", false AS "IsTotal", {values} FROM ({tasks}) T0 CROSS JOIN LATERAL {StandardReports.Spans} S
                JOIN (VALUES {string.Join(", ", parts.Select((part, at) => $"({at + 1}, {ReportFrame.Moment(part.End)})"))}) P ("At", "End") ON {AtEnd} GROUP BY 1
                """
            : $"""SELECT T0."GroupKey" AS "Key", GROUPING(T0."GroupKey") = 1 AS "IsTotal", {values} FROM ({tasks}) T0 GROUP BY GROUPING SETS ((T0."GroupKey"), ())""").ToList();

        // A part without any task has no line. Nothing was counted there, which is not the same as a share of nothing.
        var nothing = plan.Measures.Select(measure => measure.Sum.StartsWith("count(", StringComparison.Ordinal) || measure.Sum.StartsWith("COALESCE(sum(", StringComparison.Ordinal) ? 0 : (double?)null).ToList();
        var known = lines.Where(line => !line.IsTotal).ToDictionary(line => line.Key ?? "", line => (IReadOnlyList<double?>)JsonSerializer.Deserialize<List<double?>>(line.Values)!);
        List<ReportRow> rows = byTime
            ? [.. parts.Select((part, at) => new ReportRow { Key = part.Key, Name = "", From = part.Key, To = part.Last.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture), Values = known.GetValueOrDefault($"{at + 1}", nothing) })]
            : [.. grouping!.Name(connection, known.Keys).Select(group => new ReportRow { Key = group.Key, Name = group.Name, Values = known[group.Key] })];
        var total = report.OfEnds ? rows.Count == 0 ? nothing : rows[^1].Values : lines.Where(line => line.IsTotal).Select(line => JsonSerializer.Deserialize<List<double?>>(line.Values)!).Single();
        return new()
        {
            Columns = [.. plan.Measures.Select(measure => new ReportColumn { Key = measure.Key, Name = measure.Name.ToString(texts), Unit = measure.Unit })],
            Rows = [.. rows.Take(MostRows)], LeftOut = Math.Max(rows.Count - MostRows, 0), Total = [.. plan.Measures.Select((measure, at) => measure.HasTotal ? total[at] : null)],
        };
    }

    /// <summary>In SQL, that S is what the task meant at the end of P.</summary>
    private const string AtEnd = """S."From" < P."End" AND S."To" >= P."End" """;

    /// <summary>What has not begun yet says nothing about how things stood.</summary>
    private static IReadOnlyList<ReportPart> PartsOf(TaskReport report, ReportFrame frame) =>
        report.OfEnds ? [.. frame.Period.Parts.Where((part, at) => at == 0 || part.Start <= frame.Now.UtcDateTime)] : frame.Period.Parts;

    private (TaskReport Report, string By, ReportFrame Frame, ReportPlan Plan) Read(TaskActor actor, TaskReportFilter filter, string? timeZone)
    {
        var report = Of(filter.Key);
        var by = filter.By ?? report.By[0];
        if (!report.By.Contains(by))
            throw Wrong(nameof(TaskReportFilter.By));
        var frame = new ReportFrame(actor, PeriodOf(filter, timeZone), ReaderZone.Of(timeZone), clock.GetUtcNow());
        return (report, by, frame, report.Plan(frame));
    }

    /// <summary>By what a status means and not by its name, because every workflow has its own.</summary>
    private TaskGrouping Grouping(string by, ReportFrame frame) => TaskGrouping.Of(by, frame.Actor, null, () => frame.Zone, frame.Now, texts);

    private static ValidationError Wrong(string field) => new("InvalidFilter", field, $"{field} has an unknown value.");
}
