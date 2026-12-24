using Lozema.Admin.Notices;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>When a person hears about their tasks. Which kinds of notices stands beside it, on the page for all of them.</summary>
[PageAuthorize(TaskPermissions.View)]
public sealed class TaskNoticePage : Controller
{
    public const string Address = NoticePages.Address + "/tasks";

    [HttpGet("~" + Address)]
    public IActionResult Index() => View("~/Modules/Tasks/Notices/NoticeSettingsPage.cshtml");
}

[NestedLocalTexts(Prefix = "Site.TaskNotices.")]
public static class TaskNoticePageTexts
{
    public static readonly LocalText Title = "مواعيد إشعارات المهام";
    public static readonly LocalText Help = "تخصك وحدك.";
    public static readonly LocalText Kinds = "اختيار أنواع الإشعارات والبريد";
    public static readonly LocalText NotLoaded = "لم تُحمّل الإعدادات";
    public static readonly LocalText Again = "إعادة المحاولة";
    public static readonly LocalText Save = "حفظ";
    public static readonly LocalText Saved = "حُفظت الإعدادات";
    public static readonly LocalText Reminders = "التذكير بالمواعيد";
    public static readonly LocalText RemindBefore = "ذكّرني";
    public static readonly LocalText RemindHint = "حتى 5 مرات. المهمة التي لها يوم بلا ساعة يُذكّر بها في بداية اليوم.";
    public static readonly LocalText OverdueEvery = "كرّر التنبيه للمهمة المتأخرة كل (أيام)";
    public static readonly LocalText OverdueHint = "اتركه فارغًا لتنبيه واحد.";
    public static readonly LocalText DayTitle = "اليوم والمنطقة الزمنية";
    public static readonly LocalText TimeZone = "المنطقة الزمنية";
    public static readonly LocalText ZoneOfDevice = "حسب جهازي ({0})";
    public static readonly LocalText Morning = "بداية اليوم";
    public static readonly LocalText MorningHint = "تصل فيها تذكيرات اليوم والملخصات.";
    public static readonly LocalText Quiet = "ساعات الهدوء";
    public static readonly LocalText HasQuiet = "أوقف الإشعارات في ساعات محددة";
    public static readonly LocalText QuietHint = "ما يصل فيها ينتظر حتى تنتهي. التذكير الذي وضعته لنفسك لا ينتظر.";
    public static readonly LocalText QuietFrom = "من";
    public static readonly LocalText QuietTo = "إلى";
    public static readonly LocalText Summaries = "الملخصات";
    public static readonly LocalText Daily = "ملخص كل يوم";
    public static readonly LocalText DailyHint = "مهامك اليوم والمتأخرة.";
    public static readonly LocalText Weekly = "ملخص الأسبوع";
    public static readonly LocalText NoWeekly = "بلا ملخص";
    public static readonly LocalText TimeNeeded = "اكتب الوقت.";
}

/// <summary>What holds for the whole company. The part stands on the page for the settings of the tasks.</summary>
[NestedLocalTexts(Prefix = "Site.TaskCompany.")]
public static class TaskCompanyTexts
{
    public static readonly LocalText Title = "المرفقات والإشعارات والموافقات";
    public static readonly LocalText NotLoaded = "لم تُحمّل الإعدادات";
    public static readonly LocalText Again = "إعادة المحاولة";
    public static readonly LocalText Save = "حفظ";
    public static readonly LocalText Saved = "حُفظت الإعدادات";
    public static readonly LocalText Files = "المرفقات";
    public static readonly LocalText Largest = "أكبر حجم للملف (ميجابايت)";
    public static readonly LocalText Most = "أكثر عدد ملفات في المهمة";
    public static readonly LocalText Kinds = "أنواع الملفات المسموحة";
    public static readonly LocalText KindsHint = "ما أُرفق من قبل يبقى. الملفات غير الصور تحتاج إلى برنامج فحص على الخادم.";
    public static readonly LocalText Days = "المواعيد";
    public static readonly LocalText Zone = "المنطقة الزمنية للشركة";
    public static readonly LocalText ZoneHint = "لمن لم يختر منطقته ولم يُعرف جهازه.";
    public static readonly LocalText Escalate = "إشعار مدير المشروع بعد تأخر المهمة (أيام)";
    public static readonly LocalText EscalateHint = "اتركه فارغًا لإيقافه.";
    public static readonly LocalText Approvals = "الموافقات";
    public static readonly LocalText Separate = "لا يوافق أحد على عمله";
    public static readonly LocalText SeparateHint = "من طلب الموافقة أو نفّذ المهمة لا يقررها، ولو كان بديلًا عن غيره.";
}
