using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

[PageAuthorize(TaskReportPermissions.View)]
public sealed class ReportPages(TaskActors actors, ITextLocalizer texts, ISqlConnections connections) : Controller
{
    public const string Address = "~/tasks/reports";

    [HttpGet(Address)]
    public IActionResult All()
    {
        using var connection = connections.NewFor<TaskRow>();
        return View("~/Modules/Tasks/Reports/ReportsPage.cshtml", TaskPages.ModelFor(connection, actors.Current, texts));
    }
}
