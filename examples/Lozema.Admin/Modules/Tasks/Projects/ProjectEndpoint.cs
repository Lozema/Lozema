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
    /// <summary>A member may read what was changed in the project.</summary>
    public required bool MayReadChanges { get; init; }
    /// <summary>The linked records that the reader may see.</summary>
    public required IReadOnlyList<TaskRecord> Records { get; init; }
}

public sealed class ProjectCopyRequest : ServiceRequest
{
    /// <summary>The same for every try to make this one copy.</summary>
    public Guid? RequestId { get; set; }
    public int ProjectId { get; set; }
    /// <summary>
    /// What is different in the new project. It needs a Code and a Name. With a StartDate every day of the project moves by the same distance;
    /// without one the days stay as they are.
    /// </summary>
    public ProjectRow? Entity { get; set; }
    public bool WithTasks { get; set; }
    /// <summary>Manager, members, teams, and who the tasks are assigned to.</summary>
    public bool WithPeople { get; set; }
}

public sealed class ProjectCopyResponse : ServiceResponse
{
    public required int ProjectId { get; init; }
    /// <summary>People who cannot open the tasks any more, or whom this person may not assign. Zero when the request arrives again.</summary>
    public required int PeopleLeftOut { get; init; }
}

public sealed class ProjectRecordRequest : ServiceRequest
{
    public int ProjectId { get; set; }
    public string? RecordType { get; set; }
    public string? RecordId { get; set; }
}

public sealed class ProjectActivityRequest : ServiceRequest
{
    public int ProjectId { get; set; }
    /// <summary>The oldest entry or event that the page has.</summary>
    public long? Before { get; set; }
}

public sealed class ProjectChangesResponse : ServiceResponse
{
    public required IReadOnlyList<ProjectChange> Changes { get; init; }
}

public sealed class ProjectTaskEventsResponse : ServiceResponse
{
    public required IReadOnlyList<ProjectTaskEvent> Events { get; init; }
    public required IReadOnlyDictionary<string, string> People { get; init; }
}

[Route("Services/Tasks/Project/[action]")]
[ConnectionKey(typeof(ProjectRow)), ServiceAuthorize(TaskPermissions.View)]
public sealed class ProjectEndpoint(TaskActors actors, ProjectDesk desk, ProjectRecords records, ITextLocalizer texts) : ServiceEndpoint
{
    [HttpPost]
    public Task<ListResponse<ProjectRow>> List(IDbConnection connection, ProjectListRequest request, [FromServices] IProjectListHandler handler, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handler);
        (handler.Archived, handler.Filter) = (request.Archived, request.Filter ?? new());
        return handler.ListAsync(connection, request, cancellationToken);
    }

    [HttpPost]
    public ProjectResponse Retrieve(IDbConnection connection, ProjectIdRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        var project = Seen(connection, actor, request.ProjectId);
        var level = TaskAccess.LevelOf(connection, actor, request.ProjectId);
        var isOpen = project.ArchivedDate is null;
        return new()
        {
            Entity = project,
            MayManage = level >= ProjectLevel.Manager && (actor.HasAll || actor.Has(project.Visibility == ProjectVisibility.Personal ? TaskPermissions.Create : TaskPermissions.Projects)),
            MayAddTasks = isOpen && level >= ProjectLevel.Member && actor.Has(TaskPermissions.Create),
            MayReadChanges = level >= ProjectLevel.Viewer,
            Records = records.OfProject(connection, actor, request.ProjectId),
        };
    }

    private ProjectRow Seen(IDbConnection connection, TaskActor actor, int projectId) =>
        ProjectDesk.Seen(connection, actor, projectId) ?? throw new ValidationError("EntityNotFound", null, TaskRuleTexts.NoSuchProject.ToString(texts));

    /// <summary>A new project of this person from one that they see.</summary>
    [HttpPost]
    public ProjectCopyResponse Copy(IUnitOfWork uow, ProjectCopyRequest request, [FromServices] HandledRequests handled, [FromServices] TaskPlans plans)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handled);
        ArgumentNullException.ThrowIfNull(plans);
        if (!handled.IsNew(uow.Connection, request.RequestId, "Project.Copy", request))
            return new() { ProjectId = HandledRequests.RecordOf(uow.Connection, request.RequestId!.Value), PeopleLeftOut = 0 };
        var (actor, wish) = (actors.Current, request.Entity ?? new());
        var (plan, begins) = plans.OfProject(uow.Connection, actor, Seen(uow.Connection, actor, request.ProjectId), request.WithTasks, request.WithPeople);
        var made = plans.MakeProject(uow, actor, plan, wish, wish.StartDate ?? begins);
        HandledRequests.Remember(uow.Connection, request.RequestId!.Value, made.Id);
        return new() { ProjectId = made.Id, PeopleLeftOut = made.PeopleLeftOut };
    }

    [HttpPost]
    public ServiceResponse Link(IUnitOfWork uow, ProjectRecordRequest request) => Change(uow, request, isLinking: true);

    [HttpPost]
    public ServiceResponse Unlink(IUnitOfWork uow, ProjectRecordRequest request) => Change(uow, request, isLinking: false);

    private ServiceResponse Change(IUnitOfWork uow, ProjectRecordRequest request, bool isLinking)
    {
        ArgumentNullException.ThrowIfNull(request);
        records.Change(uow, actors.Current, request.ProjectId, request.RecordType, request.RecordId, isLinking);
        return new();
    }

    /// <summary>What was changed in the project itself, for its members.</summary>
    [HttpPost]
    public ProjectChangesResponse Changes(IDbConnection connection, ProjectActivityRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var level = TaskAccess.LevelOf(connection, actors.Current, request.ProjectId) ?? throw new ValidationError("EntityNotFound", null, TaskRuleTexts.NoSuchProject.ToString(texts));
        return level < ProjectLevel.Viewer ? throw new ValidationError("AccessDenied", null, TaskRuleTexts.NoRight.ToString(texts)) : new() { Changes = ProjectActivity.Changes(connection, request.ProjectId, request.Before) };
    }

    /// <summary>What happened to the tasks of the project that this person sees.</summary>
    [HttpPost]
    public ProjectTaskEventsResponse TaskEvents(IDbConnection connection, ProjectActivityRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var actor = actors.Current;
        Seen(connection, actor, request.ProjectId);
        var events = ProjectActivity.Tasks(connection, actor, request.ProjectId, request.Before);
        return new() { Events = events, People = TaskDesk.NamesOf(connection, events.SelectMany(one => PeopleIn(one.Event))) };

        static IEnumerable<int> PeopleIn(TaskEvent one) => new[] { one.UserId }.OfType<int>().Concat(one.Data.Added ?? []).Concat(one.Data.Removed ?? [])
            .Concat(one.Kind != TaskEventKinds.Assigned ? [] : new[] { one.Data.From, one.Data.To }.Where(id => id is not null).Select(id => int.Parse(id!, CultureInfo.InvariantCulture)));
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
    public WorkflowsResponse List(IDbConnection connection, ServiceRequest request)
    {
        var company = new { actors.Current.CompanyId };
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
        return new() { Workflows = workflows };
    }
}
