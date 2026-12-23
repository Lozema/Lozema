using Lozema.Admin.Host.Identity;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Administration;

/// <summary>What people do for the safety of their own account: see where they are signed in, sign out there, change the password.</summary>
[Route("account"), Authorize]
public sealed class AccountSecurityController(IAccountSessionManager sessions, PasswordChange passwords) : Controller
{
    private const string Folder = "~/Modules/Administration/Account/";

    private string UserId => User.GetIdentifier()!;

    [HttpGet("sessions")]
    public IActionResult Sessions() => View(Folder + "Sessions.cshtml", new SessionsModel(sessions.ListActive(UserId), User.GetSessionId()));

    /// <summary>Only a session of the same person can be ended. Any other id gets the answer of one that does not exist.</summary>
    [HttpPost("sessions/end"), ValidateAntiForgeryToken]
    public IActionResult End([FromForm] string? sessionId) =>
        !string.IsNullOrEmpty(sessionId) && sessions.End(UserId, sessionId, AccountSessionEndReason.RevokedByUser)
            ? LocalRedirect("~/account/sessions")
            : NotFound();

    [HttpPost("sessions/end-others"), ValidateAntiForgeryToken]
    public IActionResult EndOthers()
    {
        sessions.EndAll(UserId, AccountSessionEndReason.RevokedByUser, User.GetSessionId());
        return LocalRedirect("~/account/sessions");
    }

    [HttpPost("sessions/end-all"), ValidateAntiForgeryToken]
    public async Task<IActionResult> EndAll()
    {
        sessions.EndAll(UserId, AccountSessionEndReason.RevokedByUser);
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return LocalRedirect("~/account/sign-in");
    }

    [HttpGet("password")]
    public IActionResult Password() => View(Folder + "Password.cshtml", new PasswordModel(null, false));

    [HttpPost("password"), ValidateAntiForgeryToken]
    public IActionResult Password([FromForm] string? current, [FromForm] string? wanted, [FromForm] string? repeated)
    {
        var problem = passwords.Change(User, current, wanted, repeated, HttpContext.Connection.RemoteIpAddress);
        if (problem is not null)
            Response.StatusCode = StatusCodes.Status400BadRequest;
        return View(Folder + "Password.cshtml", new PasswordModel(problem, problem is null));
    }
}

public sealed record SessionsModel(IReadOnlyList<AccountSession> Sessions, string? Current);

public sealed record PasswordModel(string? Problem, bool Changed);
