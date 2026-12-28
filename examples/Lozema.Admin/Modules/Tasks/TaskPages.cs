using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>What every page of the tasks knows from the server, in the language of the reader. The type "TaskPage" in client.ts is the same.</summary>
public sealed class TaskPageModel
{
    /// <summary>Only for the page of one task.</summary>
    public int? TaskId { get; init; }
    public string? Title { get; init; }
    /// <summary>The signed-in person.</summary>
    public required int Me { get; init; }
    public required IReadOnlyDictionary<string, string> Priorities { get; init; }
    public required IReadOnlyDictionary<string, string> Kinds { get; init; }
    public required IReadOnlyDictionary<string, string> Visibilities { get; init; }
    public required IReadOnlyList<Workflow> Workflows { get; init; }
    /// <summary>The day on which the week of the company begins. Sunday is 0.</summary>
    public required int FirstDay { get; init; }
    /// <summary>The names of the rights the person has, such as "Create" and "TaskTimeReview". The page hides what is missing, and the service refuses it in any case.</summary>
    public required IReadOnlyList<string> Rights { get; init; }
    /// <summary>Only for the list, the board and the archive.</summary>
    public TaskViewModel? View { get; set; }
}

[PageAuthorize(TaskPermissions.View)]
public sealed class TaskPages(TaskActors actors, TaskDesk desk, ITextLocalizer texts, ISqlConnections connections, TaskPages.Data data) : Controller
{
    public const string Overview = "~/tasks", Mine = "~/tasks/mine", Time = "~/tasks/time", Workload = "~/tasks/workload";

    private static readonly string[] Known =
    [
        TaskPermissions.Create, TaskPermissions.EditOwn, TaskPermissions.EditTeam, TaskPermissions.EditProject, TaskPermissions.Assign, TaskPermissions.Archive, TaskPermissions.Restore, TaskPermissions.Delete,
        TaskPermissions.Export, TaskPermissions.Projects, TaskPermissions.Teams, TaskPermissions.Settings, TaskPermissions.All, TimePermissions.Review, TimePermissions.Correct, TimePermissions.Workload,
    ];

    [HttpGet(Overview)]
    public IActionResult First() => View("~/Modules/Tasks/Overview/OverviewPage.cshtml", data.Model());

    [HttpGet(Mine)]
    public IActionResult MyTasks() => View("~/Modules/Tasks/Mine/MyTasksPage.cshtml", data.Model());

    [HttpGet(Time)]
    public IActionResult Hours() => View("~/Modules/Tasks/Time/TimePage.cshtml", data.Model());

    [HttpGet(Workload), PageAuthorize(TimePermissions.Workload)]
    public IActionResult Planned() => View("~/Modules/Tasks/Workload/WorkloadPage.cshtml", data.Model());

    /// <summary>The same answer for a task that does not exist and one that the person may not see.</summary>
    [HttpGet("~/tasks/{id:int}")]
    public IActionResult One(int id)
    {
        using var connection = connections.NewFor<TaskRow>();
        var actor = actors.Current;
        try
        {
            return View("~/Modules/Tasks/Page/TaskPage.cshtml", ModelFor(connection, actor, texts, desk.Seen(connection, actor, id, null)));
        }
        catch (ValidationError)
        {
            return NotFound();
        }
    }

    /// <summary>For the pages of the other parts of the module.</summary>
    public static TaskPageModel ModelFor(System.Data.IDbConnection connection, TaskActor actor, ITextLocalizer texts, TaskRow? task = null)
    {
        ArgumentNullException.ThrowIfNull(actor);
        return new()
        {
            TaskId = task?.TaskId,
            Title = task?.Title,
            Me = actor.UserId,
            Priorities = EnumNames.Of(typeof(TaskPriority), texts),
            Kinds = EnumNames.Of(typeof(TaskKind), texts),
            Visibilities = EnumNames.Of(typeof(TaskVisibility), texts),
            FirstDay = (int)WorkDayStore.Read(connection, actor.CompanyId).FirstDay,
            Rights = [.. Known.Where(actor.Has).Select(right => right.Replace("Tasks:", "", StringComparison.Ordinal).Replace(":", "", StringComparison.Ordinal))],
            Workflows = WorkflowDesk.Read(connection, actor, null),
        };
    }

    /// <summary>The same data for a page that lists tasks, also when the page belongs to another module.</summary>
    public sealed class Data(TaskActors actors, ITextLocalizer texts, ISqlConnections connections)
    {
        public TaskPageModel Model()
        {
            using var connection = connections.NewFor<TaskRow>();
            return ModelFor(connection, actors.Current, texts);
        }
    }
}
