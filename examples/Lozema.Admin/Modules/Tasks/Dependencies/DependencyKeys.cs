namespace Lozema.Admin.Tasks;

/// <summary>What of the first task decides what of the one that waits.</summary>
[EnumKey("Tasks.DependencyKind")]
public abstract class DependencyKind : StringEnum
{
    [DescriptionText("من النهاية إلى البداية")]
    public const string FinishToStart = "fs";
    [DescriptionText("من البداية إلى البداية")]
    public const string StartToStart = "ss";
    [DescriptionText("من النهاية إلى النهاية")]
    public const string FinishToFinish = "ff";
    [DescriptionText("من البداية إلى النهاية")]
    public const string StartToFinish = "sf";
}

[NestedLocalTexts(Prefix = "Site.TaskRules.Dependencies.")]
public static class DependencyTexts
{
    public static readonly LocalText Circle = "هذا الربط يجعل المهام تنتظر بعضها في دائرة.";
    public static readonly LocalText OwnTree = "لا تنتظر المهمة مهمة أعلى منها أو إحدى مهامها الفرعية.";
    public static readonly LocalText AlreadyThere = "المهمة تنتظر هذه المهمة من قبل.";
    public static readonly LocalText WrongKind = "نوع الربط غير معروف.";
    public static readonly LocalText WrongLag = "الفاصل بين {0} و{1} يوم عمل.";
    public static readonly LocalText TooMany = "تنتظر المهمة {0} مهمة بحد أقصى.";
    public static readonly LocalText NoSuchDependency = "الربط غير موجود.";
}
