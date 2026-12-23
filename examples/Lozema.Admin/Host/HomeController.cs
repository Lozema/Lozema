using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Host;

/// <summary>Shows who is signed in. The dashboard of task AD-04.1 replaces it.</summary>
[Authorize]
public sealed class HomeController : Controller
{
    [HttpGet("~/")]
    public IActionResult Index() => View("~/Host/Views/Home.cshtml");
}
