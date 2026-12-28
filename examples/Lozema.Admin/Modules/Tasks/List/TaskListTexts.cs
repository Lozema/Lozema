namespace Lozema.Admin.Tasks;

/// <summary>The words of the list of all tasks and of the archive.</summary>
[NestedLocalTexts(Prefix = "Site.TaskList.")]
public static class TaskListTexts
{
    public static readonly LocalText Title = "كل المهام";
    public static readonly LocalText Tasks = "المهام";
    public static readonly LocalText Archive = "أرشيف المهام";
    public static readonly LocalText SearchHint = "كلمة أو رقم أو شرط مثل الحالة:مفتوحة";
    public static readonly LocalText AllProjects = "كل المشاريع";
    public static readonly LocalText AllStatuses = "كل الحالات";
    public static readonly LocalText Everyone = "الجميع";
    public static readonly LocalText AnyDay = "أي موعد";
    public static readonly LocalText Nothing = "لا مهام بعد";
    public static readonly LocalText NothingText = "تظهر هنا كل مهمة يحق لك أن تراها.";
    public static readonly LocalText NothingArchived = "الأرشيف فارغ";
    public static readonly LocalText NothingArchivedText = "تنتقل إلى هنا المهام التي تُؤرشف، ويمكن استعادتها.";
    public static readonly LocalText ClearSearch = "مسح البحث والتصفية";
    public static readonly LocalText GroupBy = "التجميع";
    public static readonly LocalText GroupedBy = "التجميع: {0}";
    public static readonly LocalText NoGroups = "بلا تجميع";
    public static readonly LocalText Status = "الحالة";
    public static readonly LocalText Assignee = "المسؤول";
    public static readonly LocalText Project = "المشروع";
    public static readonly LocalText Priority = "الأولوية";
    public static readonly LocalText Due = "الاستحقاق";
    public static readonly LocalText Team = "الفريق";
    public static readonly LocalText Milestone = "المرحلة";
    public static readonly LocalText Tag = "الوسم";
    public static readonly LocalText Number = "الرقم";
    public static readonly LocalText Name = "المهمة";
    public static readonly LocalText Start = "البداية";
    public static readonly LocalText Estimate = "المقدّر";
    public static readonly LocalText Hours = "{0} ساعة";
    public static readonly LocalText Progress = "الإنجاز";
    public static readonly LocalText Tags = "الوسوم";
    public static readonly LocalText Owner = "المالك";
    public static readonly LocalText Changed = "آخر تغيير";
    public static readonly LocalText UsualColumns = "الشكل المعتاد";
    public static readonly LocalText Fold = "طي {0}";
    public static readonly LocalText Unfold = "عرض {0}";
    public static readonly LocalText ShowSubtasks = "عرض المهام الفرعية: {0}";
    public static readonly LocalText HideSubtasks = "إخفاء المهام الفرعية: {0}";
    public static readonly LocalText ChooseAll = "تحديد كل مهام الصفحة";
    public static readonly LocalText Found = "المهام: {0}";
    public static readonly LocalText FoundMore = "المهام: أكثر من {0}";
    public static readonly LocalText NotRead = "لم تُعرض المهام";
    public static readonly LocalText SetStatus = "تغيير الحالة";
    public static readonly LocalText SetStart = "تاريخ البداية";
    public static readonly LocalText OneWorkflow = "حدد مهام مشروع واحد لتغيير حالتها معًا.";
    public static readonly LocalText TooMany = "التغيير الجماعي حتى {0} مهمة في المرة.";
    public static readonly LocalText Refused = "لم تتغير هذه المهام، وما زالت محددة: {0}";
    public static readonly LocalText AndMore = "ومهام أخرى: {0}";
    public static readonly LocalText ChangedMeanwhile = "عدّل شخص آخر هذه المهمة. القيمة الآن: {0}. احفظ ثانية لاعتماد قيمتك.";
    public static readonly LocalText Empty = "فارغ";
    public static readonly LocalText DueBeforeStart = "الاستحقاق قبل البداية.";
    public static readonly LocalText Restore = "استعادة";
    public static readonly LocalText Restored = "استُعيدت المهام: {0}";
    public static readonly LocalText Delete = "حذف نهائي";
    public static readonly LocalText Deleted = "حُذفت المهام: {0}";
    public static readonly LocalText DeleteQuestion = "حذف {0} من المهام نهائيًا؟";
    public static readonly LocalText DeleteMeaning = "تُحذف المهام وكل ما فيها، ولا يمكن التراجع.";
    public static readonly LocalText Keep = "إبقاء";
    public static readonly LocalText ArchivedOn = "أُرشفت في";
    public static readonly LocalText ToBoard = "عرض اللوحة";
    public static readonly LocalText ToList = "عرض القائمة";
}
