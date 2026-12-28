using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>The page of settings of the tasks.</summary>
public sealed class TaskSettingPageModel
{
    public required TaskPageModel Page { get; init; }
    public required TaskSettingWords Words { get; init; }
}

/// <summary>Names of fixed values. The type "SettingWords" in settings.ts is the same.</summary>
public sealed class TaskSettingWords
{
    public required IReadOnlyDictionary<string, string> States { get; init; }
    public required IReadOnlyDictionary<string, string> Reopening { get; init; }
    public required IReadOnlyDictionary<string, string> FieldKinds { get; init; }
}

[PageAuthorize(TaskPermissions.Settings)]
public sealed class TaskSettingPages(TaskActors actors, ITextLocalizer texts, ISqlConnections connections) : Controller
{
    public const string Address = "~/tasks/settings";

    [HttpGet(Address)]
    public IActionResult All()
    {
        using var connection = connections.NewFor<TaskWorkflowRow>();
        return View("~/Modules/Tasks/Settings/SettingsPage.cshtml", new TaskSettingPageModel
        {
            Page = TaskPages.ModelFor(connection, actors.Current, texts),
            Words = new()
            {
                States = EnumNames.Of(typeof(TaskState), texts),
                Reopening = EnumNames.Of(typeof(TaskReopening), texts),
                FieldKinds = EnumNames.Of(typeof(TaskFieldKind), texts),
            },
        });
    }
}
