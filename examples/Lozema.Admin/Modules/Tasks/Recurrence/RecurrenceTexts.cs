namespace Lozema.Admin.Tasks;

[NestedLocalTexts(Prefix = "Site.TaskRules.Recurrence.")]
public static class RecurrenceTexts
{
    public static readonly LocalText DueNeeded = "اختر تاريخ الاستحقاق أولًا، فمنه يبدأ التكرار.";
    public static readonly LocalText WrongRule = "قاعدة التكرار غير مقبولة.";
    public static readonly LocalText NoSeries = "هذه المهمة لا تتكرر.";
    public static readonly LocalText DatesByRule = "تواريخ المهام المتكررة تتبع القاعدة. غيّر القاعدة، أو غيّر هذه المهمة وحدها.";
    public static readonly LocalText NotPlanned = "لا توجد مهمة مخططة في هذا اليوم.";
    public static readonly LocalText NoCancelled = "لا توجد حالة إلغاء في سير عمل هذه المهمة.";
    public static readonly LocalText WrongScope = "اختر هذه المهمة أو التالية أو الكل.";
    public static readonly LocalText WrongAhead = "تُنشأ المهمة قبل موعدها بـ {0} يومًا بحد أقصى.";
    public static readonly LocalText JobName = "المهام المتكررة";
    public static readonly LocalText JobAbout = "ينشئ المهام التالية من المهام التي تتكرر.";
    public static readonly LocalText JobResult = "مهام جديدة: {0}";
}
