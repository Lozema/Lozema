namespace Lozema.Admin.Tasks;

/// <summary>The words of a person's own reminders on a task.</summary>
[NestedLocalTexts(Prefix = "Site.TaskReminders.")]
public static class TaskReminderPageTexts
{
    public static readonly LocalText Title = "تذكيراتي";
    public static readonly LocalText Mine = "تصلك وحدك، ولا يراها غيرك.";
    public static readonly LocalText Muted = "إشعارات هذه المهمة متوقفة";
    public static readonly LocalText MutedText = "تصلك تذكيراتك هنا على أي حال.";
    public static readonly LocalText None = "لا توجد تذكيرات";
    public static readonly LocalText RemindIn = "ذكّرني بعد:";
    public static readonly LocalText Hour = "ساعة";
    public static readonly LocalText ThreeHours = "3 ساعات";
    public static readonly LocalText Day = "يوم";
    public static readonly LocalText Week = "أسبوع";
    public static readonly LocalText When = "متى";
    public static readonly LocalText AtMoment = "في وقت محدد";
    public static readonly LocalText Before = "قبل الموعد";
    public static readonly LocalText After = "بعد الموعد";
    public static readonly LocalText Moment = "اليوم والساعة";
    public static readonly LocalText Repeat = "يتكرر كل (أيام)";
    public static readonly LocalText RepeatHint = "اتركه فارغًا لتذكير واحد.";
    public static readonly LocalText Amount = "المدة";
    public static readonly LocalText Unit = "الوحدة";
    public static readonly LocalText Minutes = "دقائق";
    public static readonly LocalText Hours = "ساعات";
    public static readonly LocalText Days = "أيام";
    public static readonly LocalText Add = "إضافة تذكير";
    public static readonly LocalText Added = "أُضيف التذكير";
    public static readonly LocalText Removed = "حُذف التذكير";
    public static readonly LocalText Remove = "حذف التذكير: {0}";
    public static readonly LocalText MomentNeeded = "اختر اليوم والساعة.";
    public static readonly LocalText AmountNeeded = "اكتب المدة.";
    public static readonly LocalText EveryDays = "يتكرر كل {0} أيام";
    public static readonly LocalText NoDue = "لا موعد لهذه المهمة، فلن يصل هذا التذكير حتى يُحدد.";
    public static readonly LocalText OnTime = "عند الموعد";
    public static readonly LocalText BeforeDue = "قبل الموعد: {0}";
    public static readonly LocalText AfterDue = "بعد الموعد: {0}";
    public static readonly LocalText NotLoaded = "لم تُحمّل التذكيرات";
    public static readonly LocalText Again = "إعادة المحاولة";
}
