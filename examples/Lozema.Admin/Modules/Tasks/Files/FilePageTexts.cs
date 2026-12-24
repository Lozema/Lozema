namespace Lozema.Admin.Tasks;

/// <summary>The words of the files of a task.</summary>
[NestedLocalTexts(Prefix = "Site.TaskFiles.")]
public static class TaskFilePageTexts
{
    public static readonly LocalText Files = "الملفات";
    public static readonly LocalText Add = "إضافة ملفات";
    public static readonly LocalText AddHint = "حتى {0} م.ب. للملف. الأنواع: {1}";
    public static readonly LocalText Kilobytes = "{0} ك.ب.";
    public static readonly LocalText Megabytes = "{0} م.ب.";
    public static readonly LocalText NotSent = "لم يُرسل الملف. تحقق من الاتصال ثم أعد المحاولة.";
    public static readonly LocalText NotLoaded = "لم تُحمّل الملفات";
    public static readonly LocalText Again = "إعادة المحاولة";
    public static readonly LocalText None = "لا توجد ملفات";
    public static readonly LocalText NoneText = "أضف ملفًا هنا، أو أرفقه بتعليق.";
    public static readonly LocalText NewWindow = "(يفتح في نافذة جديدة)";
    public static readonly LocalText Internal = "داخلي";
    public static readonly LocalText InComment = "مرفق بتعليق";
    public static readonly LocalText Download = "تنزيل {0}";
    public static readonly LocalText RemoveOne = "حذف {0}";
    public static readonly LocalText Remove = "حذف الملف";
    public static readonly LocalText RemoveAsk = "حذف «{0}»؟";
    public static readonly LocalText RemoveMeaning = "يُحذف محتوى الملف ولا يمكن استعادته. يبقى اسمه ومن حذفه في السجل.";
    public static readonly LocalText WasRemoved = "حُذف الملف";
    public static readonly LocalText WasAdded = "أضاف ملفًا";
    public static readonly LocalText Removed = "محذوف";
    public static readonly LocalText RemovedBy = "حذفه {0}";
    public static readonly LocalText WithRemoved = "عرض المحذوف أيضًا";
}
