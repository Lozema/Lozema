namespace Lozema.Admin.Tasks;

/// <summary>The words of the dependencies on the page of a task.</summary>
[NestedLocalTexts(Prefix = "Site.TaskDependencies.")]
public static class DependencyPageTexts
{
    public static readonly LocalText Title = "الارتباطات";
    public static readonly LocalText Before = "تنتظر هذه المهام";
    public static readonly LocalText After = "تنتظرها هذه المهام";
    public static readonly LocalText NothingBefore = "لا تنتظر هذه المهمة شيئًا.";
    public static readonly LocalText NothingAfter = "لا مهمة تنتظرها.";
    public static readonly LocalText AddBefore = "إضافة مهمة تنتظرها هذه";
    public static readonly LocalText AddAfter = "إضافة مهمة تنتظر هذه";
    public static readonly LocalText Waits = "لا يمكن بدء هذه المهمة بعد";
    public static readonly LocalText WaitsText = "مهام مفتوحة تسبقها: {0}.";
    public static readonly LocalText Hidden = "مهمة لا يمكنك رؤيتها";
    public static readonly LocalText Done = "انتهت";
    public static readonly LocalText Fs = "تبدأ الثانية بعد انتهاء الأولى";
    public static readonly LocalText Ss = "تبدأ الثانية بعد بدء الأولى";
    public static readonly LocalText Ff = "تنتهي الثانية بعد انتهاء الأولى";
    public static readonly LocalText Sf = "تنتهي الثانية بعد بدء الأولى";
    public static readonly LocalText Later = "بفاصل {0} يوم عمل";
    public static readonly LocalText Earlier = "بتداخل {0} يوم عمل";
    public static readonly LocalText Change = "تعديل الارتباط";
    public static readonly LocalText Remove = "إزالة الارتباط";
    public static readonly LocalText Removed = "أُزيل الارتباط";
    public static readonly LocalText Kind = "نوع الارتباط";
    public static readonly LocalText Lag = "الفاصل بأيام العمل";
    public static readonly LocalText LagHint = "رقم سالب يعني تداخل المهمتين.";
    public static readonly LocalText BadLag = "اكتب عددًا بين {0} و{1}.";
    public static readonly LocalText FirstThen = "الأولى: «{0}»، والثانية: «{1}»";
    public static readonly LocalText IsThis = "هي هذه المهمة";
    public static readonly LocalText IsHere = "مرتبطة من قبل";
    public static readonly LocalText MayNot = "لا يمكنك تعديلها";
}
