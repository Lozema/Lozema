using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Approvals;

/// <summary>What waits for the decision of the reader, and who stands in for them.</summary>
[PageAuthorize]
public sealed class ApprovalPage(IEnumerable<IApprovalSubject> subjects, IPermissionService permissions) : Controller
{
    public const string Address = "/approvals";

    [HttpGet("~" + Address)]
    public IActionResult Index() => subjects.Any(one => permissions.HasPermission(one.ViewRight)) ? View("~/Modules/Approvals/ApprovalsPage.cshtml", new ApprovalPageModel(subjects.Any(one => permissions.HasPermission(one.Right)))) : Forbid();
}

/// <param name="MayDecide">Whether the person can be asked to approve something. Without that nobody stands in for them.</param>
public sealed record ApprovalPageModel(bool MayDecide);

[NestedLocalTexts(Prefix = "Site.Approvals.")]
public static class ApprovalPageTexts
{
    public static readonly LocalText Title = "الموافقات";
    public static readonly LocalText Waiting = "بانتظار موافقتي";
    public static readonly LocalText NoneWaiting = "لا شيء ينتظر موافقتك";
    public static readonly LocalText NoneWaitingText = "يظهر هنا كل ما يُطلب منك قراره، لك أو لمن تنوب عنه.";
    public static readonly LocalText AskedBy = "بطلب من {0}";
    public static readonly LocalText ForSomebody = "نيابة عن {0}";
    public static readonly LocalText NotLoaded = "لم تُحمّل الموافقات";
    public static readonly LocalText Again = "إعادة المحاولة";
    public static readonly LocalText Decide = "اتخاذ القرار";
    public static readonly LocalText DecideOn = "القرار في: {0}";
    public static readonly LocalText Decision = "القرار";
    public static readonly LocalText DecisionNeeded = "اختر القرار.";
    public static readonly LocalText Approve = "موافقة";
    public static readonly LocalText Changes = "طلب تعديل";
    public static readonly LocalText ChangesHint = "ينتهي هذا الطلب، ويُطلب من جديد بعد التعديل.";
    public static readonly LocalText Reject = "رفض";
    public static readonly LocalText Comment = "ملاحظة";
    public static readonly LocalText Reason = "السبب";
    public static readonly LocalText ReasonNeeded = "اكتب السبب.";
    public static readonly LocalText Save = "حفظ القرار";
    public static readonly LocalText Decided = "حُفظ القرار";
    public static readonly LocalText Ask = "طلب موافقة";
    public static readonly LocalText AskWhom = "من يوافق";
    public static readonly LocalText PeopleNeeded = "اختر شخصًا واحدًا على الأقل.";
    public static readonly LocalText InOrder = "واحدًا بعد الآخر، بترتيب اختيارهم";
    public static readonly LocalText Note = "ما المطلوب الموافقة عليه";
    public static readonly LocalText SendAsk = "إرسال الطلب";
    public static readonly LocalText WasAsked = "أُرسل طلب الموافقة";
    public static readonly LocalText WasApproved = "تمت الموافقة";
    public static readonly LocalText WasRejected = "رُفضت الموافقة";
    public static readonly LocalText WasChanges = "طُلب تعديل قبل الموافقة";
    public static readonly LocalText None = "لا توجد طلبات موافقة";
    public static readonly LocalText NoneText = "اطلب موافقة شخص أو أكثر قبل إكمال العمل.";
    public static readonly LocalText AskedOn = "طلبها {0}";
    public static readonly LocalText OneByOne = "بالترتيب";
    public static readonly LocalText UsedUp = "استُخدمت";
    public static readonly LocalText Pass = "تحويل القرار";
    public static readonly LocalText PassTo = "إلى";
    public static readonly LocalText PassHelp = "يصبح القرار لهذا الشخص وحده، ولا يمكنك استرداده.";
    public static readonly LocalText Passed = "حُوّل القرار";
    public static readonly LocalText PassedBy = "حوّله {0}";
    public static readonly LocalText DecidedFor = "قرره {0} نيابة عنه";
    public static readonly LocalText Withdraw = "سحب الطلب";
    public static readonly LocalText WithdrawAsk = "سحب طلب الموافقة؟";
    public static readonly LocalText WithdrawMeaning = "لن يُطلب من أحد قرار بعد الآن. يبقى الطلب في السجل.";
    public static readonly LocalText WasWithdrawn = "سُحب الطلب";
    public static readonly LocalText StandIns = "من ينوب عني";
    public static readonly LocalText StandInsText = "يستطيع من تختاره أن يقرر بدلًا منك في هذه الأيام، ويُكتب اسمه مع القرار. لا يحصل على أي صلاحية أخرى.";
    public static readonly LocalText StandInOne = "{0} ينوب عنك";
    public static readonly LocalText StandInFor = "تنوب عن {0}";
    public static readonly LocalText NoStandIns = "لا ينوب عنك أحد.";
    public static readonly LocalText AddStandIn = "إضافة نائب";
    public static readonly LocalText Person = "الشخص";
    public static readonly LocalText Days = "الأيام";
    public static readonly LocalText DaysNeeded = "اختر أول يوم وآخر يوم.";
    public static readonly LocalText PersonNeeded = "اختر شخصًا.";
    public static readonly LocalText IsNow = "الآن";
    public static readonly LocalText End = "إنهاء نيابة {0}";
    public static readonly LocalText EndShort = "إنهاء";
    public static readonly LocalText StandInSaved = "حُفظت النيابة";
    public static readonly LocalText StandInEnded = "انتهت النيابة";
}
