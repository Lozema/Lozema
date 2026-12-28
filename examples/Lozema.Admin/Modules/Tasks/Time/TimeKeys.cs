using Lozema.Admin.Notices;

namespace Lozema.Admin.Tasks;

/// <summary>Recording the own hours needs only <see cref="TaskPermissions.EditOwn"/>. These are about the hours of others.</summary>
[NestedPermissionKeys, DisplayText("ساعات العمل على المهام")]
public static class TimePermissions
{
    /// <summary>Of the teams that the person leads. With <see cref="TaskPermissions.All"/> of everybody.</summary>
    [DescriptionText("رؤية ساعات العمل لأعضاء الفرق التي يقودها واعتمادها"), ImplicitPermission(TaskPermissions.View)]
    public const string Review = "TaskTime:Review";
    [DescriptionText("تصحيح ساعات العمل المرسلة والمعتمدة لغيره"), ImplicitPermission(Review), ImplicitPermission(TaskPermissions.View)]
    public const string Correct = "TaskTime:Correct";
    /// <summary>Of the same people as <see cref="Review"/>, and apart from it: planning somebody's work is not reading their hours.</summary>
    [DescriptionText("رؤية عبء العمل المخطط لأعضاء الفرق التي يقودها"), ImplicitPermission(TaskPermissions.View)]
    public const string Workload = "TaskTime:Workload";
}

[EnumKey("Tasks.TimeState")]
public abstract class TimeState : StringEnum
{
    [DescriptionText("لم تُرسل")]
    public const string Open = "open";
    [DescriptionText("بانتظار الاعتماد")]
    public const string Submitted = "submitted";
    [DescriptionText("معتمدة")]
    public const string Approved = "approved";
    [DescriptionText("مُعادة للتعديل")]
    public const string Returned = "returned";

    /// <summary>The person whose hours they are can still change them.</summary>
    public static bool IsOwn(string? state) => state is Open or Returned;
}

/// <summary>Only what the server says about hours.</summary>
[NestedLocalTexts(Prefix = "Site.TaskRules.Time.")]
public static class TimeRuleTexts
{
    public static readonly LocalText NoSuchEntry = "التسجيل غير موجود، أو لا يمكنك رؤيته.";
    public static readonly LocalText MayNotRecord = "سجّل الوقت على المهام التي تعمل عليها أو تراجعها فقط.";
    public static readonly LocalText TimerExists = "لديك مؤقت آخر. أوقفه قبل بدء مؤقت جديد.";
    public static readonly LocalText NoTimer = "لا يوجد مؤقت.";
    public static readonly LocalText TimerTooLong = "عمل المؤقت أكثر من 24 ساعة. اكتب المدة الفعلية.";
    public static readonly LocalText WrongMinutes = "المدة من دقيقة واحدة إلى 24 ساعة.";
    public static readonly LocalText DayIsFull = "مجموع ساعات هذا اليوم يتجاوز 24 ساعة.";
    public static readonly LocalText FutureDay = "لا يمكن تسجيل وقت ليوم لم يأتِ بعد.";
    public static readonly LocalText WrongPeriod = "الفترة من يوم واحد إلى {0} يومًا.";
    public static readonly LocalText HandedIn = "أُرسلت هذه الساعات للاعتماد. اسحبها قبل تغييرها.";
    public static readonly LocalText IsApproved = "هذه الساعات معتمدة، ويصححها من لديه صلاحية التصحيح.";
    public static readonly LocalText NotYourOwn = "لا أحد يعتمد ساعاته أو يصححها بعد إرسالها بنفسه.";
    public static readonly LocalText NothingToHandIn = "لا توجد ساعات لإرسالها في هذه الفترة.";
    public static readonly LocalText NothingToTakeBack = "لا توجد ساعات بانتظار الاعتماد في هذه الفترة.";
    public static readonly LocalText NotWaiting = "بعض هذه الساعات لم يعد بانتظار الاعتماد. أعد التحميل.";
    public static readonly LocalText ReasonNeeded = "اكتب ما الذي يحتاج إلى تعديل، بحد أقصى {0} حرف.";
}

[NestedLocalTexts(Prefix = "Site.NoticeKinds.")]
public static class TimeNotices
{
    public const string Returned = "TaskTimeReturned", Corrected = "TaskTimeCorrected";

    public static readonly LocalText TaskTimeReturnedName = "إعادة ساعات عملي للتعديل";
    public static readonly LocalText TaskTimeReturnedText = "تحتاج ساعات عملك ليوم {1} إلى تعديل بحسب {0}";
    public static readonly LocalText TaskTimeCorrectedName = "تصحيح ساعات عملي";
    public static readonly LocalText TaskTimeCorrectedText = "صُحّحت ساعات عملك ليوم {1} بواسطة {0}";

    public static IReadOnlyList<NoticeKind> All =>
    [
        new(Returned, TaskTimeReturnedName, TaskTimeReturnedText, "clock", TaskPermissions.View),
        new(Corrected, TaskTimeCorrectedName, TaskTimeCorrectedText, "clock", TaskPermissions.View),
    ];
}
