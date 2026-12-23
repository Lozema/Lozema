using Serenity.Web;

namespace Lozema.Admin.Host;

/// <summary>
/// The texts that go to the browser. Every page loads them, so the groups that only the server writes stay out. A group belongs on
/// this list as long as no script names it; a test compares both. The framework has no setting for it, because it always adds its
/// own choice to the package "Site", so this stands where it asks which texts a person may see. The answer is the same for everyone.
/// </summary>
public sealed class PageTexts : ILocalTextPermissionFilter
{
    public static readonly IReadOnlyList<string> OnlyOnTheServer =
    [
        "Access", "Account", "AddOnObstacles", "AuditActions", "AuditFields", "Company", "Mail", "Modules", "NoticeKinds", "Notices",
        "SecondFactor", "SystemSettings", "UsageReport",
    ];

    private static readonly HashSet<string> Left = new(OnlyOnTheServer, StringComparer.OrdinalIgnoreCase);

    public string GetCacheSuffix() => "";

    public Func<string, bool> GetKeyFilter() => key =>
        key.Split('.', 3) is not [var part, var group, _] || !part.Equals("Site", StringComparison.OrdinalIgnoreCase) || !Left.Contains(group);
}
