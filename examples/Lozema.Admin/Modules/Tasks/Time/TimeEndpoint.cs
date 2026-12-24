using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public class TimeZoneRequest : ServiceRequest
{
    /// <summary>Such as Asia/Riyadh. It decides which day it is for the person.</summary>
    public string? TimeZone { get; set; }
}

public sealed class TimerStartRequest : TimeZoneRequest
{
    public int TaskId { get; set; }
    /// <summary>Writes down the hours of the timer that is there already.</summary>
    public bool StopOther { get; set; }
}

public sealed class TimerStopRequest : ServiceRequest
{
    /// <summary>Its minutes take the place of what the timer counted.</summary>
    public TimeWish? Entity { get; set; }
}

public sealed class TimerResponse : ServiceResponse
{
    /// <summary>Null when there is none.</summary>
    public TimerNow? Timer { get; init; }
    /// <summary>What was written down by this request.</summary>
    public int? TimeEntryId { get; init; }
}

public sealed class TimeSaveRequest : TimeZoneRequest
{
    /// <summary>One for each thing to do, and the same for each try. Only for a new entry.</summary>
    public Guid? RequestId { get; set; }
    /// <summary>For a change.</summary>
    public TimeKey? Key { get; set; }
    public TimeWish? Entity { get; set; }
}

public class TimePeriodRequest : ServiceRequest
{
    public DateOnly From { get; set; }
    public DateOnly To { get; set; }
}

public sealed class TimeListRequest : TimePeriodRequest
{
    /// <summary>Null for the signed-in person.</summary>
    public int? UserId { get; set; }
}

public sealed class TimeEntriesResponse : ServiceResponse
{
    public required IReadOnlyList<TimeEntryItem> Entries { get; init; }
}

public sealed class TimeOfTaskResponse : ServiceResponse
{
    /// <summary>Hours that the reader may see one by one.</summary>
    public required IReadOnlyList<TimeEntryItem> Entries { get; init; }
    /// <summary>Of everybody.</summary>
    public required int Minutes { get; init; }
    public required bool MayRecord { get; init; }
    public TimerNow? Timer { get; init; }
}

public sealed class TimeCountResponse : ServiceResponse
{
    public required int Count { get; init; }
}

public sealed class TimeReviewRequest : ServiceRequest
{
    public int UserId { get; set; }
    public List<TimeKey>? Keys { get; set; }
    public bool IsApproved { get; set; }
    /// <summary>What has to be changed. Needed to send something back.</summary>
    public string? Reason { get; set; }
}

public sealed class TimePeopleResponse : ServiceResponse
{
    public required IReadOnlyList<TimePerson> People { get; init; }
}

public sealed class TimeReportRequest : TimePeriodRequest
{
    /// <summary>A word of <see cref="TimeScope"/>.</summary>
    public string? Scope { get; set; }
    /// <summary>A word of <see cref="TimeGroup"/>.</summary>
    public string? By { get; set; }
}

public sealed class TimeReportResponse : ServiceResponse
{
    public required IReadOnlyList<TimeSum> Rows { get; init; }
}

/// <summary>The timer, the hours and their approval. Whose hours somebody sees is decided by <see cref="TimeAccess"/>.</summary>
[Route("Services/Tasks/Time/[action]")]
[ConnectionKey(typeof(TimeEntryRow)), ServiceAuthorize(TaskPermissions.View)]
public sealed class TimeEndpoint(TaskActors actors, TimeDesk desk, ITextLocalizer texts, TimeProvider clock) : ServiceEndpoint
{
    private const int LongestReport = 366;

    [HttpPost]
    public TimerResponse Timer(IDbConnection connection, ServiceRequest request) => Now(connection);

    [HttpPost]
    public TimerResponse Start(IUnitOfWork uow, TimerStartRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        desk.Start(uow, actors.Current, request.TaskId, ReaderZone.Of(request.TimeZone), request.StopOther);
        return Now(uow.Connection);
    }

    [HttpPost]
    public TimerResponse Pause(IUnitOfWork uow, ServiceRequest request) => Set(uow, isPaused: true);

    [HttpPost]
    public TimerResponse Resume(IUnitOfWork uow, ServiceRequest request) => Set(uow, isPaused: false);

    /// <summary>A second request finds no timer, so nothing is counted twice.</summary>
    [HttpPost]
    public TimerResponse Stop(IUnitOfWork uow, TimerStopRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        return new() { TimeEntryId = desk.Stop(uow, actors.Current, request.Entity ?? new()) };
    }

    [HttpPost]
    public TimerResponse Discard(IUnitOfWork uow, ServiceRequest request)
    {
        desk.Discard(uow, actors.Current);
        return new();
    }

    [HttpPost]
    public TimeEntriesResponse List(IDbConnection connection, TimeListRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        desk.CheckPeriod(request.From, request.To);
        var actor = actors.Current;
        return new() { Entries = TimeReads.Entries(connection, actor, request.From, request.To, request.UserId ?? actor.UserId, null) };
    }

    /// <summary>For the tab of a task.</summary>
    [HttpPost]
    public TimeOfTaskResponse OfTask(IDbConnection connection, TaskIdRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        if (!TaskAccess.RightsTo(connection, actor, [request.TaskId]).ContainsKey(request.TaskId))
            throw new ValidationError("EntityNotFound", nameof(request.TaskId), TaskRuleTexts.NoSuchTask.ToString(texts));
        return new()
        {
            Entries = TimeReads.Entries(connection, actor, DateOnly.FromDateTime(DateTime.UnixEpoch), DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime).AddDays(2), null, request.TaskId),
            Minutes = TimeReads.OfTasks(connection, actor, [request.TaskId]).GetValueOrDefault(request.TaskId),
            MayRecord = TimeDesk.MayRecordOn(connection, actor, request.TaskId),
            Timer = TimeReads.Timer(connection, actor, clock.GetUtcNow()),
        };
    }

    [HttpPost]
    public TimerResponse Create(IUnitOfWork uow, TimeSaveRequest request, [FromServices] HandledRequests handled)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handled);
        if (!handled.IsNew(uow.Connection, request.RequestId, "TaskTime.Create", request))
            return new() { TimeEntryId = HandledRequests.RecordOf(uow.Connection, request.RequestId!.Value) };
        var id = desk.Create(uow, actors.Current, request.Entity ?? new(), ReaderZone.Of(request.TimeZone));
        HandledRequests.Remember(uow.Connection, request.RequestId!.Value, id);
        return new() { TimeEntryId = id };
    }

    [HttpPost]
    public ServiceResponse Update(IUnitOfWork uow, TimeSaveRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        desk.Update(uow, actors.Current, request.Key ?? new(), request.Entity ?? new(), ReaderZone.Of(request.TimeZone));
        return new();
    }

    [HttpPost]
    public ServiceResponse Delete(IUnitOfWork uow, TimeKeyRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        desk.Delete(uow, actors.Current, request.Key ?? new());
        return new();
    }

    /// <summary>Hands in the own hours of these days.</summary>
    [HttpPost]
    public TimeCountResponse HandIn(IUnitOfWork uow, TimePeriodRequest request) => HandIn(uow, request, isTakenBack: false);

    /// <summary>Takes back the own hours that nobody has reviewed yet.</summary>
    [HttpPost]
    public TimeCountResponse TakeBack(IUnitOfWork uow, TimePeriodRequest request) => HandIn(uow, request, isTakenBack: true);

    [HttpPost, ServiceAuthorize(TimePermissions.Review)]
    public TimePeopleResponse People(IDbConnection connection, TimePeriodRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        desk.CheckPeriod(request.From, request.To);
        return new() { People = TimeReads.People(connection, actors.Current, request.From, request.To) };
    }

    [HttpPost, ServiceAuthorize(TimePermissions.Review)]
    public ServiceResponse Review(IUnitOfWork uow, TimeReviewRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        desk.Review(uow, actors.Current, request.UserId, request.Keys ?? [], request.IsApproved, request.Reason);
        return new();
    }

    /// <summary>Sums of a period of at most a year.</summary>
    [HttpPost]
    public TimeReportResponse Report(IDbConnection connection, TimeReportRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        desk.CheckPeriod(request.From, request.To, LongestReport);
        var (actor, scope, by) = (actors.Current, request.Scope ?? TimeScope.Mine, request.By ?? TimeGroup.Task);
        if (scope is not (TimeScope.Mine or TimeScope.People or TimeScope.Work) || by is not (TimeGroup.Day or TimeGroup.Task or TimeGroup.Project or TimeGroup.Person))
            throw new ValidationError("WrongValue", nameof(request.By), TaskRuleTexts.WrongValue.ToString(texts));
        // Who worked how long is only for whoever reviews it.
        if (scope == TimeScope.People ? !actor.Has(TimePermissions.Review) : by == TimeGroup.Person)
            throw new ValidationError("AccessDenied", nameof(request.Scope), TaskRuleTexts.NoRight.ToString(texts));
        return new() { Rows = TimeReads.Sums(connection, actor, request.From, request.To, scope, by) };
    }

    private TimerResponse Now(IDbConnection connection) => new() { Timer = TimeReads.Timer(connection, actors.Current, clock.GetUtcNow()) };

    private TimerResponse Set(IUnitOfWork uow, bool isPaused)
    {
        ArgumentNullException.ThrowIfNull(uow);
        desk.Pause(uow, actors.Current, isPaused);
        return Now(uow.Connection);
    }

    private TimeCountResponse HandIn(IUnitOfWork uow, TimePeriodRequest request, bool isTakenBack)
    {
        ArgumentNullException.ThrowIfNull(request);
        return new() { Count = desk.HandIn(uow, actors.Current, request.From, request.To, isTakenBack) };
    }
}

public sealed class TimeKeyRequest : ServiceRequest
{
    public TimeKey? Key { get; set; }
}
