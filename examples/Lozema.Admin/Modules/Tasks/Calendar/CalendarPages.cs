using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>The words of the calendar page.</summary>
[NestedLocalTexts(Prefix = "Site.TaskCalendar.")]
public static class CalendarPageTexts
{
    public static readonly LocalText Title = "تقويم المهام";
    public static readonly LocalText Label = "المهام بحسب مواعيدها";
    public static readonly LocalText Whose = "مهام مَن";
    public static readonly LocalText Mine = "مهامي";
    public static readonly LocalText Everybody = "كل ما أراه";
    public static readonly LocalText Team = "الفريق";
    public static readonly LocalText AnyTeam = "كل الفرق";
    public static readonly LocalText Project = "المشروع";
    public static readonly LocalText AnyProject = "كل المشاريع";
    public static readonly LocalText WithDone = "المكتملة أيضًا";
    public static readonly LocalText Moved = "تغيّر موعد: {0}";
    public static readonly LocalText Dates = "تغيير الموعد";
    public static readonly LocalText Start = "تبدأ في";
    public static readonly LocalText StartHour = "ساعة البداية";
    public static readonly LocalText Due = "تستحق في";
    public static readonly LocalText DueHour = "ساعة الاستحقاق";
    public static readonly LocalText HourHint = "اتركها فارغة إن كان الموعد يومًا كاملًا.";
    public static readonly LocalText HourNeedsDay = "اختر اليوم الذي تتبعه هذه الساعة.";
    public static readonly LocalText BadDates = "صحح التاريخ أو الساعة أولًا.";
    public static readonly LocalText Planned = "مخططة، لم تُنشأ بعد";
    public static readonly LocalText DayOff = "يوم عطلة";
    public static readonly LocalText Repeats = "متكررة";
    public static readonly LocalText Make = "إنشاؤها الآن";
    public static readonly LocalText Made = "أُنشئت المهمة";
    public static readonly LocalText Skip = "تخطي هذه المرة";
    public static readonly LocalText Unplanned = "بلا موعد";
    public static readonly LocalText UnplannedText = "مهام مفتوحة لم يُحدد لها يوم. اختر لها يومًا لتظهر في التقويم.";
    public static readonly LocalText NothingUnplanned = "لكل المهام المعروضة موعد.";
    public static readonly LocalText Cut = "المهام كثيرة، ويظهر جزء منها فقط. ضيّق الاختيار أو اعرض فترة أقصر.";
    public static readonly LocalText NotLoaded = "لم يُحمّل التقويم";
}

[PageAuthorize(TaskPermissions.View)]
public sealed class CalendarPages(TaskActors actors, ITextLocalizer texts, ISqlConnections connections) : Controller
{
    public const string Address = "~/tasks/calendar";

    [HttpGet(Address)]
    public IActionResult Index()
    {
        using var connection = connections.NewFor<TaskRow>();
        return View("~/Modules/Tasks/Calendar/CalendarPage.cshtml", TaskPages.ModelFor(connection, actors.Current, texts));
    }
}
