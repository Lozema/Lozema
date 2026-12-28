using System.Data;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public sealed class BaselineRequest : ServiceRequest
{
    public int ProjectId { get; set; }
    public int BaselineId { get; set; }
    public string? Name { get; set; }
}

public sealed class BaselineResponse : ServiceResponse
{
    public required IReadOnlyList<BaselineLine> Baselines { get; init; }
}

/// <summary>Nothing here moves a task that nobody confirmed: Preview only answers, and Apply writes what it is given.</summary>
[Route("Services/Tasks/Timeline/[action]")]
[ConnectionKey("Default"), ServiceAuthorize(TaskPermissions.View)]
public sealed class TimelineEndpoint(TaskActors actors, TimelineDesk timeline, BaselineDesk baselines) : ServiceEndpoint
{
    [HttpPost]
    public TimelineResponse Read(IDbConnection connection, TimelineRequest request) => timeline.Read(connection, actors.Current, request);

    [HttpPost]
    public CriticalResponse Critical(IDbConnection connection, ProjectIdRequest request) => timeline.Critical(connection, actors.Current, Must(request).ProjectId);

    [HttpPost]
    public PreviewResponse Preview(IDbConnection connection, NewDatesRequest request) => timeline.Preview(connection, actors.Current, Must(request).Moves);

    [HttpPost]
    public ServiceResponse Apply(IUnitOfWork uow, NewDatesRequest request)
    {
        timeline.Apply(uow, actors.Current, Must(request).Moves);
        return new();
    }

    [HttpPost]
    public BaselineResponse Baselines(IDbConnection connection, ProjectIdRequest request) => new() { Baselines = baselines.Of(connection, actors.Current, Must(request).ProjectId) };

    [HttpPost]
    public NewIdResponse SaveBaseline(IUnitOfWork uow, BaselineRequest request) => new() { Id = baselines.Save(uow, actors.Current, Must(request).ProjectId, request.Name) };

    [HttpPost]
    public ServiceResponse RemoveBaseline(IUnitOfWork uow, BaselineRequest request)
    {
        baselines.Remove(uow, actors.Current, Must(request).BaselineId);
        return new();
    }

    private static T Must<T>(T request) where T : class
    {
        ArgumentNullException.ThrowIfNull(request);
        return request;
    }
}
