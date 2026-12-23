using Lozema.Admin.Host.Identity;
using Lozema.AspNetCore.Culture;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Administration;

/// <summary>
/// Signs people in and out. The page is plain on purpose: its final design, sessions and account page are task AD-02.1.
/// </summary>
[Route("account")]
public sealed class AccountController(PasswordSignIn passwords, IUserClaimCreator claims, SavedLanguage languages) : Controller
{
    private const string Page = "~/Modules/Administration/Account/SignIn.cshtml";

    [HttpGet("sign-in"), AllowAnonymous]
    public IActionResult SignIn(string? returnUrl) => View(Page, new SignInModel(null, SafeReturn(returnUrl), false));

    [HttpPost("sign-in"), AllowAnonymous, ValidateAntiForgeryToken]
    public async Task<IActionResult> SignIn([FromForm] string? username, [FromForm] string? password, [FromForm] string? returnUrl)
    {
        if (passwords.Check(username, password, HttpContext.Connection.RemoteIpAddress) is not string known)
        {
            Response.StatusCode = StatusCodes.Status401Unauthorized;
            return View(Page, new SignInModel(username, SafeReturn(returnUrl), true));
        }

        await HttpContext.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, claims.CreatePrincipal(known, "Password"));
        return LocalRedirect(SafeReturn(returnUrl));
    }

    [HttpPost("sign-out"), Authorize, ValidateAntiForgeryToken]
    public async Task<IActionResult> SignOutNow()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return LocalRedirect("~/account/sign-in");
    }

    /// <summary>Changes the language and returns to the same address, with its filters.</summary>
    [HttpPost("language"), AllowAnonymous, ValidateAntiForgeryToken]
    public IActionResult Language([FromForm] string? language, [FromForm] string? returnUrl)
    {
        if (LozemaCultures.Known(language) is not string known)
            return BadRequest();
        languages.Save(User, known);
        Response.RememberLanguage(known);
        return LocalRedirect(SafeReturn(returnUrl));
    }

    /// <summary>An address of another site is never followed.</summary>
    private string SafeReturn(string? url) => Url.IsLocalUrl(url) ? url! : "~/";
}

public sealed record SignInModel(string? Username, string ReturnUrl, bool Failed);
