namespace Lozema.Admin.Tasks;

/// <summary>The words of the parts of the dashboard that show tasks.</summary>
[NestedLocalTexts(Prefix = "Site.TaskDashboard.")]
public static class TaskDashboardTexts
{
    public static readonly LocalText Today = "مهامي اليوم";
    public static readonly LocalText TodayEmpty = "لا شيء مستحق عليك اليوم.";
    public static readonly LocalText Mine = "مهامي";
    public static readonly LocalText Overdue = "المهام المتأخرة";
    public static readonly LocalText OverdueEmpty = "لا توجد مهام متأخرة.";
    public static readonly LocalText Upcoming = "مواعيد الأيام السبعة القادمة";
    public static readonly LocalText UpcomingEmpty = "لا مواعيد في الأيام السبعة القادمة.";
    public static readonly LocalText Blocked = "المهام المتوقفة";
    public static readonly LocalText BlockedEmpty = "لا توجد مهام متوقفة.";
    public static readonly LocalText Done = "المهام المكتملة حديثًا";
    public static readonly LocalText DoneEmpty = "لم تكتمل أي مهمة بعد.";
    public static readonly LocalText Awaiting = "بانتظار موافقتك";
    public static readonly LocalText AwaitingEmpty = "لا شيء ينتظر موافقتك.";
    public static readonly LocalText AskedBy = "طلبها {0}";
    public static readonly LocalText InPlaceOf = "نيابةً عن {0}";
    public static readonly LocalText ByPriority = "المهام المفتوحة حسب الأولوية";
    public static readonly LocalText ByStatus = "المهام حسب الحالة";
    public static readonly LocalText ByProject = "المهام المفتوحة حسب المشروع";
    public static readonly LocalText Workload = "توزيع العمل المفتوح";
    public static readonly LocalText Progress = "تقدّم المشاريع";
    public static readonly LocalText AllProjects = "كل المشاريع";
    public static readonly LocalText Trend = "المهام المكتملة عبر الفترة";
    public static readonly LocalText AllReports = "تقارير المهام";
    public static readonly LocalText TrendEmpty = "لم تكتمل أي مهمة في هذه الفترة.";
    public static readonly LocalText Time = "الوقت المقدر والوقت المسجل";
    public static readonly LocalText TimeEmpty = "لم تكتمل في هذه الفترة مهمة لها تقدير وساعات.";
    public static readonly LocalText Day = "اليوم";
    public static readonly LocalText NoTasks = "لا توجد مهام.";
    public static readonly LocalText NoProjects = "لا توجد مشاريع مفتوحة.";
    public static readonly LocalText DoneOf = "اكتمل {0} من {1}";
    public static readonly LocalText Show = "عرض";
    public static readonly LocalText ShowOf = "عرض: {0}";
    public static readonly LocalText ShowAll = "عرض الكل ({0})";
}
