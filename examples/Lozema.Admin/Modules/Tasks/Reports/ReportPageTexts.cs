namespace Lozema.Admin.Tasks;

/// <summary>The words of the page of reports. The names and formulas come with each report.</summary>
[NestedLocalTexts(Prefix = "Site.TaskReportPage.")]
public static class ReportPageTexts
{
    public static readonly LocalText Title = "تقارير المهام";
    public static readonly LocalText Report = "التقرير";
    public static readonly LocalText Filters = "اختيار التقرير وتصفيته";
    public static readonly LocalText By = "حسب";
    public static readonly LocalText Dates = "الفترة";
    public static readonly LocalText UsualDates = "من دون تاريخ تُحسب آخر 30 يومًا.";
    public static readonly LocalText Project = "المشروع";
    public static readonly LocalText Team = "الفريق";
    public static readonly LocalText Person = "الشخص";
    public static readonly LocalText Priority = "الأولوية";
    public static readonly LocalText AllProjects = "كل المشاريع";
    public static readonly LocalText AllTeams = "كل الفرق";
    public static readonly LocalText AllPeople = "كل الأشخاص";
    public static readonly LocalText AllPriorities = "كل الأولويات";
    public static readonly LocalText ChooseProject = "اختر مشروعًا";
    public static readonly LocalText Clear = "مسح التصفية";
    public static readonly LocalText Formula = "كيف تُحسب الأرقام";
    public static readonly LocalText OnlySeen = "يحسب التقرير المهام التي تراها فقط.";
    public static readonly LocalText Now = "الوضع الآن";
    public static readonly LocalText FromTo = "من {0} إلى {1}";
    public static readonly LocalText Chart = "{0}: {1} حسب {2}";
    public static readonly LocalText Total = "الكل";
    public static readonly LocalText LeftOut = "لم تُعرض صفوف أخرى: {0}. ضيّق التصفية لتراها.";
    public static readonly LocalText NoRows = "لا مهام في هذا التقرير";
    public static readonly LocalText NoRowsText = "غيّر الفترة أو التصفية.";
    public static readonly LocalText NeedsProject = "هذا التقرير عن مشروع واحد";
    public static readonly LocalText NeedsProjectText = "اختر المشروع في الأعلى.";
    public static readonly LocalText NotLoaded = "لم يُحمّل التقرير";
    public static readonly LocalText Running = "يُحسب التقرير";
    public static readonly LocalText Hours = "{0} س";
    public static readonly LocalText Days = "{0} يوم";
    public static readonly LocalText ShowBehind = "{0}، {1}: {2}. عرض المهام";
    public static readonly LocalText Behind = "المهام: {0}";
    public static readonly LocalText BehindOf = "{0}، {1}";
    public static readonly LocalText More = "عرض المزيد";
    public static readonly LocalText NothingBehind = "لا مهام خلف هذا الرقم";
    public static readonly LocalText ToExcel = "ملف Excel";
    public static readonly LocalText ToCsv = "ملف CSV";
}
