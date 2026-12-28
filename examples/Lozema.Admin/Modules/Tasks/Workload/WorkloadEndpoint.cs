using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public class WorkloadRequest : TimeZoneRequest
{
    /// <summary>Any day of the first week that is shown. Null for this week.</summary>
    public DateOnly? From { get; set; }
    /// <summary>One week by its days, or else eight weeks.</summary>
    public bool ByDay { get; set; }
    public int? TeamId { get; set; }
}

public sealed class WorkloadOfRequest : WorkloadRequest
{
    public int UserId { get; set; }
}

public sealed class WorkloadResponse : ServiceResponse
{
    public required DateOnly Today { get; init; }
    public required IReadOnlyList<WorkloadColumn> Columns { get; init; }
    public required IReadOnlyList<WorkloadPerson> People { get; init; }
    /// <summary>There are more people than one answer holds. A team makes the list shorter.</summary>
    public required bool HasMore { get; init; }
    public required IReadOnlyList<WorkloadTeam> Teams { get; init; }
}

public sealed class WorkloadOfResponse : ServiceResponse
{
    public required IReadOnlyList<WorkloadTask> Tasks { get; init; }
}

/// <summary>Planned work against work time, for whoever leads teams.</summary>
[Route("Services/Tasks/Workload/[action]")]
[ConnectionKey(typeof(TaskRow)), ServiceAuthorize(TimePermissions.Workload)]
public sealed class WorkloadEndpoint(TaskActors actors, TimeDesk desk, ITextLocalizer texts) : ServiceEndpoint
{
    private const int Weeks = 8, FurthestDays = 2 * 366;

    [HttpPost]
    public WorkloadResponse List(IDbConnection connection, WorkloadRequest request)
    {
        var (actor, week, today, columns) = Asked(connection, request);
        var (people, hasMore) = WorkloadReads.People(connection, actor, week, today, columns, request.TeamId);
        return new() { Today = today, Columns = columns, People = people, HasMore = hasMore, Teams = WorkloadReads.Teams(connection, actor) };
    }

    /// <summary>The tasks behind the numbers of one person.</summary>
    [HttpPost]
    public WorkloadOfResponse Of(IDbConnection connection, WorkloadOfRequest request)
    {
        var (actor, week, today, columns) = Asked(connection, request);
        return new()
        {
            Tasks = WorkloadReads.Tasks(connection, actor, week, today, columns, request.UserId) ?? throw new ValidationError("EntityNotFound", nameof(request.UserId), TaskRuleTexts.NoSuchPerson.ToString(texts)),
        };
    }

    private (TaskActor Actor, WorkWeek Week, DateOnly Today, IReadOnlyList<WorkloadColumn> Columns) Asked(IDbConnection connection, WorkloadRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        var week = WorkDayStore.Read(connection, actor.CompanyId);
        var today = desk.Today(ReaderZone.Of(request.TimeZone));
        var day = request.From ?? today;
        if (Math.Abs(day.DayNumber - today.DayNumber) > FurthestDays)
            throw new ValidationError("WrongValue", nameof(request.From), TaskRuleTexts.WrongValue.ToString(texts));
        var first = day.AddDays(-(((int)day.DayOfWeek - (int)week.FirstDay + 7) % 7));
        var step = request.ByDay ? 1 : 7;
        return (actor, week, today, [.. Enumerable.Range(0, request.ByDay ? 7 : Weeks).Select(place =>
        {
            var from = first.AddDays(place * step);
            return new WorkloadColumn { First = from, Last = from.AddDays(step - 1), Capacity = week.DayMinutes * Enumerable.Range(0, step).Count(more => from.AddDays(more) >= today && week.IsWorkDay(from.AddDays(more))) };
        })]);
    }
}
