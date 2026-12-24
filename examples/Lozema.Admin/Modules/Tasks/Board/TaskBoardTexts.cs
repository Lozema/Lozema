namespace Lozema.Admin.Tasks;

/// <summary>The words of the board.</summary>
[NestedLocalTexts(Prefix = "Site.TaskBoard.")]
public static class TaskBoardTexts
{
    public static readonly LocalText Title = "لوحة المهام";
    public static readonly LocalText ColumnsBy = "الأعمدة: {0}";
    public static readonly LocalText Lanes = "الصفوف";
    public static readonly LocalText LanesBy = "الصفوف: {0}";
    public static readonly LocalText NoLanes = "بلا صفوف";
    public static readonly LocalText InLane = "{0}، {1}";
    public static readonly LocalText CellName = "{0}: {1} من البطاقات";
    public static readonly LocalText Cards = "البطاقات: {0}";
    public static readonly LocalText Fold = "طي {0}";
    public static readonly LocalText Unfold = "فتح {0}";
    public static readonly LocalText ColumnMenu = "خيارات {0}";
    public static readonly LocalText HideColumn = "إخفاء العمود";
    public static readonly LocalText Add = "إضافة بطاقة";
    public static readonly LocalText AddTo = "إضافة بطاقة إلى {0}";
    public static readonly LocalText AddHint = "عنوان المهمة ثم Enter";
    public static readonly LocalText AddedElsewhere = "أُضيفت \"{0}\"، لكن التصفية الحالية لا تعرضها.";
    public static readonly LocalText More = "عرض المزيد ({0})";
    public static readonly LocalText MoveTo = "نقل إلى";
    public static readonly LocalText MoveToLane = "نقل إلى صف";
    public static readonly LocalText Up = "أعلى";
    public static readonly LocalText Down = "أسفل";
    public static readonly LocalText Rename = "تعديل العنوان";
    public static readonly LocalText CardMoved = "انتقلت \"{0}\" إلى {1}، الموضع {2} من {3}";
    public static readonly LocalText NoColumn = "لا يوجد عمود تنتقل إليه المهمة في هذا الاتجاه.";
    public static readonly LocalText NotMoved = "لم تتغير \"{0}\". {1}";
    public static readonly LocalText NoStep = "سير العمل لا يسمح بهذه النقلة من الحالة الحالية.";
    public static readonly LocalText OtherProject = "لنقلها إلى مشروع آخر، افتح المهمة وغيّر مشروعها.";
    public static readonly LocalText ChangedMeanwhile = "غيّرها شخص آخر قبلك، وتعرض اللوحة الآن آخر حالة لها.";
    public static readonly LocalText Limit = "{0} من {1} كحد أقصى";
    public static readonly LocalText AtLimit = "بلغ العمود حده: {0} من {1}";
    public static readonly LocalText OverLimit = "تجاوز العمود حده: {0} من {1}";
    public static readonly LocalText SetLimit = "تحديد الحد الأقصى";
    public static readonly LocalText LimitTitle = "الحد الأقصى لعمود {0}";
    public static readonly LocalText LimitMost = "أكبر عدد من البطاقات";
    public static readonly LocalText LimitHint = "اتركه فارغًا لإلغاء الحد. لا تُحسب المهام الخاصة.";
    public static readonly LocalText LimitRefuses = "منع إضافة بطاقات بعد بلوغ الحد";
    public static readonly LocalText LimitRefusesHint = "من دونه ينبّه العمود فقط.";
    public static readonly LocalText Settings = "إعدادات اللوحة";
    public static readonly LocalText CardSize = "حجم البطاقات";
    public static readonly LocalText Detailed = "مفصّلة";
    public static readonly LocalText Compact = "مختصرة";
    public static readonly LocalText OnCard = "ما يظهر على البطاقة";
    public static readonly LocalText ShownColumns = "الأعمدة الظاهرة";
    public static readonly LocalText Finished = "المهام المنتهية";
    public static readonly LocalText Days = "آخر {0} يومًا";
    public static readonly LocalText AllFinished = "كلها";
    public static readonly LocalText Blocked = "عالقة";
    public static readonly LocalText Assignee = "المسؤول";
    public static readonly LocalText Estimate = "الوقت المقدّر";
    public static readonly LocalText Hours = "{0} ساعة";
    public static readonly LocalText LeftOut = "أعمدة أو صفوف لا تتسع لها اللوحة: {0}";
    public static readonly LocalText LeftOutText = "ضيّق البحث لعرضها.";
}
