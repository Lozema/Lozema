using System.Data;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public sealed class TeamSaveRequest : ServiceRequest
{
    /// <summary>Null for a new team.</summary>
    public int? TeamId { get; set; }
    public int? Version { get; set; }
    public TeamRow? Entity { get; set; }
}

public sealed class TeamIdRequest : ServiceRequest
{
    public int TeamId { get; set; }
}

public sealed class TeamResponse : ServiceResponse
{
    public required TeamRow Entity { get; init; }
}

[Route("Services/Tasks/Team/[action]")]
[ConnectionKey(typeof(TeamRow)), ServiceAuthorize(TaskPermissions.View)]
public sealed class TeamEndpoint(TaskActors actors, TeamDesk desk) : ServiceEndpoint
{
    [HttpPost]
    public Task<ListResponse<TeamRow>> List(IDbConnection connection, ListRequest request, [FromServices] ITeamListHandler handler, CancellationToken cancellationToken) => handler.ListAsync(connection, request, cancellationToken);

    [HttpPost]
    public TeamResponse Retrieve(IDbConnection connection, TeamIdRequest request, [FromServices] ITextLocalizer texts)
    {
        ArgumentNullException.ThrowIfNull(request);
        return new() { Entity = TeamDesk.Read(connection, actors.Current, request.TeamId) ?? throw new ValidationError("EntityNotFound", null, TaskRuleTexts.NoSuchTeam.ToString(texts)) };
    }

    /// <summary>A name that is taken is refused, so a repeated request makes no second team.</summary>
    [HttpPost, ServiceAuthorize(TaskPermissions.Teams)]
    public TeamResponse Save(IUnitOfWork uow, TeamSaveRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        var id = desk.Save(uow, actor, request.TeamId, request.Entity ?? new(), request.Version);
        return new() { Entity = TeamDesk.Read(uow.Connection, actor, id)! };
    }
}
