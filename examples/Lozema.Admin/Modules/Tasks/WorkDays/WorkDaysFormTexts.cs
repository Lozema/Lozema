namespace Lozema.Admin.Tasks;

/// <summary>The words of the form for work days and holidays.</summary>
[NestedLocalTexts(Prefix = "Site.WorkDaysForm.")]
public static class WorkDaysFormTexts
{
    public static readonly LocalText Title = "أيام العمل والإجازات";
    public static readonly LocalText About = "يحسب التقويم والمخطط الزمني والتكرار المواعيد بهذه الأيام. لا تتغير تواريخ المهام الموجودة.";
    public static readonly LocalText WorkDays = "أيام العمل";
    public static readonly LocalText FirstDay = "أول يوم في الأسبوع";
    public static readonly LocalText Hours = "ساعات العمل في اليوم";
    public static readonly LocalText HoursUnit = "ساعة";
    public static readonly LocalText NeedsDay = "اختر يوم عمل واحدًا على الأقل.";
    public static readonly LocalText BadHours = "اكتب عددًا بين 0.5 و24.";
    public static readonly LocalText Holidays = "الإجازات";
    public static readonly LocalText NoHolidays = "لا إجازات بعد. الأيام خارج أيام العمل تُحسب عطلة دون إضافتها هنا.";
    public static readonly LocalText EveryYear = "كل سنة";
    public static readonly LocalText EveryYearHint = "في التاريخ الميلادي نفسه. أضف الإجازات الهجرية لكل سنة وحدها.";
    public static readonly LocalText Add = "إضافة إجازة";
    public static readonly LocalText Edit = "تعديل";
    public static readonly LocalText Remove = "حذف";
    public static readonly LocalText ArabicName = "الاسم بالعربية";
    public static readonly LocalText EnglishName = "الاسم بالإنجليزية";
    public static readonly LocalText From = "أول يوم";
    public static readonly LocalText To = "آخر يوم";
    public static readonly LocalText NameNeeded = "اكتب اسم الإجازة بالعربية.";
    public static readonly LocalText BadDate = "اكتب تاريخًا صحيحًا.";
    public static readonly LocalText WrongOrder = "يأتي آخر يوم في أول يوم أو بعده.";
    public static readonly LocalText Done = "تم";
    public static readonly LocalText Saved = "حُفظت أيام العمل.";
    public static readonly LocalText NoRight = "يغيّرها من له صلاحية إعدادات المهام.";
}
