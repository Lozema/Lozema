namespace Lozema.Admin.Tasks;

/// <summary>The words of the subtasks on the page of a task.</summary>
[NestedLocalTexts(Prefix = "Site.TaskSubtasks.")]
public static class SubtaskPageTexts
{
    public static readonly LocalText Title = "المهام الفرعية";
    public static readonly LocalText DoneOf = "المكتملة: {0} من {1}";
    public static readonly LocalText AddTo = "مهمة فرعية جديدة";
    public static readonly LocalText AddUnder = "مهمة فرعية جديدة ضمن «{0}»";
    public static readonly LocalText AddHere = "إضافة مهمة ضمنها";
    public static readonly LocalText Added = "أُضيفت المهمة الفرعية";
    public static readonly LocalText Nothing = "لا مهام فرعية";
    public static readonly LocalText NothingText = "قسّم العمل إلى خطوات، لكل منها شخص وموعد.";
    public static readonly LocalText NothingToSee = "لا توجد مهام فرعية يمكنك رؤيتها.";
    public static readonly LocalText Expand = "إظهار ما ضمن: {0}";
    public static readonly LocalText Collapse = "إخفاء ما ضمن: {0}";
    public static readonly LocalText Level = "المستوى {0}";
    public static readonly LocalText Under = "نقل إلى ضمن «{0}»";
    public static readonly LocalText Out = "نقل إلى المستوى الأعلى";
    public static readonly LocalText Free = "جعلها مهمة مستقلة";
    public static readonly LocalText Freed = "أصبحت «{0}» مهمة مستقلة";
    public static readonly LocalText ChooseExisting = "إضافة مهمة موجودة";
    public static readonly LocalText ChooseTasks = "اختيار مهام لتصبح فرعية";
    public static readonly LocalText IsThis = "هي هذه المهمة";
    public static readonly LocalText IsHere = "موجودة هنا";
    public static readonly LocalText MayNot = "لا يمكنك تعديلها";
    public static readonly LocalText IsCut = "تظهر أول {0} مهمة فقط.";
    public static readonly LocalText WentUp = "«{0}» قبل «{1}»";
    public static readonly LocalText WentDown = "«{0}» بعد «{1}»";
}
