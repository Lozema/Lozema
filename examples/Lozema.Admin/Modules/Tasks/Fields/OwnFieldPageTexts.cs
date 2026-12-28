namespace Lozema.Admin.Tasks;

/// <summary>The words for own fields: keeping them, and filling them in on a task.</summary>
[NestedLocalTexts(Prefix = "Site.OwnFieldPage.")]
public static class OwnFieldPageTexts
{
    public static readonly LocalText Title = "حقول إضافية";
    public static readonly LocalText New = "حقل جديد";
    public static readonly LocalText EditOne = "تعديل «{0}»";
    public static readonly LocalText Edit = "تعديل";
    public static readonly LocalText Delete = "حذف";
    public static readonly LocalText DeleteOne = "حذف الحقل «{0}»؟";
    public static readonly LocalText DeleteText = "لا يُحذف حقل له قيم في مهام، ويمكن إيقافه. لا يمكن التراجع.";
    public static readonly LocalText Deleted = "حُذف الحقل";
    public static readonly LocalText Saved = "حُفظ الحقل";
    public static readonly LocalText Save = "حفظ";
    public static readonly LocalText NotLoaded = "لم تُحمّل الحقول";
    public static readonly LocalText None = "لا حقول إضافية";
    public static readonly LocalText NoneText = "أضف حقلًا مثل «رقم الفرع» أو «تاريخ التركيب».";
    public static readonly LocalText Off = "متوقف";
    public static readonly LocalText Choices = "الاختيارات";
    public static readonly LocalText ChoicesOf = "الاختيارات: {0}";
    public static readonly LocalText ArabicName = "الاسم بالعربية";
    public static readonly LocalText EnglishName = "الاسم بالإنجليزية";
    public static readonly LocalText Kind = "النوع";
    public static readonly LocalText KindHint = "لا يتغير النوع بعد الحفظ.";
    public static readonly LocalText IsActive = "مفعّل";
    public static readonly LocalText IsActiveHint = "الأصل: نعم. يختفي الحقل المتوقف من المهام وتبقى قيمه.";
    public static readonly LocalText ChoiceAt = "الاختيار {0}";
    public static readonly LocalText ChoiceAtEnglish = "الاختيار {0} بالإنجليزية";
    public static readonly LocalText AddChoice = "إضافة اختيار";
    public static readonly LocalText UpOne = "نقل «{0}» إلى أعلى";
    public static readonly LocalText DownOne = "نقل «{0}» إلى أسفل";
    public static readonly LocalText RemoveOne = "إزالة «{0}»";
    public static readonly LocalText Unnamed = "بلا اسم";
    public static readonly LocalText NameNeeded = "اكتب الاسم بالعربية.";
    public static readonly LocalText ChoiceNeedsName = "لكل اختيار اسم بالعربية.";
    public static readonly LocalText ChoiceNeeded = "أضف اختيارًا واحدًا على الأقل.";
    public static readonly LocalText Yes = "نعم";
    public static readonly LocalText No = "لا";
    public static readonly LocalText Empty = "بلا قيمة";
    public static readonly LocalText NotReadable = "صحّح قيمة «{0}» أولًا.";
    public static readonly LocalText ValuesSaved = "حُفظت الحقول";
    public static readonly LocalText NoneOnTask = "لا حقول إضافية لهذه المهمة";
    public static readonly LocalText NoneOnTaskText = "تُضاف حقول الشركة من إعدادات المهام، وحقول المشروع من صفحته.";
    public static readonly LocalText Changed = "تغيّرت المهمة منذ فتحتها. راجع القيم ثم احفظ من جديد.";
}
