using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public sealed class RecurrenceRequest : ServiceRequest
{
    /// <summary>Any task of the series, or the one that shall come again.</summary>
    public int TaskId { get; set; }
    public RecurrenceRule? Rule { get; set; }
    public string? TimeZone { get; set; }
    public int DaysAhead { get; set; }
    /// <summary>Of the series for a new rule, of the task for a change of its fields.</summary>
    public int? Version { get; set; }
    /// <summary>One of <see cref="SeriesScope"/>.</summary>
    public string? Scope { get; set; }
    public TaskRow? Entity { get; set; }
    /// <summary>A planned occurrence. Null for the task itself.</summary>
    public DateOnly? Day { get; set; }
    public bool Pause { get; set; }
}

public sealed class SeriesLine
{
    public required DateOnly Day { get; init; }
    public required bool IsSkipped { get; init; }
    /// <summary>Only for a task that the reader sees.</summary>
    public int? TaskId { get; init; }
    public string? State { get; init; }
    public DateOnly? DueDate { get; init; }
}

public sealed class RecurrenceResponse : ServiceResponse
{
    /// <summary>Null for a task that does not come again.</summary>
    public RecurrenceRule? Rule { get; init; }
    public string? TimeZone { get; init; }
    public int DaysAhead { get; init; }
    public bool IsPaused { get; init; }
    public bool IsOver { get; init; }
    /// <summary>A code why the next task could not be made.</summary>
    public string? Problem { get; init; }
    public int? Version { get; init; }
    /// <summary>With whose rights the tasks are made.</summary>
    public string? ActorName { get; init; }
    public IReadOnlyList<SeriesLine> Past { get; init; } = [];
    public IReadOnlyList<PlannedOccurrence> Next { get; init; } = [];
    public bool MayEdit { get; init; }
}

public sealed class RecurrenceDaysResponse : ServiceResponse
{
    public required IReadOnlyList<PlannedOccurrence> Next { get; init; }
}

[Route("Services/Tasks/Recurrence/[action]")]
[ConnectionKey("Default"), ServiceAuthorize(TaskPermissions.View)]
public sealed class RecurrenceEndpoint(TaskActors actors, TaskDesk desk, SeriesDesk series) : ServiceEndpoint
{
    private const int MostPast = 20, MostNext = 10;

    [HttpPost]
    public RecurrenceResponse Of(IDbConnection connection, TaskIdRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        desk.Seen(connection, actor, request.TaskId, null);
        var mayEdit = TaskAccess.RightsTo(connection, actor, [request.TaskId])[request.TaskId].MayEdit;
        if (SeriesDesk.SeriesOf(connection, request.TaskId) is not int id || SeriesDesk.Read(connection, id) is not { } one)
            return new() { MayEdit = mayEdit };
        var there = SeriesDesk.Occurrences(connection, id);
        var past = there.Take(MostPast).ToList();
        var seen = TaskAccess.RightsTo(connection, actor, past.Select(line => line.TaskId).OfType<int>());
        return new()
        {
            Rule = one.Rule, TimeZone = one.TimeZone, DaysAhead = one.DaysAhead, IsPaused = one.IsPaused, IsOver = one.IsOver, Problem = one.Problem, Version = one.Version, MayEdit = mayEdit,
            ActorName = TaskDesk.NamesOf(connection, [one.ActorId]).Values.FirstOrDefault(),
            Past = [.. past.Select(line => line.TaskId is int task && seen.ContainsKey(task)
                ? new SeriesLine { Day = line.Day, IsSkipped = line.IsSkipped, TaskId = task, State = line.State, DueDate = line.DueDate } : new SeriesLine { Day = line.Day, IsSkipped = line.IsSkipped })],
            Next = [.. SeriesDesk.Planned(one, there, WorkDayStore.Read(connection, actor.CompanyId), series.Today(one)).Take(MostNext)],
        };
    }

    /// <summary>What a rule would give, before it is saved.</summary>
    [HttpPost]
    public RecurrenceDaysResponse Preview(IDbConnection connection, RecurrenceRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var week = WorkDayStore.Read(connection, actors.Current.CompanyId);
        var rule = request.Rule is { } wish ? wish with { WeekStart = (int)week.FirstDay } : null;
        return rule?.IsValid() == true ? new() { Next = [.. rule.Days(week, rule.From).Take(Math.Min(MostNext, (rule.Times ?? MostNext + 1) - 1)).Select(one => new PlannedOccurrence { Day = one.Day, DueDate = one.Due })] }
            : throw new ValidationError("WrongRule", "Rule", RecurrenceTexts.WrongRule.ToString(Localizer));
    }

    [HttpPost]
    public RecurrenceResponse Save(IUnitOfWork uow, RecurrenceRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        series.Save(uow, actors.Current, request.TaskId, request.Rule, request.TimeZone, request.DaysAhead, request.Version);
        return Of(uow.Connection, new() { TaskId = request.TaskId });
    }

    [HttpPost]
    public ServiceResponse Remove(IUnitOfWork uow, RecurrenceRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        series.Remove(uow, actors.Current, request.TaskId);
        return new();
    }

    [HttpPost]
    public ServiceResponse Pause(IUnitOfWork uow, RecurrenceRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        series.SetPaused(uow, actors.Current, request.TaskId, request.Pause);
        return new();
    }

    [HttpPost]
    public ServiceResponse Skip(IUnitOfWork uow, RecurrenceRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        series.Skip(uow, actors.Current, request.TaskId, request.Day);
        return new();
    }

    [HttpPost]
    public TaskSaveResponse MakeEarly(IUnitOfWork uow, RecurrenceRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        return new() { TaskId = series.MakeEarly(uow, actors.Current, request.TaskId, request.Day ?? throw new ValidationError("Required", "Day", "Day is needed.")) };
    }

    [HttpPost]
    public ServiceResponse Change(IUnitOfWork uow, RecurrenceRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        series.Change(uow, actors.Current, request.TaskId, request.Entity ?? new(), request.Version, request.Scope);
        return new();
    }
}
