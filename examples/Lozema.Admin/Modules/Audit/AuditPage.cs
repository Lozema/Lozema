using Lozema.Admin.Settings;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Audit;

public sealed record AuditPageModel(AuditNames Names, SavedViewsResponse Views);

[PageAuthorize(AuditPermissions.Read)]
public sealed class AuditPage(AuditNamesReader names, SavedViews views) : Controller
{
    [HttpGet("~/audit")]
    public IActionResult Index() =>
        View("~/Modules/Audit/AuditPage.cshtml", new AuditPageModel(names.Read(), views.Read(User, "audit")));
}
