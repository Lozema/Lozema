namespace Lozema.Admin.Tasks;

/// <summary>A report counts only what its reader sees. The right decides who opens the reports at all.</summary>
[NestedPermissionKeys, DisplayText("إدارة المهام")]
public static class TaskReportPermissions
{
    [DescriptionText("فتح تقارير المهام"), ImplicitPermission(TaskPermissions.View)]
    public const string View = "Tasks:Reports";
}

/// <summary>The names and formulas of the reports. They reach a page with the report itself.</summary>
[NestedLocalTexts(Prefix = "Site.TaskReports.")]
public static class TaskReportTexts
{
    public static readonly LocalText NoSuchReport = "التقرير غير موجود.";
    public static readonly LocalText ProjectNeeded = "اختر المشروع أولًا.";

    public static readonly LocalText Completion = "معدل إنجاز المهام";
    public static readonly LocalText CompletionFormula = "المهام المضافة في الفترة ما عدا الملغاة. المعدل = المكتمل منها الآن ÷ كلها × 100.";
    public static readonly LocalText OnTime = "المهام المكتملة في موعدها";
    public static readonly LocalText OnTimeFormula = "المهام التي اكتملت في الفترة. في موعدها: اكتملت في يوم استحقاقها أو قبله، أو قبل ساعته إن كانت له ساعة. النسبة = المكتملة في موعدها ÷ المكتملة التي لها موعد × 100.";
    public static readonly LocalText Overdue = "المهام المتأخرة";
    public static readonly LocalText OverdueFormula = "المهام المفتوحة التي مضى موعدها الآن. أيام التأخر = اليوم − يوم الاستحقاق.";
    public static readonly LocalText Duration = "متوسط وقت الإنجاز";
    public static readonly LocalText DurationFormula = "للمهام التي اكتملت في الفترة: من بداية يوم البدء المخطط، أو من إضافة المهمة إن لم يكن لها يوم بدء، حتى اكتمالها. الوسيط: نصف المهام احتاج وقتًا أقل منه.";
    public static readonly LocalText Cycle = "زمن التنفيذ";
    public static readonly LocalText CycleFormula = "للمهام التي اكتملت في الفترة: من أول مرة صارت فيها قيد التنفيذ حتى آخر اكتمال. مهمة لم تكن قيد التنفيذ قط لا تدخل في المتوسط ولا في الوسيط.";
    public static readonly LocalText Lead = "الزمن الكلي";
    public static readonly LocalText LeadFormula = "للمهام التي اكتملت في الفترة: من إضافة المهمة حتى آخر اكتمال.";
    public static readonly LocalText RecordedTime = "الوقت المسجل على المهام";
    public static readonly LocalText RecordedTimeFormula = "الساعات التي سجلها الجميع في أيام الفترة على المهام التي تراها، والقابل للفوترة منها، والمعتمد منها. لا يذكر التقرير صاحب الساعات.";
    public static readonly LocalText Estimates = "الوقت المقدر والوقت المسجل";
    public static readonly LocalText EstimatesFormula = "للمهام التي اكتملت في الفترة ولها تقدير وساعات مسجلة: مجموع التقدير ومجموع كل ما سُجل عليها. النسبة = المسجل ÷ المقدر × 100. أكثر من 100% يعني أن العمل احتاج وقتًا أطول من تقديره. الأعداد لا تقيس أداء أحد.";
    public static readonly LocalText Workload = "توزيع العمل";
    public static readonly LocalText WorkloadFormula = "المهام المفتوحة الآن لدى المسؤول الأول عن كل منها، ومجموع وقتها المقدر. الترتيب بالاسم. الأعداد لا تقيس أداء أحد.";
    public static readonly LocalText PerProject = "المهام حسب المشروع";
    public static readonly LocalText PerProjectFormula = "مهام كل مشروع الآن، ما عدا الملغاة والمؤرشفة.";
    public static readonly LocalText PerTeam = "المهام حسب الفريق";
    public static readonly LocalText PerTeamFormula = "مهام كل فريق الآن، ما عدا الملغاة والمؤرشفة.";
    public static readonly LocalText BlockedTime = "مدة توقف المهام";
    public static readonly LocalText BlockedTimeFormula = "الساعات داخل الفترة التي كانت فيها المهمة في حالة معناها \"متوقفة\"، حتى الآن إن كانت ما زالت متوقفة. المتوسط = مجموع الساعات ÷ عدد هذه المهام.";
    public static readonly LocalText Reopened = "المهام المعاد فتحها";
    public static readonly LocalText ReopenedFormula = "المهام التي انتقلت في الفترة من مكتملة أو ملغاة إلى حالة مفتوحة، وعدد مرات ذلك.";
    public static readonly LocalText ApprovalTime = "مدة الموافقات";
    public static readonly LocalText ApprovalTimeFormula = "طلبات الموافقة على المهام التي أُجيب عنها في الفترة، بالموافقة أو الرفض أو طلب تعديل: من الطلب حتى الإجابة الأخيرة. المتوسط = مجموع الساعات ÷ عدد الطلبات. الطلبات المسحوبة لا تدخل فيها.";
    public static readonly LocalText ProjectProgress = "تقدم المشاريع";
    public static readonly LocalText ProjectProgressFormula = "نسبة المكتمل = المهام المكتملة ÷ كل مهام المشروع ما عدا الملغاة والمؤرشفة × 100. وبجانبها ما كتبه مدير المشروع إن كان التقدم يُكتب يدويًا.";
    public static readonly LocalText Burndown = "المتبقي من المشروع";
    public static readonly LocalText BurndownFormula = "المهام التي كانت مفتوحة في نهاية كل يوم أو أسبوع أو شهر، ومجموع وقتها المقدر كما هو الآن.";
    public static readonly LocalText Burnup = "المنجز من المشروع";
    public static readonly LocalText BurnupFormula = "المهام المكتملة في نهاية كل يوم أو أسبوع أو شهر، وبجانبها نطاق المشروع: المكتملة والمفتوحة معًا، بلا الملغاة.";

    public static readonly LocalText Created = "أُضيفت";
    public static readonly LocalText Completed = "اكتملت";
    public static readonly LocalText CompletionRate = "معدل الإنجاز";
    public static readonly LocalText WithDueDay = "لها موعد";
    public static readonly LocalText InTime = "في موعدها";
    public static readonly LocalText Late = "بعد موعدها";
    public static readonly LocalText InTimeRate = "نسبة الالتزام بالموعد";
    public static readonly LocalText OverdueTasks = "متأخرة";
    public static readonly LocalText AverageDaysLate = "متوسط أيام التأخر";
    public static readonly LocalText MostDaysLate = "أطول تأخر بالأيام";
    public static readonly LocalText AverageTime = "المتوسط";
    public static readonly LocalText MedianTime = "الوسيط";
    public static readonly LocalText WithBeginning = "كانت قيد التنفيذ";
    public static readonly LocalText OpenTasks = "مفتوحة";
    public static readonly LocalText Estimated = "الوقت المقدر";
    public static readonly LocalText TasksWithTime = "مهام عليها ساعات";
    public static readonly LocalText Recorded = "الوقت المسجل";
    public static readonly LocalText Billable = "قابل للفوترة";
    public static readonly LocalText Approved = "معتمد";
    public static readonly LocalText WithBoth = "لها تقدير وساعات";
    public static readonly LocalText OverEstimate = "زادت على التقدير";
    public static readonly LocalText RecordedShare = "المسجل من المقدر";
    public static readonly LocalText WithoutEstimate = "بلا تقدير";
    public static readonly LocalText AllTasks = "كل المهام";
    public static readonly LocalText BlockedTasks = "توقفت";
    public static readonly LocalText StillBlocked = "ما زالت متوقفة";
    public static readonly LocalText BlockedTotal = "مجموع التوقف";
    public static readonly LocalText BlockedAverage = "متوسط التوقف";
    public static readonly LocalText ReopenedTasks = "أُعيد فتحها";
    public static readonly LocalText StillOpen = "ما زالت مفتوحة";
    public static readonly LocalText TimesReopened = "عدد المرات";
    public static readonly LocalText AnsweredTasks = "مهام أُجيب عنها";
    public static readonly LocalText Answers = "عدد الطلبات";
    public static readonly LocalText SentBack = "رُفضت أو أُعيدت";
    public static readonly LocalText LongestAnswer = "أطول مدة";
    public static readonly LocalText DoneShare = "نسبة المكتمل";
    public static readonly LocalText WrittenProgress = "التقدم المكتوب";
    public static readonly LocalText LeftTasks = "مهام متبقية";
    public static readonly LocalText LeftEstimate = "الوقت المقدر المتبقي";
    public static readonly LocalText Scope = "نطاق المشروع";

    public static readonly LocalText ByTime = "الوقت";
    public static readonly LocalText ByProject = "المشروع";
    public static readonly LocalText ByTeam = "الفريق";
    public static readonly LocalText ByPriority = "الأولوية";
    public static readonly LocalText ByStatus = "الحالة";
    public static readonly LocalText ByAssignee = "المسؤول";
    public static readonly LocalText AllRows = "الكل";
}
