using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Host;

/// <summary>Shows who is signed in and the state of every module. The page of the dashboard (AD-04.1) takes its place later.</summary>
[Authorize]
public sealed class HomeController : Controller
{
    [HttpGet("~/")]
    public IActionResult Index() => View("~/Host/Views/Home.cshtml");
}
