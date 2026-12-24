namespace Lozema.Admin.Tasks;

/// <summary>The words of the page of teams.</summary>
[NestedLocalTexts(Prefix = "Site.TeamPage.")]
public static class TeamPageTexts
{
    public static readonly LocalText Title = "الفرق";
    public static readonly LocalText Team = "الفريق";
    public static readonly LocalText New = "فريق جديد";
    public static readonly LocalText Find = "اسم الفريق";
    public static readonly LocalText Found = "الفرق: {0}";
    public static readonly LocalText State = "الحالة";
    public static readonly LocalText Active = "المفعّلة";
    public static readonly LocalText Closed = "غير مفعّل";
    public static readonly LocalText All = "الكل";
    public static readonly LocalText NotLoaded = "لم تُحمّل الفرق";
    public static readonly LocalText ClearFilters = "مسح التصفية";
    public static readonly LocalText None = "لا فرق بعد";
    public static readonly LocalText NoneText = "الفريق أشخاص يعملون معًا، تُسند إليه المهام ويُضاف إلى المشاريع.";
    public static readonly LocalText NoneForReader = "تظهر هنا الفرق حين تُضاف.";
    public static readonly LocalText OpenWork = "العمل المفتوح";
    public static readonly LocalText WorkText = "المهام المفتوحة: {0}، والمتأخرة منها: {1}. تُحسب من المهام التي تراها.";
    public static readonly LocalText OpenOf = "مفتوحة: {0}";
    public static readonly LocalText OverdueOf = "متأخرة: {0}";
    public static readonly LocalText WithOthers = "مهام للفريق بلا مسؤول، أو مسندة إلى من ليس فيه: {0}";
    public static readonly LocalText NoMembers = "لا أعضاء بعد.";
    public static readonly LocalText Lead = "قائد";
    public static readonly LocalText Projects = "المشاريع";
    public static readonly LocalText NoProjects = "لا مشاريع تراها لهذا الفريق.";
    public static readonly LocalText Edit = "تعديل";
    public static readonly LocalText Save = "حفظ";
    public static readonly LocalText Saved = "حُفظ الفريق";
    public static readonly LocalText Needed = "اكتب: {0}.";
    public static readonly LocalText CloseHint = "الفريق غير المفعّل لا تُسند إليه مهام جديدة، وتبقى مهامه.";
    public static readonly LocalText AddMember = "إضافة عضو";
    public static readonly LocalText RemoveOne = "إزالة: {0}";
}
