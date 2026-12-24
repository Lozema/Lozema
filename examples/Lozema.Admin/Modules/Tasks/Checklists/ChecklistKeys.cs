namespace Lozema.Admin.Tasks;

[NestedPermissionKeys, DisplayText("قوائم التحقق")]
public static class ChecklistPermissions
{
    [DescriptionText("مشاركة قوائم التحقق الجاهزة مع الجميع وتعديلها"), ImplicitPermission(TaskPermissions.View)]
    public const string Templates = "Tasks:ChecklistTemplates";
}

[NestedLocalTexts(Prefix = "Site.TaskRules.Checklists.")]
public static class ChecklistTexts
{
    public static readonly LocalText NoSuchList = "قائمة التحقق غير موجودة.";
    public static readonly LocalText NoSuchItem = "البند غير موجود.";
    public static readonly LocalText NoSuchTemplate = "القائمة الجاهزة غير موجودة، أو لا يمكنك رؤيتها.";
    public static readonly LocalText ItemTitle = "اكتب نص البند، بحد أقصى {0} حرف.";
    public static readonly LocalText TooManyLists = "{0} قائمة بحد أقصى لكل مهمة.";
    public static readonly LocalText TooManyItems = "{0} بندًا بحد أقصى في القائمة.";
    public static readonly LocalText OpenItems = "أكمل البنود الإلزامية في قائمة التحقق أولًا، وعددها {0}.";
    public static readonly LocalText IsDone = "المهمة مكتملة. أعد فتحها قبل ترك بند إلزامي مفتوحًا.";
    public static readonly LocalText CannotSee = "{0} لا يستطيع رؤية هذه المهمة.";
    public static readonly LocalText NotYourItem = "يمكن لمن يعدل المهمة أو لمن أُسند إليه البند إكماله.";
    public static readonly LocalText NotYourTemplate = "صاحب القائمة الجاهزة أو من يدير القوائم المشتركة فقط يغيّرها.";
}
