using System.Text.Json;
using Lozema.AspNetCore.Metadata;
using Lozema.Admin.Administration;
using Lozema.Admin.Settings;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Audit;

/// <param name="List">The columns of the log, as the row defines them.</param>
/// <param name="MaySeePeople">Then the name of a person leads to that person.</param>
public sealed record AuditPageModel(JsonElement? List, AuditNames Names, SavedViewsResponse Views, bool MaySeePeople);

[PageAuthorize(AuditPermissions.Read)]
public sealed class AuditPage(MetadataEngine metadata, AuditNamesReader names, SavedViews views, IPermissionService permissions) : Controller
{
    [HttpGet("~/audit")]
    public IActionResult Index() =>
        View("~/Modules/Audit/AuditPage.cshtml", new AuditPageModel(metadata.List("Audit.AuditEntry").ForPage(), names.Read(), views.Read(User, "audit"), permissions.HasPermission(AdministrationPermissions.Security)));
}
