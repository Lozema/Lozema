using System.Data;
using Lozema.Admin.Administration;
using Lozema.Admin.Host.Identity;
using Lozema.Admin.Settings;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Notices;

/// <summary>All notices of the signed-in person, and which ones to get. Everybody has them, so they need no right.</summary>
[Route("account/notices"), PageAuthorize]
public sealed class NoticePages(NoticeStore notices, MailSettings mail, IUserRetrieveService users, ITextLocalizer texts) : Controller
{
    public const string Address = "/account/notices";
    private const string Folder = "~/Modules/Notices/";
    private const int OnPage = 30;

    [HttpGet, ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public IActionResult Index(long? before)
    {
        var found = notices.Read(User, OnPage + 1, before);
        return View(Folder + "Notices.cshtml", new NoticesModel([.. found.Take(OnPage)], found.Count > OnPage));
    }

    [HttpPost("read"), ValidateAntiForgeryToken]
    public IActionResult ReadAll()
    {
        notices.MarkRead(User, null);
        return LocalRedirect("~" + Address);
    }

    [HttpGet("choices")]
    public IActionResult Choices() => Show(null);

    [HttpPost("choices"), ValidateAntiForgeryToken]
    public IActionResult Choices([FromForm] string[]? inApp, [FromForm] string[]? byEmail)
    {
        notices.Choose(User, inApp ?? [], byEmail ?? []);
        return Show(new("success", NoticeTexts.Saved.ToString(texts)));
    }

    private ViewResult Show(AccountMessage? message) => View(Folder + "Choices.cshtml", new NoticeChoicesModel(notices.Choices(User), message,
        !mail.IsOn ? NoticeTexts.MailIsOff.ToString(texts) : string.IsNullOrEmpty(((UserDefinition)users.ById(User.GetIdentifier()!)!).Email) ? NoticeTexts.NoAddress.ToString(texts) : null));
}

public sealed record NoticesModel(IReadOnlyList<Notice> Notices, bool HasOlder);

/// <param name="WhyNoEmail">Why no letter arrives now, whatever is chosen.</param>
public sealed record NoticeChoicesModel(IReadOnlyList<NoticeChoice> Choices, AccountMessage? Message, string? WhyNoEmail);

public sealed class ReadNoticeRequest : ServiceRequest
{
    /// <summary>Without it all notices are marked as read.</summary>
    public long? NoticeId { get; set; }
}

[Route("Services/Notices/Notice/[action]")]
[ConnectionKey("Default"), ServiceAuthorize]
public sealed class NoticeEndpoint(NoticeStore notices, NoticeBell bell) : ServiceEndpoint
{
    /// <summary>For the list of the bell, when it opens.</summary>
    [HttpPost]
    public BellResponse Latest(IDbConnection connection) => bell.Latest(connection, User);

    /// <summary>A button of a notice. It names a command, and the one who offers it asks for right and state again.</summary>
    [HttpPost]
    public NoticeActResponse Act(IUnitOfWork uow, NoticeActRequest request) => new() { Text = bell.Act(uow, User, request) };

    [HttpPost]
    public ServiceResponse Read(ReadNoticeRequest request)
    {
        notices.MarkRead(User, request?.NoticeId);
        return new();
    }
}
