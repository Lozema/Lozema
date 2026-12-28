using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public sealed class ChecklistRequest : ServiceRequest
{
    /// <summary>For a new list.</summary>
    public int TaskId { get; set; }
    public int ChecklistId { get; set; }
    public string? Name { get; set; }
    public int? Version { get; set; }
    /// <summary>For something new: the same for every try, see <see cref="HandledRequests"/>.</summary>
    public Guid? RequestId { get; set; }
}

public sealed class CheckItemRequest : ServiceRequest
{
    /// <summary>For a new item, and for a new place.</summary>
    public int ChecklistId { get; set; }
    public int ItemId { get; set; }
    public CheckItemWish? Item { get; set; }
    public int? Version { get; set; }
    public bool IsDone { get; set; }
    public int? AfterId { get; set; }
    public Guid? RequestId { get; set; }
}

public sealed class ChecklistTemplateRequest : ServiceRequest
{
    public int? TemplateId { get; set; }
    /// <summary>For the task that gets the list.</summary>
    public int TaskId { get; set; }
    public ChecklistTemplate? Entity { get; set; }
    public int? Version { get; set; }
    public Guid? RequestId { get; set; }
}

public sealed class ChecklistsResponse : ServiceResponse
{
    public required IReadOnlyList<Checklist> Checklists { get; init; }
    public required bool MayEdit { get; init; }
}

public sealed class ChecklistTemplatesResponse : ServiceResponse
{
    public required IReadOnlyList<ChecklistTemplate> Templates { get; init; }
    public required bool MayShare { get; init; }
}

public sealed class NewIdResponse : ServiceResponse
{
    public required int Id { get; init; }
}

[Route("Services/Tasks/Checklist/[action]")]
[ConnectionKey("Default"), ServiceAuthorize(TaskPermissions.View)]
public sealed class ChecklistEndpoint(TaskActors actors, TaskDesk desk, ChecklistDesk lists, ChecklistTemplates templates, HandledRequests handled) : ServiceEndpoint
{
    [HttpPost]
    public ChecklistsResponse Of(IDbConnection connection, TaskIdRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        desk.Seen(connection, actor, request.TaskId, null);
        return new() { Checklists = ChecklistDesk.Read(connection, request.TaskId), MayEdit = TaskAccess.RightsTo(connection, actor, [request.TaskId])[request.TaskId].MayEdit };
    }

    [HttpPost]
    public NewIdResponse Add(IUnitOfWork uow, ChecklistRequest request) => Once(uow, request?.RequestId, "Checklist.Add", request!, () => lists.AddList(uow, actors.Current, request!.TaskId, request.Name));

    [HttpPost]
    public ServiceResponse Rename(IUnitOfWork uow, ChecklistRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        lists.RenameList(uow, actors.Current, request.ChecklistId, request.Name, request.Version);
        return new();
    }

    [HttpPost]
    public ServiceResponse Remove(IUnitOfWork uow, ChecklistRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        lists.RemoveList(uow, actors.Current, request.ChecklistId);
        return new();
    }

    [HttpPost]
    public NewIdResponse AddItem(IUnitOfWork uow, CheckItemRequest request) => Once(uow, request?.RequestId, "Checklist.AddItem", request!, () => lists.AddItem(uow, actors.Current, request!.ChecklistId, request.Item ?? new()));

    [HttpPost]
    public ServiceResponse ChangeItem(IUnitOfWork uow, CheckItemRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        lists.ChangeItem(uow, actors.Current, request.ItemId, request.Item ?? new(), request.Version);
        return new();
    }

    [HttpPost]
    public ServiceResponse RemoveItem(IUnitOfWork uow, CheckItemRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        lists.RemoveItem(uow, actors.Current, request.ItemId);
        return new();
    }

    [HttpPost]
    public ServiceResponse Tick(IUnitOfWork uow, CheckItemRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        lists.Tick(uow, actors.Current, request.ItemId, request.IsDone);
        return new();
    }

    [HttpPost]
    public ServiceResponse MoveItem(IUnitOfWork uow, CheckItemRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        lists.MoveItem(uow, actors.Current, request.ItemId, request.ChecklistId, request.AfterId);
        return new();
    }

    [HttpPost]
    public ChecklistTemplatesResponse Templates(IDbConnection connection, ServiceRequest request)
    {
        var actor = actors.Current;
        return new() { Templates = ChecklistTemplates.Read(connection, actor), MayShare = actor.Has(ChecklistPermissions.Templates) };
    }

    [HttpPost]
    public NewIdResponse SaveTemplate(IUnitOfWork uow, ChecklistTemplateRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        int Save() => templates.Save(uow, actors.Current, request.TemplateId, request.Entity ?? new(), request.Version);
        return request.TemplateId is null ? Once(uow, request.RequestId, "Checklist.SaveTemplate", request, Save) : new() { Id = Save() };
    }

    [HttpPost]
    public ServiceResponse RemoveTemplate(IUnitOfWork uow, ChecklistTemplateRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        templates.Remove(uow, actors.Current, request.TemplateId ?? 0);
        return new();
    }

    /// <summary>A new list in a task with the items of a ready one.</summary>
    [HttpPost]
    public NewIdResponse UseTemplate(IUnitOfWork uow, ChecklistTemplateRequest request) => Once(uow, request?.RequestId, "Checklist.UseTemplate", request!, () =>
    {
        var actor = actors.Current;
        return lists.AddReady(uow, actor, request!.TaskId, templates.Seen(uow.Connection, actor, request.TemplateId ?? 0));
    });

    private NewIdResponse Once(IUnitOfWork uow, Guid? requestId, string action, object request, Func<int> make)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        if (!handled.IsNew(uow.Connection, requestId, action, request))
            return new() { Id = HandledRequests.RecordOf(uow.Connection, requestId!.Value) };
        var id = make();
        HandledRequests.Remember(uow.Connection, requestId!.Value, id);
        return new() { Id = id };
    }
}
