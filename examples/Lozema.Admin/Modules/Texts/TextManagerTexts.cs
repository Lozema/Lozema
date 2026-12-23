namespace Lozema.Admin.Texts;

[NestedPermissionKeys, DisplayText("النصوص")]
public static class TextPermissions
{
    [DescriptionText("تعديل نصوص الواجهة")]
    public const string Translate = "Texts:Translate";
}

[NestedLocalTexts(Prefix = "Site.Texts.")]
public static class TextManagerTexts
{
    public static readonly LocalText NoSuchText = "هذا النص غير موجود في التطبيق.";
    public static readonly LocalText TooLong = "النص أطول من {0} حرف.";
    public static readonly LocalText Placeholders = "يجب أن يحتوي النص على هذه الرموز كما هي: {0}";
    public static readonly LocalText NoPlaceholders = "لا يستخدم هذا النص رموزًا بين قوسين معقوفين.";
    public static readonly LocalText NoHtml = "لا يمكن كتابة وسوم HTML في النص.";
}
