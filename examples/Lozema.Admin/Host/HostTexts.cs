namespace Lozema.Admin.Host;

/// <summary>Arabic is written here, English in texts/resources/site.texts.en.json. A missing English text shows the Arabic one.</summary>
[NestedLocalTexts(Prefix = "Site.Host.")]
public static class HostTexts
{
    public static readonly LocalText Home = "الرئيسية";
    public static readonly LocalText Running = "الخادم يعمل";
    public static readonly LocalText SignedInAs = "سجلت الدخول باسم:";
}
