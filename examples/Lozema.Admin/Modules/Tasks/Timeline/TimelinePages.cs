using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>The words of the timeline page.</summary>
[NestedLocalTexts(Prefix = "Site.TaskTimeline.")]
public static class TimelinePageTexts
{
    public static readonly LocalText Title = "المخطط الزمني";
    public static readonly LocalText Tasks = "المهام";
    public static readonly LocalText Project = "المشروع";
    public static readonly LocalText Scale = "مقياس الزمن";
    public static readonly LocalText Days = "أيام";
    public static readonly LocalText Weeks = "أسابيع";
    public static readonly LocalText Months = "شهور";
    public static readonly LocalText Quarters = "أرباع";
    public static readonly LocalText Quarter = "الربع {0}";
    public static readonly LocalText List = "قائمة فقط";
    public static readonly LocalText Today = "اليوم";
    public static readonly LocalText OnlyOpen = "المفتوحة فقط";
    public static readonly LocalText ShowCritical = "المسار الحرج";
    public static readonly LocalText Critical = "على المسار الحرج";
    public static readonly LocalText Slack = "مهلة: {0} يوم عمل";
    public static readonly LocalText CriticalText = "المهام المعلّمة تحدد نهاية المشروع: أي تأخير فيها يؤخره. عددها: {0}.";
    public static readonly LocalText CriticalPartial = "في المشروع مهام لا تراها، وقد يختلف المسار الحقيقي.";
    public static readonly LocalText NoCritical = "لا توجد مهام مفتوحة لها تاريخ.";
    public static readonly LocalText Baseline = "الخطة المرجعية";
    public static readonly LocalText NoBaseline = "بلا مقارنة";
    public static readonly LocalText BaselineWas = "في الخطة المرجعية: {0}";
    public static readonly LocalText KeepBaseline = "حفظ الخطة الحالية";
    public static readonly LocalText BaselineName = "اسم الخطة";
    public static readonly LocalText BaselineHint = "تُحفظ تواريخ كل المهام كما هي الآن للمقارنة لاحقًا.";
    public static readonly LocalText NameNeeded = "اكتب اسمًا للخطة.";
    public static readonly LocalText BaselineKept = "حُفظت الخطة: {0}";
    public static readonly LocalText RemoveBaseline = "حذف الخطة المعروضة";
    public static readonly LocalText BaselineRemoved = "حُذفت الخطة: {0}";
    public static readonly LocalText RemoveAsk = "حذف الخطة المرجعية «{0}»؟";
    public static readonly LocalText RemoveText = "لا تتغير تواريخ المهام، ولا يمكن استعادة الخطة بعد حذفها.";
    public static readonly LocalText Remove = "حذف";
    public static readonly LocalText Milestones = "المراحل الرئيسية";
    public static readonly LocalText NoSection = "بلا قسم";
    public static readonly LocalText Reached = "تحققت";
    public static readonly LocalText NoDates = "بلا تواريخ";
    public static readonly LocalText Percent = "{0}٪";
    public static readonly LocalText Dates = "تغيير التواريخ";
    public static readonly LocalText Start = "تاريخ البداية";
    public static readonly LocalText Due = "تاريخ الاستحقاق";
    public static readonly LocalText Next = "متابعة";
    public static readonly LocalText BadDate = "صحح التاريخ أولًا.";
    public static readonly LocalText WrongOrder = "يأتي الاستحقاق في يوم البداية أو بعده.";
    public static readonly LocalText Keys = "الأسهم لأعلى وأسفل تنتقل بين الأسطر، ويمينًا ويسارًا تفتح وتطوي. Alt مع سهم جانبي ينقل المهمة يومًا، وShift معهما يغيّر نهايتها. Enter يثبّت وEscape يعيد.";
    public static readonly LocalText Changes = "تواريخ جديدة";
    public static readonly LocalText ChangesText = "لم يتغير شيء بعد. راجع ما يترتب على هذا النقل ثم اختر.";
    public static readonly LocalText YouMoved = "ما نقلته";
    public static readonly LocalText Follow = "مهام تنتظرها ويجب أن تتأخر معها";
    public static readonly LocalText Stay = "مهام تبقى في مكانها";
    public static readonly LocalText StayText = "ليس لك تعديل هذه المهام، وستبدأ قبل أن ينتهي ما تنتظره.";
    public static readonly LocalText Hidden = "مهام أخرى لا تراها تتأثر أيضًا، ولن تُنقل. عددها: {0}";
    public static readonly LocalText TooEarly = "تبدأ المهمة هنا قبل أن ينتهي ما تنتظره.";
    public static readonly LocalText MoveAll = "نقل الكل ({0})";
    public static readonly LocalText OnlyThis = "نقل ما اخترته فقط";
    public static readonly LocalText MoveAnyway = "نقل مع ذلك";
    public static readonly LocalText Was = "كانت";
    public static readonly LocalText Becomes = "تصبح";
    public static readonly LocalText Moved = "تغيّرت تواريخ المهام: {0}";
    public static readonly LocalText NotLoaded = "لم يُحمّل المخطط الزمني";
    public static readonly LocalText NoProject = "لا مشاريع تراها بعد";
    public static readonly LocalText NoProjectText = "يعرض المخطط الزمني مهام مشروع واحد. سيظهر هنا عندما تشارك في مشروع.";
    public static readonly LocalText Nothing = "لا مهام في هذا المشروع";
    public static readonly LocalText NothingText = "أضف أول مهمة لتظهر في المخطط.";
    public static readonly LocalText Loaded = "حُمّل {0} من {1}";
}

[PageAuthorize(TaskPermissions.View)]
public sealed class TimelinePages(TaskActors actors, ITextLocalizer texts, ISqlConnections connections) : Controller
{
    public const string Address = "~/tasks/timeline";

    [HttpGet(Address)]
    public IActionResult Index()
    {
        using var connection = connections.NewFor<TaskRow>();
        return View("~/Modules/Tasks/Timeline/TimelinePage.cshtml", TaskPages.ModelFor(connection, actors.Current, texts));
    }
}
