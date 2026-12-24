namespace Lozema.Admin.Tasks;

/// <summary>The words of the choice of what happens with open subtasks.</summary>
[NestedLocalTexts(Prefix = "Site.SubtaskRule.")]
public static class SubtaskRuleTexts
{
    public static readonly LocalText Title = "قاعدة المهام الفرعية";
    public static readonly LocalText Question = "عند إكمال مهمة لها مهام فرعية مفتوحة";
    public static readonly LocalText Company = "كما في إعدادات المنشأة";
    public static readonly LocalText CompanyNow = "القاعدة الآن: {0}";
    public static readonly LocalText Allow = "تكتمل المهمة";
    public static readonly LocalText AllowHint = "تبقى المهام الفرعية مفتوحة.";
    public static readonly LocalText Warn = "تكتمل المهمة بعد تنبيه";
    public static readonly LocalText WarnHint = "تذكر الصفحة عدد المهام المفتوحة وتسأل أولًا.";
    public static readonly LocalText Refuse = "لا تكتمل المهمة";
    public static readonly LocalText RefuseHint = "تكتمل المهام الفرعية أو تُلغى أولًا. يسري هذا أيضًا على القواعد الآلية والتعديل الجماعي.";
    public static readonly LocalText Saved = "حُفظت القاعدة.";
    public static readonly LocalText NoRight = "ليس لك تغيير هذه القاعدة.";
    public static readonly LocalText AskOne = "إكمال المهمة قبل مهامها الفرعية؟";
    public static readonly LocalText AskMany = "إكمال هذه المهام قبل مهامها الفرعية؟";
    public static readonly LocalText OpenOne = "تبقى مهام فرعية مفتوحة، عددها: {0}.";
    public static readonly LocalText OpenMany = "مهام لها مهام فرعية مفتوحة: {0}. وعدد المهام الفرعية المفتوحة: {1}.";
    public static readonly LocalText Complete = "إكمال";
}
