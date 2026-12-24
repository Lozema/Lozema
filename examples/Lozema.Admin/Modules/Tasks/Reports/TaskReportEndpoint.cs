using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public sealed class NamedKey
{
    public required string Key { get; init; }
    public required string Name { get; init; }
}

public sealed class ReportAbout
{
    public required string Key { get; init; }
    public required string Name { get; init; }
    /// <summary>How its numbers are made, in the language of the reader.</summary>
    public required string Formula { get; init; }
    /// <summary>The usual one first.</summary>
    public required IReadOnlyList<NamedKey> By { get; init; }
    public required bool OverPeriod { get; init; }
    public required bool NeedsProject { get; init; }
}

public sealed class ReportsResponse : ServiceResponse
{
    public required IReadOnlyList<ReportAbout> Reports { get; init; }
    public required bool MayExport { get; init; }
}

public sealed class ReportResponse : ServiceResponse
{
    public required ReportAbout Report { get; init; }
    public required string By { get; init; }
    /// <summary>The days that it is about, for a report over a period.</summary>
    public string? From { get; init; }
    public string? To { get; init; }
    public required ReportFound Found { get; init; }
}

public sealed class CountsResponse : ServiceResponse
{
    public required IReadOnlyList<TaskGroup> Groups { get; init; }
}

/// <summary>TM-17. <see cref="TaskListRequest"/> with <see cref="TaskFilter.Report"/> says which report. Task/List shows the tasks behind a number with the same request.</summary>
[Route("Services/Tasks/Report/[action]")]
[ConnectionKey(typeof(TaskRow)), ServiceAuthorize(TaskReportPermissions.View)]
public sealed class TaskReportEndpoint(TaskActors actors, TaskReports reports, ITextLocalizer texts, TimeProvider clock) : ServiceEndpoint
{
    [HttpPost]
    public ReportsResponse List(ServiceRequest request) => new() { Reports = [.. reports.All.Select(About)], MayExport = actors.Current.Has(TaskPermissions.Export) };

    [HttpPost]
    public async Task<ReportResponse> Read(IDbConnection connection, TaskListRequest request, [FromServices] ITaskListHandler handler, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handler);
        handler.Filter = request.Filter ?? new();
        var found = await reports.MakeAsync(connection, actors.Current, handler, request, cancellationToken);
        var filter = handler.Filter.Report!;
        var report = reports.Of(filter.Key);
        var period = report.OverPeriod ? reports.PeriodOf(filter, request.TimeZone) : null;
        return new() { Report = About(report), By = filter.By ?? report.By[0], From = Day(period?.From), To = Day(period?.To), Found = found };
    }

    /// <summary>The table of the report as a file, with the line of all rows at its end.</summary>
    [HttpPost, ServiceAuthorize(TaskReportPermissions.View + "&" + TaskPermissions.Export)]
    public async Task<FileContentResult> Export(IUnitOfWork uow, TaskExportRequest request, [FromServices] ITaskListHandler handler, [FromServices] ListExport export, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handler);
        ArgumentNullException.ThrowIfNull(export);
        handler.Filter = request.Filter ?? new();
        var found = await reports.MakeAsync(uow.Connection, actors.Current, handler, request, cancellationToken);
        var filter = handler.Filter.Report!;
        var report = reports.Of(filter.Key);
        var isEnglish = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "en";
        // A share or an hour with sixteen digits helps nobody. A page rounds in the same way.
        List<List<object?>> rows = [.. found.Rows.Select(row => Row(row.From is null ? row.Name : row.From == row.To ? row.From : $"{row.From} – {row.To}", row.Values))];
        if (!report.OfEnds)
            rows.Add(Row(TaskReportTexts.AllRows.ToString(texts), found.Total));
        return export.Write(uow.Connection, request, TaskRow.Fields.RowIdentifier, report.Name.ToString(texts), $"tasks-{report.Key}",
            [reports.NameOf(filter.By ?? report.By[0]).ToString(texts), .. found.Columns.Select(column => TitleOf(column, isEnglish))], rows);

        static List<object?> Row(string name, IReadOnlyList<double?> values) => [name, .. values.Select(value => value is { } number ? Math.Round(number, 1) : (object?)null)];
    }

    /// <summary>How many tasks of a list each group has, for the parts of the dashboard. It is the ordinary list, so it needs no right of the reports.</summary>
    [HttpPost, ServiceAuthorize(TaskPermissions.View)]
    public async Task<CountsResponse> Counts(IDbConnection connection, TaskGroupsRequest request, [FromServices] ITaskListHandler handler, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handler);
        var by = TaskGrouping.Of(request.By, actors.Current, TaskViewEndpoint.ProjectOf(request), () => ReaderZone.Of(request.TimeZone), clock.GetUtcNow(), texts);
        handler.Filter = request.Filter ?? new();
        var counts = (await TaskFound.ReadAsync(connection, handler, request, cancellationToken)).Count(by).ToDictionary(one => one.Key, one => one.Count);
        var groups = by.Name(connection, counts.Keys);
        foreach (var group in groups)
            group.Count = counts[group.Key];
        return new() { Groups = groups };
    }

    private ReportAbout About(TaskReport report) => new()
    {
        Key = report.Key, Name = report.Name.ToString(texts), Formula = report.Formula.ToString(texts), By = [.. report.By.Select(by => new NamedKey { Key = by, Name = reports.NameOf(by).ToString(texts) })],
        OverPeriod = report.OverPeriod, NeedsProject = report.OfEnds,
    };

    private static string TitleOf(ReportColumn column, bool isEnglish) => column.Unit switch
    {
        ReportUnits.Percent => $"{column.Name} (%)",
        ReportUnits.Hours => $"{column.Name} ({(isEnglish ? "hours" : "ساعات")})",
        ReportUnits.Minutes => $"{column.Name} ({(isEnglish ? "minutes" : "دقائق")})",
        _ => column.Name,
    };

    private static string? Day(DateOnly? day) => day?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
}
