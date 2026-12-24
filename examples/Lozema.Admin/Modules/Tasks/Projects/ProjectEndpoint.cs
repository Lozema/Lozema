using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

public sealed class ProjectSaveRequest : ServiceRequest
{
    /// <summary>The same for every try to add this one project. Only for a new one.</summary>
    public Guid? RequestId { get; set; }
    public int? ProjectId { get; set; }
    public int? Version { get; set; }
    public ProjectRow? Entity { get; set; }
}

public sealed class ProjectSaveResponse : ServiceResponse
{
    public required int ProjectId { get; init; }
}

public sealed class ProjectIdRequest : ServiceRequest
{
    public int ProjectId { get; set; }
}

public sealed class ProjectResponse : ServiceResponse
{
    public required ProjectRow Entity { get; init; }
    /// <summary>May change the project itself.</summary>
    public required bool MayManage { get; init; }
    public required bool MayAddTasks { get; init; }
}

[Route("Services/Tasks/Project/[action]")]
[ConnectionKey(typeof(ProjectRow)), ServiceAuthorize(TaskPermissions.View)]
public sealed class ProjectEndpoint(TaskActors actors, ProjectDesk desk) : ServiceEndpoint
{
    [HttpPost]
    public Task<ListResponse<ProjectRow>> List(IDbConnection connection, ProjectListRequest request, [FromServices] IProjectListHandler handler, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handler);
        handler.Archived = request.Archived;
        return handler.ListAsync(connection, request, cancellationToken);
    }

    [HttpPost]
    public ProjectResponse Retrieve(IDbConnection connection, ProjectIdRequest request, [FromServices] ITextLocalizer texts)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        var project = ProjectDesk.Seen(connection, actor, request.ProjectId) ?? throw new ValidationError("EntityNotFound", null, TaskRuleTexts.NoSuchProject.ToString(texts));
        var level = TaskAccess.LevelOf(connection, actor, request.ProjectId);
        var isOpen = project.ArchivedDate is null;
        return new()
        {
            Entity = project,
            MayManage = level >= ProjectLevel.Manager && (actor.HasAll || actor.Has(project.Visibility == ProjectVisibility.Personal ? TaskPermissions.Create : TaskPermissions.Projects)),
            MayAddTasks = isOpen && level >= ProjectLevel.Member && actor.Has(TaskPermissions.Create),
        };
    }

    [HttpPost]
    public ProjectSaveResponse Create(IUnitOfWork uow, ProjectSaveRequest request, [FromServices] HandledRequests handled)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handled);
        if (!handled.IsNew(uow.Connection, request.RequestId, "Project.Create", request))
            return new() { ProjectId = HandledRequests.RecordOf(uow.Connection, request.RequestId!.Value) };
        var id = desk.Create(uow, actors.Current, request.Entity ?? new());
        HandledRequests.Remember(uow.Connection, request.RequestId!.Value, id);
        return new() { ProjectId = id };
    }

    [HttpPost]
    public ProjectSaveResponse Update(IUnitOfWork uow, ProjectSaveRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var id = request.ProjectId ?? 0;
        desk.Update(uow, actors.Current, id, request.Entity ?? new(), request.Version);
        return new() { ProjectId = id };
    }

    [HttpPost]
    public ProjectSaveResponse Archive(IUnitOfWork uow, ProjectIdRequest request) => SetArchived(uow, request, true);

    [HttpPost]
    public ProjectSaveResponse Restore(IUnitOfWork uow, ProjectIdRequest request) => SetArchived(uow, request, false);

    private ProjectSaveResponse SetArchived(IUnitOfWork uow, ProjectIdRequest request, bool isArchived)
    {
        ArgumentNullException.ThrowIfNull(request);
        desk.SetArchived(uow, actors.Current, request.ProjectId, isArchived);
        return new() { ProjectId = request.ProjectId };
    }
}

public sealed class WorkflowStatus
{
    public int StatusId { get; set; }
    public int WorkflowId { get; set; }
    public string ArabicName { get; set; } = "";
    public string? EnglishName { get; set; }
    /// <summary>One of <see cref="TaskState"/>.</summary>
    public string Category { get; set; } = "";
    /// <summary>A tone of the badge: neutral, info, success, warning or danger.</summary>
    public string Tone { get; set; } = "";
    public int Position { get; set; }
    public bool IsDefault { get; set; }
    public bool NeedsApproval { get; set; }
}

public sealed class WorkflowStep
{
    public int FromStatusId { get; set; }
    public int ToStatusId { get; set; }
    /// <summary>Fields of a task that have to be filled in first.</summary>
    public string[] Needs { get; set; } = [];
}

public sealed class Workflow
{
    public int WorkflowId { get; set; }
    public string ArabicName { get; set; } = "";
    public string? EnglishName { get; set; }
    public bool IsDefault { get; set; }
    /// <summary>Only the steps in <see cref="Steps"/> are allowed.</summary>
    public bool OnlyListed { get; set; }
    public IReadOnlyList<WorkflowStatus> Statuses { get; set; } = [];
    public IReadOnlyList<WorkflowStep> Steps { get; set; } = [];
}

public sealed class WorkflowsResponse : ServiceResponse
{
    public required IReadOnlyList<Workflow> Workflows { get; init; }
}

[Route("Services/Tasks/Workflow/[action]")]
[ConnectionKey("Default"), ServiceAuthorize(TaskPermissions.View)]
public sealed class WorkflowEndpoint(TaskActors actors) : ServiceEndpoint
{
    [HttpPost]
    public WorkflowsResponse List(IDbConnection connection, ServiceRequest request) => new() { Workflows = Read(connection, actors.Current) };

    internal static IReadOnlyList<Workflow> Read(IDbConnection connection, TaskActor actor)
    {
        var company = new { actor.CompanyId };
        var statuses = connection.Query<WorkflowStatus>("""
            SELECT s."StatusId", s."WorkflowId", s."ArabicName", s."EnglishName", s."Category", s."Tone", s."Position", s."IsDefault", s."NeedsApproval"
            FROM "TaskStatuses" s JOIN "TaskWorkflows" w USING ("WorkflowId") WHERE w."CompanyId" = @CompanyId ORDER BY s."Position", s."StatusId"
            """, company).ToLookup(one => one.WorkflowId);
        var steps = connection.Query<WorkflowStep>("""
            SELECT t."FromStatusId", t."ToStatusId", t."Needs"::text[] AS "Needs" FROM "TaskTransitions" t JOIN "TaskWorkflows" w USING ("WorkflowId") WHERE w."CompanyId" = @CompanyId ORDER BY 1, 2
            """, company).ToList();
        var workflows = connection.Query<Workflow>("""SELECT "WorkflowId", "ArabicName", "EnglishName", "IsDefault", "OnlyListed" FROM "TaskWorkflows" WHERE "CompanyId" = @CompanyId ORDER BY "IsDefault" DESC, "ArabicName" """, company).ToList();
        foreach (var workflow in workflows)
        {
            workflow.Statuses = [.. statuses[workflow.WorkflowId]];
            var own = workflow.Statuses.Select(one => one.StatusId).ToHashSet();
            workflow.Steps = [.. steps.Where(step => own.Contains(step.FromStatusId))];
        }
        return workflows;
    }
}
