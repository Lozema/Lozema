namespace Lozema.Admin.Tasks;

/// <summary>The words of the page about planned work.</summary>
[NestedLocalTexts(Prefix = "Site.TaskWorkload.")]
public static class WorkloadTexts
{
    public static readonly LocalText Title = "عبء العمل";
    public static readonly LocalText About = "العمل المتبقي من تقديرات المهام المفتوحة، موزّعًا بالتساوي على أيام العمل حتى الاستحقاق. المهام الخاصة لا تُحسب.";
    public static readonly LocalText Views = "طريقة العرض";
    public static readonly LocalText Weeks = "ثمانية أسابيع";
    public static readonly LocalText Days = "أيام الأسبوع";
    public static readonly LocalText Team = "الفريق";
    public static readonly LocalText AllTeams = "كل من أتابعهم";
    public static readonly LocalText Before = "الفترة السابقة";
    public static readonly LocalText After = "الفترة التالية";
    public static readonly LocalText Now = "الفترة الحالية";
    public static readonly LocalText Person = "الشخص";
    public static readonly LocalText Capacity = "المتاح للفرد";
    public static readonly LocalText Over = "زيادة {0}";
    public static readonly LocalText Of = "من {0}";
    public static readonly LocalText Hidden = "منها {0} لمهام لا يمكنك رؤيتها";
    public static readonly LocalText Undated = "بلا موعد: {0}";
    public static readonly LocalText NoEstimate = "بلا تقدير: {0}";
    public static readonly LocalText ShowTasks = "مهام {0}";
    public static readonly LocalText Planned = "في هذه الفترة";
    public static readonly LocalText Left = "المتبقي كله";
    public static readonly LocalText Unestimated = "بلا تقدير";
    public static readonly LocalText NoTasks = "لا توجد مهام مفتوحة يمكنك رؤيتها.";
    public static readonly LocalText Nobody = "لا يوجد أحد هنا";
    public static readonly LocalText NobodyText = "يظهر هنا أعضاء الفرق التي تقودها.";
    public static readonly LocalText More = "يظهر أول {0} شخص. اختر فريقًا لتقصير القائمة.";
    public static readonly LocalText NotLoaded = "لم يُحمّل عبء العمل.";
    public static readonly LocalText Again = "إعادة المحاولة";
}
