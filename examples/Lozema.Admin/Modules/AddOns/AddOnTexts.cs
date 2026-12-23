using Lozema.Modules.Hosting;

namespace Lozema.Admin.AddOns;

/// <summary>The words of the page. It reads them as <c>Site.AddOns.*</c>.</summary>
[NestedLocalTexts(Prefix = "Site.AddOns.")]
public static class AddOnTexts
{
    public static readonly LocalText Title = "الوحدات الإضافية";
    public static readonly LocalText Help = "وحدات تضيف صفحات ومزايا إلى التطبيق. يعمل التطبيق كاملًا بدونها.";
    public static readonly LocalText Trust = "الوحدة المثبتة تعمل داخل التطبيق وتستطيع كل ما يستطيعه";
    public static readonly LocalText TrustHelp = "لا تثبّت إلا ما تثق بناشره. لا يقبل الخادم إلا الحزم الموقّعة من ناشر مسجل في إعداداته.";
    public static readonly LocalText UnsignedHelp = "هذا الخادم يقبل حزمًا بلا توقيع. هذا الإعداد للتطوير فقط.";
    public static readonly LocalText SwitchedOff = "الوحدات متوقفة في إعدادات هذا الخادم";
    public static readonly LocalText Upload = "إضافة حزمة";
    public static readonly LocalText UploadHelp = "ملف ينتهي بـ ‎.lzmod. تراجعه هنا قبل التثبيت، ولا يعمل منه شيء قبل ذلك.";
    public static readonly LocalText UploadFailed = "تعذر إرسال الحزمة. أعد المحاولة.";
    public static readonly LocalText Waiting = "حزم لم تُثبّت";
    public static readonly LocalText Installed = "الوحدات المثبتة";
    public static readonly LocalText None = "لا توجد وحدات مثبتة";
    public static readonly LocalText NoneHelp = "أضف حزمة لتراجعها ثم تثبتها.";
    public static readonly LocalText Version = "الإصدار";
    public static readonly LocalText Publisher = "الناشر";
    public static readonly LocalText SignedBy = "التوقيع";
    public static readonly LocalText NotSigned = "بلا توقيع";
    public static readonly LocalText License = "الترخيص";
    public static readonly LocalText Homepage = "الموقع";
    public static readonly LocalText InstalledDate = "تاريخ التثبيت";
    public static readonly LocalText Core = "إصدارات Lozema المناسبة";
    public static readonly LocalText Dependencies = "تحتاج إلى";
    public static readonly LocalText Rights = "الصلاحيات التي تضيفها";
    public static readonly LocalText NoRights = "لا تضيف صلاحيات";
    public static readonly LocalText On = "تعمل";
    public static readonly LocalText Off = "متوقفة";
    public static readonly LocalText Broken = "لا تعمل";
    public static readonly LocalText CannotInstall = "لا يمكن تثبيتها الآن";
    public static readonly LocalText Open = "فتح";
    public static readonly LocalText Install = "تثبيت";
    public static readonly LocalText Discard = "حذف الحزمة";
    public static readonly LocalText TurnOn = "تشغيل";
    public static readonly LocalText TurnOff = "إيقاف";
    public static readonly LocalText Remove = "إزالة";
    public static readonly LocalText InstallAsk = "تثبيت {0}؟";
    public static readonly LocalText InstallHelp = "تُنشأ جداولها وتبقى متوقفة حتى تشغّلها. ثم امنح صلاحياتها لمن يحتاجها من صفحة الأدوار.";
    public static readonly LocalText RemoveAsk = "إزالة {0}؟";
    public static readonly LocalText RemoveHelp = "تُحذف الوحدة وصلاحياتها الممنوحة. تبقى جداولها وتعود إليها إن ثبّتها مرة أخرى.";
    public static readonly LocalText Erase = "حذف بياناتها أيضًا";
    public static readonly LocalText EraseHelp = "تُحذف جداولها وإعداداتها نهائيًا. لا يعيدها إلا نسخة احتياطية.";
    public static readonly LocalText RemoveAndErase = "إزالة وحذف البيانات";
    public static readonly LocalText InstalledNow = "ثُبّتت {0}. شغّلها لتظهر صفحاتها.";
    public static readonly LocalText TurnedOn = "تعمل {0} الآن.";
    public static readonly LocalText TurnedOff = "توقفت {0}.";
    public static readonly LocalText Removed = "أُزيلت {0}.";
    public static readonly LocalText ReadFailed = "تعذرت قراءة الوحدات";
    public static readonly LocalText Again = "إعادة المحاولة";

    /// <summary>In place of a page or a part of a module, and for an action that failed. What went wrong is in the log.</summary>
    public static readonly LocalText Failed = "حدث خطأ في هذه الوحدة. أعد المحاولة، وإن تكرر فأخبر مدير النظام.";
    public static readonly LocalText NotAllowed = "ليس لديك صلاحية لهذا الإجراء.";
}

/// <summary>Why something cannot be done, one text for each name in <see cref="ModuleObstacles"/>. A test finds a missing one.</summary>
[NestedLocalTexts(Prefix = "Site.AddOnObstacles.")]
public static class AddOnObstacleTexts
{
    public static readonly LocalText BadPackage = "الحزمة غير صالحة: {0}";
    public static readonly LocalText NotSigned = "الحزمة بلا توقيع.";
    public static readonly LocalText UnknownPublisher = "الموقّع غير مسجل في إعدادات هذا الخادم، أو أن التوقيع لا يطابق المحتوى. المفتاح: {0}";
    public static readonly LocalText OtherContent = "توجد حزمة أخرى بالمعرّف والإصدار نفسيهما ومحتوى مختلف.";
    public static readonly LocalText Core = "تحتاج إلى Lozema {0}، وهذا الإصدار {1}.";
    public static readonly LocalText MissingDependency = "تحتاج إلى الوحدة {0} بالإصدار {1}، وهي غير مثبتة.";
    public static readonly LocalText DependencyVersion = "تحتاج إلى الوحدة {0} بالإصدار {1}، والمثبت {2}.";
    public static readonly LocalText InactiveDependency = "تحتاج إلى الوحدة {0}، وهي متوقفة.";
    public static readonly LocalText NeededBy = "تحتاج إليها الوحدة {0}.";
    public static readonly LocalText NeededInOtherVersion = "لا تعمل الوحدة {0} إلا مع الإصدار {1} منها.";
    public static readonly LocalText Circle = "وحدات يحتاج بعضها إلى بعض في دائرة: {0}";
    public static readonly LocalText NotFound = "لا توجد وحدة أو حزمة بهذا الاسم.";
    public static readonly LocalText InstalledAlready = "هذه الوحدة مثبتة.";
    public static readonly LocalText StillActive = "أوقف الوحدة أولًا.";
    public static readonly LocalText Migration = "تعذر تغيير جداولها، ولم يتغير شيء: {0}";
    public static readonly LocalText OtherTables = "جداولها الموجودة من إصدار أحدث أو من حزمة مختلفة.";
    public static readonly LocalText DoesNotStart = "لا تبدأ الوحدة: {0}";
    public static readonly LocalText SwitchedOff = "الوحدات متوقفة في إعدادات هذا الخادم.";

    public static string Of(ModuleRefusalException refusal, ITextLocalizer texts)
    {
        ArgumentNullException.ThrowIfNull(refusal);
        ArgumentNullException.ThrowIfNull(texts);
        // Empty ones behind them, because a text may name more places than the refusal has values.
        object[] values = refusal.Code is ModuleObstacles.BadPackage ? [string.Join(" ", refusal.Values), "", ""] : [.. refusal.Values, "", "", ""];
        return texts.TryGet("Site.AddOnObstacles." + refusal.Code) is { } text ? string.Format(CultureInfo.InvariantCulture, text, values) : refusal.Message;
    }
}
