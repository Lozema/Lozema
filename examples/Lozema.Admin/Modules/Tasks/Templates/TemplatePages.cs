using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

[PageAuthorize(TaskPermissions.View)]
public sealed class TemplatePages(TaskActors actors, ITextLocalizer texts, ISqlConnections connections) : Controller
{
    public const string Address = "~/tasks/templates";

    [HttpGet(Address)]
    public IActionResult All()
    {
        using var connection = connections.NewFor<TaskTemplateRow>();
        return View("~/Modules/Tasks/Templates/TemplatesPage.cshtml", TaskPages.ModelFor(connection, actors.Current, texts));
    }
}
