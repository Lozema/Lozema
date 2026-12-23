using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Audit;

[PageAuthorize(AuditPermissions.Read)]
public sealed class AuditPage(AuditNamesReader names) : Controller
{
    [HttpGet("~/audit")]
    public IActionResult Index() => View("~/Modules/Audit/AuditPage.cshtml", names.Read());
}
