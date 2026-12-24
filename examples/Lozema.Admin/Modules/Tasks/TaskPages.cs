using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>What every page of the tasks knows from the server, in the language of the reader. The type "TaskPage" in client.ts is the same.</summary>
public sealed class TaskPageModel
{
    /// <summary>The signed-in person.</summary>
    public required int Me { get; init; }
    public required IReadOnlyDictionary<string, string> Priorities { get; init; }
    public required IReadOnlyDictionary<string, string> Kinds { get; init; }
    public required IReadOnlyDictionary<string, string> Visibilities { get; init; }
    public required IReadOnlyList<Workflow> Workflows { get; init; }
    /// <summary>The names of the rights the person has, such as "Create". The page hides what is missing, and the service refuses it in any case.</summary>
    public required IReadOnlyList<string> Rights { get; init; }
}

[PageAuthorize(TaskPermissions.View)]
public sealed class TaskPages(TaskActors actors, ITextLocalizer texts, ISqlConnections connections) : Controller
{
    public const string Mine = "~/tasks/mine";

    private static readonly string[] Known =
    [
        TaskPermissions.Create, TaskPermissions.EditOwn, TaskPermissions.EditTeam, TaskPermissions.EditProject, TaskPermissions.Assign, TaskPermissions.Archive, TaskPermissions.Restore, TaskPermissions.Delete,
        TaskPermissions.Export, TaskPermissions.Projects, TaskPermissions.Teams, TaskPermissions.Settings, TaskPermissions.All,
    ];

    [HttpGet(Mine)]
    public IActionResult MyTasks() => View("~/Modules/Tasks/Mine/MyTasksPage.cshtml", Model());

    private TaskPageModel Model()
    {
        using var connection = connections.NewFor<TaskRow>();
        return ModelFor(connection, actors.Current, texts);
    }

    /// <summary>For the pages of the other parts of the module.</summary>
    public static TaskPageModel ModelFor(System.Data.IDbConnection connection, TaskActor actor, ITextLocalizer texts)
    {
        ArgumentNullException.ThrowIfNull(actor);
        return new()
        {
            Me = actor.UserId,
            Priorities = EnumNames.Of(typeof(TaskPriority), texts),
            Kinds = EnumNames.Of(typeof(TaskKind), texts),
            Visibilities = EnumNames.Of(typeof(TaskVisibility), texts),
            Workflows = WorkflowEndpoint.Read(connection, actor),
            Rights = [.. Known.Where(actor.Has).Select(right => right["Tasks:".Length..])],
        };
    }
}
