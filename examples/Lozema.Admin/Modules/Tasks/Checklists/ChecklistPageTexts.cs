namespace Lozema.Admin.Tasks;

/// <summary>The words of the checklists on the page of a task.</summary>
[NestedLocalTexts(Prefix = "Site.TaskChecklists.")]
public static class ChecklistPageTexts
{
    public static readonly LocalText Title = "قوائم التحقق";
    public static readonly LocalText Nothing = "لا قوائم تحقق";
    public static readonly LocalText NothingText = "اكتب ما يجب التأكد منه قبل إكمال المهمة.";
    public static readonly LocalText NothingToSee = "لم تُضف قوائم تحقق إلى هذه المهمة.";
    public static readonly LocalText NewList = "قائمة جديدة";
    public static readonly LocalText ListName = "اسم القائمة";
    public static readonly LocalText NameNeeded = "اكتب اسم القائمة.";
    public static readonly LocalText AddList = "إضافة القائمة";
    public static readonly LocalText AddItem = "بند جديد في «{0}»";
    public static readonly LocalText Item = "نص البند";
    public static readonly LocalText ItemNeeded = "اكتب نص البند.";
    public static readonly LocalText EditItem = "تعديل البند";
    public static readonly LocalText Edit = "تعديل";
    public static readonly LocalText Remove = "حذف";
    public static readonly LocalText ItemRemoved = "حُذف البند: {0}";
    public static readonly LocalText Required = "إلزامي";
    public static readonly LocalText IsRequired = "إلزامي قبل إكمال المهمة";
    public static readonly LocalText Assignee = "مسند إلى";
    public static readonly LocalText Due = "الموعد";
    public static readonly LocalText BadDate = "تعذرت قراءة التاريخ.";
    public static readonly LocalText DoneBy = "أكمله {0}";
    public static readonly LocalText DoneOf = "المكتملة: {0} من {1}";
    public static readonly LocalText MoveTo = "نقل إلى «{0}»";
    public static readonly LocalText Rename = "تغيير الاسم";
    public static readonly LocalText Keep = "حفظ كقائمة جاهزة";
    public static readonly LocalText Kept = "حُفظت القائمة الجاهزة «{0}»";
    public static readonly LocalText RemoveList = "حذف القائمة";
    public static readonly LocalText RemoveOne = "حذف قائمة «{0}»؟";
    public static readonly LocalText RemoveMeaning = "تُحذف القائمة وبنودها من هذه المهمة، ولا يمكن التراجع.";
    public static readonly LocalText Ready = "قوائم جاهزة";
    public static readonly LocalText ReadyText = "القائمة المضافة نسخة مستقلة، ويمكن تعديلها في المهمة.";
    public static readonly LocalText NoReady = "لا قوائم جاهزة";
    public static readonly LocalText NoReadyText = "احفظ قائمة من أي مهمة لتستخدمها في غيرها.";
    public static readonly LocalText Use = "إضافة";
    public static readonly LocalText UseOne = "إضافة قائمة «{0}»";
    public static readonly LocalText Used = "أُضيفت قائمة «{0}»";
    public static readonly LocalText Items = "البنود: {0}";
    public static readonly LocalText Shared = "متاحة للجميع";
    public static readonly LocalText Share = "إتاحتها للجميع";
    public static readonly LocalText Unshare = "جعلها لي وحدي";
    public static readonly LocalText RemoveReady = "حذف القائمة الجاهزة «{0}»؟";
    public static readonly LocalText RemoveReadyMeaning = "تبقى القوائم التي أُضيفت منها إلى المهام كما هي.";
}
