using System.Data;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public sealed class NoticeSettingsResponse : ServiceResponse
{
    public required TaskNoticeSettings Settings { get; init; }
    /// <summary>Of the company.</summary>
    public required int? EscalateAfter { get; init; }
    public required bool MaySetCompany { get; init; }
}

public sealed class SaveNoticeSettingsRequest : ServiceRequest
{
    public TaskNoticeSettings? Settings { get; set; }
}

public sealed class EscalationRequest : ServiceRequest
{
    /// <summary>Null for never.</summary>
    public int? Days { get; set; }
}

public sealed class MuteRequest : ServiceRequest
{
    public int TaskId { get; set; }
    public bool Mute { get; set; }
}

/// <summary>TM-10.3. Each person reads and changes only their own choice. The contract in words: docs/tasks/notices.md.</summary>
[Route("Services/Tasks/Notice/[action]")]
[ConnectionKey(typeof(TaskRow)), ServiceAuthorize(TaskPermissions.View)]
public sealed class TaskNoticeEndpoint(TaskActors actors, TaskNotices notices, TaskDesk desk) : ServiceEndpoint
{
    [HttpPost]
    public NoticeSettingsResponse Settings(IDbConnection connection) => Now(connection, actors.Current);

    [HttpPost]
    public NoticeSettingsResponse SaveSettings(IUnitOfWork uow, SaveNoticeSettingsRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        notices.Choose(uow, actor, request.Settings ?? new());
        return Now(uow.Connection, actor);
    }

    [HttpPost]
    public NoticeSettingsResponse SetEscalation(IUnitOfWork uow, EscalationRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        notices.SetEscalation(uow, actor, request.Days);
        return Now(uow.Connection, actor);
    }

    [HttpPost]
    public ServiceResponse Mute(IUnitOfWork uow, MuteRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        desk.Seen(uow.Connection, actor, request.TaskId, null);
        TaskNotices.Mute(uow.Connection, actor.UserId, request.TaskId, request.Mute);
        return new();
    }

    private static NoticeSettingsResponse Now(IDbConnection connection, TaskActor actor) => new()
    {
        Settings = TaskNotices.SettingsOf(connection, actor.UserId), EscalateAfter = TaskNotices.EscalatesAfter(connection, actor.CompanyId), MaySetCompany = actor.Has(TaskPermissions.Settings),
    };
}
