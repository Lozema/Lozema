namespace Lozema.Admin.Tasks;

/// <summary>The words for the tasks beside a record of another module.</summary>
[NestedLocalTexts(Prefix = "Site.RecordTasks.")]
public static class RecordTexts
{
    public static readonly LocalText Title = "المهام";
    public static readonly LocalText OpenCount = "مفتوحة: {0}";
    public static readonly LocalText LateCount = "متأخرة: {0}";
    public static readonly LocalText Nothing = "لا مهام مفتوحة هنا.";
    public static readonly LocalText NothingAtAll = "لا مهام هنا.";
    public static readonly LocalText ShowClosed = "عرض المكتملة والملغاة";
    public static readonly LocalText HideClosed = "عرض المفتوحة فقط";
    public static readonly LocalText Link = "ربط مهمة موجودة";
    public static readonly LocalText Search = "العنوان أو الرقم، مثل T-1042";
    public static readonly LocalText Task = "المهمة";
    public static readonly LocalText TaskNeeded = "اختر مهمة.";
    public static readonly LocalText DoLink = "ربط";
    public static readonly LocalText Linked = "رُبطت المهمة.";
    public static readonly LocalText Unlink = "فك الربط";
    public static readonly LocalText Unlinked = "فُك ربط المهمة.";
    public static readonly LocalText NotLoaded = "لم تُحمّل المهام.";
}
