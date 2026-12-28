using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>TM-15.2. The rules of the reader, with their editor, trial and history.</summary>
[PageAuthorize(TaskRulePermissions.Automate)]
public sealed class TaskRulePage(TaskActors actors, ITextLocalizer texts, ISqlConnections connections) : Controller
{
    [HttpGet("~" + TaskRules.Address)]
    public IActionResult Index()
    {
        using var connection = connections.NewFor<TaskRow>();
        return View("~/Modules/Tasks/Automation/AutomationPage.cshtml", TaskPages.ModelFor(connection, actors.Current, texts));
    }
}

[NestedLocalTexts(Prefix = "Site.TaskRulesPage.")]
public static class TaskRulePageTexts
{
    public static readonly LocalText Title = "القواعد التلقائية";
    public static readonly LocalText Help = "تعمل القاعدة بصلاحياتك أنت، داخل النظام فقط، خلال دقيقة من حدوث ما يبدؤها.";
    public static readonly LocalText New = "قاعدة جديدة";
    public static readonly LocalText None = "لا توجد قواعد";
    public static readonly LocalText NoneText = "اكتب قاعدة تعمل بدلًا منك عندما يحدث شيء للمهام، أو ابدأ من مثال جاهز.";
    public static readonly LocalText NotLoaded = "لم تُحمّل القواعد";
    public static readonly LocalText Again = "إعادة المحاولة";
    public static readonly LocalText WhenThen = "عند: {0}. الإجراء: {1}";
    public static readonly LocalText Owner = "بصلاحيات {0}";
    public static readonly LocalText RunsOfWeek = "مرات العمل في 7 أيام: {0}";
    public static readonly LocalText LastRun = "آخر مرة: {0}،";
    public static readonly LocalText Stopped = "أوقفها النظام: {0}";
    public static readonly LocalText SwitchOne = "تشغيل القاعدة: {0}";
    public static readonly LocalText IsOn = "تعمل";
    public static readonly LocalText IsOff = "متوقفة";
    public static readonly LocalText TurnedOn = "تعمل القاعدة الآن";
    public static readonly LocalText TurnedOff = "توقفت القاعدة";
    public static readonly LocalText More = "إجراءات أخرى للقاعدة {0}";
    public static readonly LocalText Edit = "تعديل";
    public static readonly LocalText History = "السجل";
    public static readonly LocalText HistoryOf = "سجل القاعدة: {0}";
    public static readonly LocalText NoRuns = "لم تعمل هذه القاعدة بعد.";
    public static readonly LocalText Older = "عرض الأقدم";
    public static readonly LocalText Remove = "حذف القاعدة";
    public static readonly LocalText RemoveAsk = "حذف القاعدة «{0}»؟";
    public static readonly LocalText RemoveMeaning = "تُحذف القاعدة وسجل عملها. ما فعلته في المهام يبقى.";
    public static readonly LocalText WasRemoved = "حُذفت القاعدة";
    public static readonly LocalText Rule = "القاعدة";
    public static readonly LocalText Name = "اسم القاعدة";
    public static readonly LocalText Template = "البدء من مثال";
    public static readonly LocalText Trigger = "متى تعمل";
    public static readonly LocalText DaysBefore = "قبل الموعد بكم يوم";
    public static readonly LocalText Conditions = "الشروط";
    public static readonly LocalText ConditionsHint = "تعمل القاعدة إذا تحققت كلها. بلا شروط تعمل لكل المهام التي تراها.";
    public static readonly LocalText AddCondition = "إضافة شرط";
    public static readonly LocalText RemoveCondition = "حذف الشرط {0}";
    public static readonly LocalText Field = "ما يُنظر إليه";
    public static readonly LocalText Test = "المقارنة";
    public static readonly LocalText Is = "أحد هذه";
    public static readonly LocalText IsNot = "ليس أحد هذه";
    public static readonly LocalText IsEmpty = "فارغ";
    public static readonly LocalText IsFilled = "ليس فارغًا";
    public static readonly LocalText Values = "القيم";
    public static readonly LocalText TagValues = "الوسوم، بينها فاصلة";
    public static readonly LocalText Project = "المشروع";
    public static readonly LocalText State = "معنى الحالة";
    public static readonly LocalText Priority = "الأولوية";
    public static readonly LocalText Kind = "النوع";
    public static readonly LocalText Category = "التصنيف";
    public static readonly LocalText TaskOwner = "مالك المهمة";
    public static readonly LocalText Assignee = "المسندة إليه";
    public static readonly LocalText Team = "الفريق";
    public static readonly LocalText Tag = "الوسم";
    public static readonly LocalText Actions = "الإجراءات";
    public static readonly LocalText ActionsHint = "تُنفّذ كلها بالترتيب، أو لا يُنفّذ منها شيء.";
    public static readonly LocalText AddAction = "إضافة إجراء";
    public static readonly LocalText RemoveAction = "حذف الإجراء {0}";
    public static readonly LocalText MoveUp = "نقل الإجراء {0} إلى أعلى";
    public static readonly LocalText Action = "الإجراء";
    public static readonly LocalText Person = "الشخص";
    public static readonly LocalText People = "الأشخاص";
    public static readonly LocalText DueIn = "بعد كم يوم من تنفيذ القاعدة";
    public static readonly LocalText TaskTitle = "عنوان المهمة";
    public static readonly LocalText Comment = "نص التعليق";
    public static readonly LocalText Notice = "نص الإشعار";
    public static readonly LocalText Note = "ما المطلوب الموافقة عليه";
    public static readonly LocalText TextHint = "‏{0} عنوان المهمة، و{1} رقمها.";
    public static readonly LocalText InOrder = "واحدًا بعد الآخر";
    public static readonly LocalText TurnOn = "تشغيل القاعدة";
    public static readonly LocalText TurnOnHint = "تعمل لما يحدث من الآن، وليس لما مضى.";
    public static readonly LocalText Trial = "تجربة";
    public static readonly LocalText TrialHint = "تجرّب القاعدة على مهمة دون أن يتغير شيء.";
    public static readonly LocalText TrialTask = "المهمة";
    public static readonly LocalText Try = "تجربة القاعدة";
    public static readonly LocalText TaskNeeded = "اختر مهمة للتجربة.";
    public static readonly LocalText Holds = "الشروط متحققة لهذه المهمة";
    public static readonly LocalText HoldsNot = "الشروط غير متحققة لهذه المهمة، فلن تعمل القاعدة عليها";
    public static readonly LocalText Works = "ينجح";
    public static readonly LocalText Fails = "يُرفض";
    public static readonly LocalText Save = "حفظ";
    public static readonly LocalText Saved = "حُفظت القاعدة";
    public static readonly LocalText NotSaved = "لم تُحفظ القاعدة";
    public static readonly LocalText Acted = "عملت قاعدة تلقائية";
}
