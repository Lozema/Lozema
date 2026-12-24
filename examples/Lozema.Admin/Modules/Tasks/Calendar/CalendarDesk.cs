using System.Data;
using Lozema.Admin.Host.Services;

namespace Lozema.Admin.Tasks;

[NestedLocalTexts(Prefix = "Site.TaskRules.Calendar.")]
public static class CalendarTexts
{
    public static readonly LocalText WrongPeriod = "فترة التقويم غير مقبولة. {0} يومًا بحد أقصى.";
    public static readonly LocalText WrongTime = "اكتب يومًا، أو يومًا وساعة.";
}

public sealed class CalendarRequest : ServiceRequest
{
    public DateOnly From { get; set; }
    public DateOnly To { get; set; }
    /// <summary>Of the reader. Hours are told by its clocks.</summary>
    public string? TimeZone { get; set; }
    public TaskFilter? Filter { get; set; }
    public int? ProjectId { get; set; }
    public int? TeamId { get; set; }
}

public sealed class CalendarItem
{
    /// <summary>For a planned one: the latest task of its series.</summary>
    public int TaskId { get; set; }
    public string Title { get; set; } = "";
    /// <summary>See <see cref="LocalTime"/>. Null for a task with only a day on which it is due.</summary>
    public string? Start { get; set; }
    public string? End { get; set; }
    /// <summary>A day of a series that has no task yet. It can be made or skipped, and not moved.</summary>
    public DateOnly? Planned { get; set; }
    public bool Repeats { get; set; }
    public string Kind { get; set; } = "";
    public string State { get; set; } = "";
    public string? StatusName { get; set; }
    public string? StatusTone { get; set; }
    public string Priority { get; set; } = "";
    public bool IsOverdue { get; set; }
    /// <summary>Only when the reader sees the project.</summary>
    public int? ProjectId { get; set; }
    public string? ProjectName { get; set; }
    public int? Color { get; set; }
    public int? AssigneeId { get; set; }
    public string? AssigneeName { get; set; }
    public int Version { get; set; }
    public bool MayEdit { get; set; }
}

public sealed class CalendarResponse : ServiceResponse
{
    public required IReadOnlyList<CalendarItem> Items { get; init; }
    /// <summary>There are more than the answer holds.</summary>
    public required bool IsCut { get; init; }
    public required DateOnly Today { get; init; }
    public required DaysOff DaysOff { get; init; }
}

public sealed class CalendarMoveRequest : ServiceRequest
{
    public int TaskId { get; set; }
    public int? Version { get; set; }
    public string? TimeZone { get; set; }
    /// <summary>Null takes it away.</summary>
    public string? Start { get; set; }
    public string? End { get; set; }
}

/// <summary>TM-11.2. Tasks on the days of the reader.</summary>
public sealed class CalendarDesk(TaskDesk desk, ITextLocalizer texts, TimeProvider clock)
{
    public const int MostDays = 100, MostItems = 1000, MostSeries = 500;

    private sealed class Found
    {
        public int TaskId { get; set; }
        public int? SeriesId { get; set; }
        public string Title { get; set; } = "";
        public string Kind { get; set; } = "";
        public string State { get; set; } = "";
        public string? StatusName { get; set; }
        public string? StatusTone { get; set; }
        public string Priority { get; set; } = "";
        public DateOnly? StartDate { get; set; }
        public string? StartTime { get; set; }
        public DateOnly? DueDate { get; set; }
        public string? DueTime { get; set; }
        public string? TimeZone { get; set; }
        public int? ProjectId { get; set; }
        public string? ProjectName { get; set; }
        public int? Color { get; set; }
        public int? AssigneeId { get; set; }
        public string? AssigneeName { get; set; }
        public int Version { get; set; }
    }

    public CalendarResponse Read(IDbConnection connection, TaskActor actor, CalendarRequest request)
    {
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(request);
        if (request.To < request.From || request.To.DayNumber - request.From.DayNumber >= MostDays || request.From.Year is < 1900 or > 2300)
            throw Refuse("WrongPeriod", nameof(request.From), CalendarTexts.WrongPeriod, MostDays);
        var (zone, now) = (ReaderZone.Of(request.TimeZone), clock.GetUtcNow());
        var local = TimeZoneInfo.ConvertTime(now, zone).DateTime;
        var today = DateOnly.FromDateTime(local);
        var filter = request.Filter ?? new();
        // No zone moves an hour by more than a day.
        var tasks = Tasks(connection, actor, request, filter, now, """
            ((t."DueDate" >= @from AND COALESCE(t."StartDate", t."DueDate") <= @to) OR (t."DueDate" IS NULL AND t."StartDate" BETWEEN @from AND @to))
            """, "", MostItems + 1);
        var isCut = tasks.Count > MostItems;
        var items = tasks.Take(MostItems).Select(task => (Task: task, Item: ItemOf(task, zone))).Where(one => Touches(one.Item)).ToList();
        var rights = TaskAccess.RightsTo(connection, actor, items.Select(one => one.Task.TaskId));
        foreach (var (task, item) in items)
        {
            item.MayEdit = rights.TryGetValue(task.TaskId, out var own) && own.MayEdit;
            item.IsOverdue = TaskState.IsOpen(task.State) && task.DueDate is not null && LocalTime.Read(item.End) is { } end && (end.Time is TimeOnly time ? end.Day.ToDateTime(time) < local : end.Day < today);
        }
        var week = WorkDayStore.Read(connection, actor.CompanyId);
        var planned = Planned(connection, actor, request, filter, now, week, zone);
        // Whoever may change the latest task may create or skip the days after it.
        var ofSeries = TaskAccess.RightsTo(connection, actor, planned.Select(one => one.TaskId).Distinct());
        foreach (var one in planned)
            one.MayEdit = ofSeries.TryGetValue(one.TaskId, out var own) && own.MayEdit;
        isCut |= items.Count + planned.Count > MostItems;
        return new() { Items = [.. items.Select(one => one.Item).Concat(planned).Take(MostItems)], IsCut = isCut, Today = today, DaysOff = DaysOff.Of(week, request.From, request.To) };

        bool Touches(CalendarItem item) => LocalTime.Read(item.Start ?? item.End)!.Value.Day <= request.To && LocalTime.Read(item.End ?? item.Start)!.Value.Day >= request.From;
    }

    private static List<Found> Tasks(IDbConnection connection, TaskActor actor, CalendarRequest request, TaskFilter filter, DateTimeOffset now, string dates, string join, int most)
    {
        if (filter.Tags is { Count: > 0 } || filter.RecordType is { Length: > 0 })
            throw new ValidationError("InvalidFilter", nameof(TaskFilter.Tags), "The calendar has no filter for tags and records.");
        var conditions = TaskListHandler.Conditions(actor, filter, request.TimeZone, now, "t").Prepend(TaskAccess.SeesTask(actor, "t")).Append(dates);
        if (request.ProjectId is not null)
            conditions = conditions.Append("""t."ProjectId" = @ProjectId""");
        if (request.TeamId is not null)
            conditions = conditions.Append("""t."TeamId" = @TeamId""");
        return [.. connection.Query<Found>($"""
            SELECT t."TaskId", t."Title", t."Kind", t."State", {TaskDesk.Name("s")} AS "StatusName", s."Tone" AS "StatusTone", t."Priority", t."StartDate", t."StartTime", t."DueDate", t."DueTime", t."TimeZone",
                p."ProjectId", p."Name" AS "ProjectName", p."Color"::int AS "Color", t."AssigneeId", u."DisplayName" AS "AssigneeName", t."Version", r."SeriesId"
            FROM "Tasks" t JOIN "TaskStatuses" s ON s."StatusId" = t."StatusId" LEFT JOIN "Users" u ON u."UserId" = t."AssigneeId"
                LEFT JOIN "Projects" p ON p."ProjectId" = t."ProjectId" AND {TaskAccess.SeesProject(actor, "p")} {(join.Length > 0 ? join : """LEFT JOIN "TaskOccurrences" r ON r."TaskId" = t."TaskId" """)}
            WHERE {string.Join(" AND ", conditions)} ORDER BY COALESCE(t."StartDate", t."DueDate"), t."TaskId" LIMIT {most}
            """, new { from = request.From.AddDays(-1), to = request.To.AddDays(1), request.ProjectId, request.TeamId })];
    }

    private sealed class Used
    {
        public int SeriesId { get; set; }
        public int Count { get; set; }
        public DateOnly[] Days { get; set; } = [];
    }

    /// <summary>
    /// Whoever sees the latest task of a series sees the days that are planned after it. The title is that of this task: what the series
    /// holds for later ones may be for other eyes.
    /// </summary>
    private static List<CalendarItem> Planned(IDbConnection connection, TaskActor actor, CalendarRequest request, TaskFilter filter, DateTimeOffset now, WorkWeek week, TimeZoneInfo zone)
    {
        if (filter.Archived == true || filter.Open == false || filter.Due is { Length: > 0 })
            return [];
        // The latest one may be completed, and those that come are open all the same.
        var any = new TaskFilter { Scope = filter.Scope, PersonId = filter.PersonId, TopOnly = filter.TopOnly };
        var latest = Tasks(connection, actor, request, any, now, "true", """
            JOIN (SELECT DISTINCT ON (o."SeriesId") o."SeriesId", o."TaskId" FROM "TaskOccurrences" o JOIN "TaskSeries" q USING ("SeriesId")
                WHERE o."TaskId" IS NOT NULL AND NOT q."IsPaused" AND NOT q."IsOver" ORDER BY o."SeriesId", o."Day" DESC) r ON r."TaskId" = t."TaskId"
            """, MostSeries);
        if (latest.Count == 0)
            return [];
        var ids = latest.Select(task => task.SeriesId!.Value).ToArray();
        var used = connection.Query<Used>("""
            SELECT "SeriesId", count(*)::int AS "Count", COALESCE(array_agg("Day") FILTER (WHERE "Day" > @since), '{}') AS "Days" FROM "TaskOccurrences" WHERE "SeriesId" = ANY(@ids) GROUP BY 1
            """, new { ids, since = DateOnly.FromDateTime(now.UtcDateTime).AddDays(-180) }).ToDictionary(one => one.SeriesId);
        var tasks = latest.ToDictionary(task => task.SeriesId!.Value);
        var items = new List<CalendarItem>();
        foreach (var series in SeriesDesk.ReadMany(connection, ids))
        {
            var (task, there) = (tasks[series.SeriesId], used[series.SeriesId]);
            var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(now, ReaderZone.Of(series.TimeZone)).DateTime);
            var (own, span) = (series.Template.Task, series.Template.SpanDays ?? 0);
            foreach (var one in SeriesDesk.Planned(series, there.Count, there.Days.ToHashSet(), week, today).TakeWhile(one => one.DueDate.AddDays(-span) <= request.To.AddDays(1)))
            {
                if (items.Count > MostItems)
                    return items;
                if (one.DueDate < request.From.AddDays(-1))
                    continue;
                var item = ItemOf(new()
                {
                    TaskId = task.TaskId, SeriesId = series.SeriesId, Title = task.Title, Kind = task.Kind, State = TaskState.ToDo, Priority = task.Priority, ProjectId = task.ProjectId, ProjectName = task.ProjectName, Color = task.Color,
                    AssigneeId = task.AssigneeId, AssigneeName = task.AssigneeName, Version = task.Version,
                    StartDate = series.Template.SpanDays is null ? null : one.DueDate.AddDays(-span), StartTime = own.StartTime, DueDate = one.DueDate, DueTime = own.DueTime, TimeZone = own.TimeZone,
                }, zone);
                item.Planned = one.Day;
                if (LocalTime.Read(item.Start ?? item.End)!.Value.Day <= request.To && LocalTime.Read(item.End)!.Value.Day >= request.From)
                    items.Add(item);
            }
        }
        return items;
    }

    private static CalendarItem ItemOf(Found task, TimeZoneInfo zone)
    {
        var own = task.TimeZone is null ? zone : ReaderZone.Of(task.TimeZone);
        var (start, end) = (LocalTime.Of(task.StartDate, task.StartTime)?.In(own, zone), LocalTime.Of(task.DueDate, task.DueTime)?.In(own, zone));
        // One of them is a day and the other an hour that falls on the day before it for this reader.
        if (start?.Day > end?.Day)
            start = new(end.Value.Day, null);
        return new()
        {
            TaskId = task.TaskId, Title = task.Title, Kind = task.Kind, State = task.State, StatusName = task.StatusName, StatusTone = task.StatusTone, Priority = task.Priority, Repeats = task.SeriesId is not null,
            ProjectId = task.ProjectId, ProjectName = task.ProjectName, Color = task.Color, AssigneeId = task.AssigneeId, AssigneeName = task.AssigneeName, Version = task.Version, Start = start?.ToString(), End = end?.ToString(),
        };
    }

    /// <summary>
    /// Gives a task another place on the calendar. Hours come by the clocks of the reader and are kept by those of the task, so it stays
    /// in the zone in which somebody planned it.
    /// </summary>
    public void Move(IUnitOfWork uow, TaskActor actor, CalendarMoveRequest wish)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(wish);
        var zone = ReaderZone.Of(wish.TimeZone);
        var task = desk.Seen(uow.Connection, actor, wish.TaskId, null);
        var own = task.TimeZone is null ? zone : ReaderZone.Of(task.TimeZone);
        var (start, end) = (Of(wish.Start, nameof(wish.Start)), Of(wish.End, nameof(wish.End)));
        desk.Update(uow, actor, wish.TaskId, new TaskRow
        {
            StartDate = start?.Day, StartTime = start?.Clock, DueDate = end?.Day, DueTime = end?.Clock, TimeZone = start?.Time is null && end?.Time is null ? null : own.Id,
        }, wish.Version ?? throw new ValidationError("Required", nameof(wish.Version), "Version is needed."));

        LocalTime? Of(string? text, string field) => string.IsNullOrEmpty(text) ? null : LocalTime.Read(text)?.In(zone, own) ?? throw Refuse("WrongValue", field, CalendarTexts.WrongTime);
    }

    private ValidationError Refuse(string code, string? field, LocalText text, params object[] parts) => new(code, field, string.Format(CultureInfo.CurrentCulture, text.ToString(texts), parts));
}
