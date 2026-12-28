using System.Data;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public sealed class DependencyRequest : ServiceRequest
{
    /// <summary>The task that waits, and the one it waits for. For a new one.</summary>
    public int TaskId { get; set; }
    public int BeforeId { get; set; }
    public int DependencyId { get; set; }
    public string? Kind { get; set; }
    /// <summary>Work days between the two. Below zero they may overlap.</summary>
    public int LagDays { get; set; }
}

public sealed class DependenciesResponse : ServiceResponse
{
    /// <summary>What the task waits for. One that the reader does not see is there without its number and its title.</summary>
    public required IReadOnlyList<DependencyLine> Before { get; init; }
    /// <summary>What waits for the task, as far as the reader sees it.</summary>
    public required IReadOnlyList<DependencyLine> After { get; init; }
    public required bool MayEdit { get; init; }
}

[Route("Services/Tasks/Dependency/[action]")]
[ConnectionKey("Default"), ServiceAuthorize(TaskPermissions.View)]
public sealed class DependencyEndpoint(TaskActors actors, TaskDesk desk, DependencyDesk dependencies) : ServiceEndpoint
{
    [HttpPost]
    public DependenciesResponse Of(IDbConnection connection, TaskIdRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        desk.Seen(connection, actor, request.TaskId, null);
        var (before, after) = DependencyDesk.Read(connection, actor, request.TaskId);
        return new() { Before = before, After = after, MayEdit = TaskAccess.RightsTo(connection, actor, [request.TaskId])[request.TaskId].MayEdit };
    }

    [HttpPost]
    public NewIdResponse Add(IUnitOfWork uow, DependencyRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        return new() { Id = dependencies.Add(uow, actors.Current, request.TaskId, request.BeforeId, request.Kind ?? DependencyKind.FinishToStart, request.LagDays) };
    }

    [HttpPost]
    public ServiceResponse Change(IUnitOfWork uow, DependencyRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        dependencies.Change(uow, actors.Current, request.DependencyId, request.Kind, request.LagDays);
        return new();
    }

    [HttpPost]
    public ServiceResponse Remove(IUnitOfWork uow, DependencyRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        dependencies.Remove(uow, actors.Current, request.DependencyId);
        return new();
    }
}
