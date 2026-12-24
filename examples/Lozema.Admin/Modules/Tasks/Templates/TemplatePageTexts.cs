namespace Lozema.Admin.Tasks;

/// <summary>The words of the page of templates, and of the dialog that keeps one.</summary>
[NestedLocalTexts(Prefix = "Site.TemplatePage.")]
public static class TemplatePageTexts
{
    public static readonly LocalText Title = "قوالب المهام";
    public static readonly LocalText New = "قالب مهمة جديد";
    public static readonly LocalText Find = "اسم القالب أو ملاحظته";
    public static readonly LocalText Found = "القوالب: {0}";
    public static readonly LocalText Kind = "النوع";
    public static readonly LocalText Whose = "لمن";
    public static readonly LocalText All = "الكل";
    public static readonly LocalText Mine = "قوالبي";
    public static readonly LocalText Others = "قوالب غيري";
    public static readonly LocalText OfTask = "مهمة";
    public static readonly LocalText OfProject = "مشروع";
    public static readonly LocalText TasksIn = "المهام: {0}";
    public static readonly LocalText Shared = "مشترك";
    public static readonly LocalText OnlyMine = "لي وحدي";
    public static readonly LocalText Use = "استخدام";
    public static readonly LocalText UseOne = "استخدام «{0}»";
    public static readonly LocalText Edit = "تعديل";
    public static readonly LocalText EditOne = "تعديل «{0}»";
    public static readonly LocalText Delete = "حذف";
    public static readonly LocalText DeleteOne = "حذف القالب «{0}»؟";
    public static readonly LocalText DeleteText = "تبقى المهام والمشاريع التي أُنشئت منه. لا يمكن التراجع.";
    public static readonly LocalText Deleted = "حُذف القالب";
    public static readonly LocalText NotLoaded = "لم تُحمّل القوالب";
    public static readonly LocalText ClearFilters = "مسح التصفية";
    public static readonly LocalText None = "لا قوالب بعد";
    public static readonly LocalText NoneText = "احفظ مشروعًا من صفحته كقالب، أو أضف قالب مهمة هنا.";
    public static readonly LocalText NoneForReader = "تظهر هنا القوالب المشتركة.";
    public static readonly LocalText Make = "إنشاء المهمة";
    public static readonly LocalText NotMade = "لم تُنشأ المهمة";
    public static readonly LocalText TitleHint = "اتركه فارغًا ليبقى عنوان القالب.";
    public static readonly LocalText Start = "يوم البداية";
    public static readonly LocalText StartHint = "تُحسب منه المواعيد. من دونه تبقى المهام بلا تواريخ.";
    public static readonly LocalText BadDate = "صحح التاريخ أولًا.";
    public static readonly LocalText Tasks = "المهام";
    public static readonly LocalText TasksHint = "يُحسب الموعد بالأيام من يوم البداية.";
    public static readonly LocalText MainTask = "المهمة الأساسية";
    public static readonly LocalText TaskAt = "المهمة {0}";
    public static readonly LocalText TaskNeedsTitle = "لكل مهمة عنوان.";
    public static readonly LocalText DueAfter = "الموعد بعد (أيام)";
    public static readonly LocalText DueAfterOf = "موعد «{0}» بعد كم يوم";
    public static readonly LocalText PriorityOf = "أولوية «{0}»";
    public static readonly LocalText Section = "القسم";
    public static readonly LocalText SectionOf = "قسم «{0}»";
    public static readonly LocalText NoSection = "بلا قسم";
    public static readonly LocalText AddUnder = "إضافة مهمة تحت «{0}»";
    public static readonly LocalText RemoveOne = "إزالة «{0}» وما تحتها";
    public static readonly LocalText AddSubtask = "إضافة مهمة فرعية";
    public static readonly LocalText AddTask = "إضافة مهمة";
    public static readonly LocalText Unnamed = "بلا عنوان";
    public static readonly LocalText StaysOwn = "أُخذ من مهام لا يحق لك إظهارها لغيرك، فيبقى لك وحدك.";
    public static readonly LocalText Keep = "حفظ كقالب";
    public static readonly LocalText NameNeeded = "اكتب اسم القالب.";
    public static readonly LocalText WithTasks = "مع المهام";
    public static readonly LocalText WithTasksHint = "المهام التي تراها، من دون الملغاة والمؤرشفة.";
    public static readonly LocalText WithPeople = "مع الأشخاص";
    public static readonly LocalText Share = "مشترك مع الجميع";
    public static readonly LocalText ShareHint = "يستخدمه كل من يضيف المهام.";
    public static readonly LocalText Save = "حفظ";
    public static readonly LocalText NotSaved = "لم يُحفظ";
    public static readonly LocalText Kept = "حُفظ القالب";
    public static readonly LocalText KeptWithout = "حُفظ القالب من دون مهام لا يحق لك إظهارها لغيرك: {0}";
}
