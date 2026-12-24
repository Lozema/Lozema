using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

[PageAuthorize(TaskPermissions.View)]
public sealed class TeamPages(TaskActors actors, ITextLocalizer texts, ISqlConnections connections) : Controller
{
    public const string Address = "~/tasks/teams";

    [HttpGet(Address)]
    public IActionResult All()
    {
        using var connection = connections.NewFor<TeamRow>();
        return View("~/Modules/Tasks/Teams/TeamsPage.cshtml", TaskPages.ModelFor(connection, actors.Current, texts));
    }
}
