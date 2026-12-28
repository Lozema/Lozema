using Lozema.AspNetCore.Culture;
using Serenity.Web;

namespace Lozema.Admin.Host;

/// <summary>
/// The texts that go to the browser. Every page loads them, so the groups that only the server writes stay out. A group belongs on
/// this list as long as no script names it; a test compares both. The framework has no setting for it, because it always adds its
/// own choice to the package "Site", so this stands where it asks which texts a person may see. The rights in "LocalTextPermissions"
/// are asked as well: without them everybody would read the names of all tables, fields and rights before signing in.
/// The texts of the tasks are a package of their own, because most pages show no task: a page that does writes
/// <c>@Html.LocalTextScript(PageTexts.Tasks)</c>. The part <c>_RecordTasks.cshtml</c>, the list and the board bring only the texts of
/// their own, and the others when a task is opened: <c>data-texts</c> says where they are.
/// </summary>
public sealed class PageTexts(LocalTextPermissionFilter rights) : ILocalTextPermissionFilter
{
    public static readonly IReadOnlyList<string> OnlyOnTheServer =
    [
        "Access", "Account", "AddOnObstacles", "ApprovalRules", "AuditActions", "AuditFields", "Company", "Library", "Mail", "Modules", "NoticeKinds", "Notices", "ProjectRules",
        "SecondFactor", "SystemSettings", "TaskApprovalRules", "TaskAutomation", "TaskCommentRules", "TaskFieldRules", "TaskNoticeKinds", "TaskNoticeRules",
        "TaskQuick", "TaskReports", "TaskRuleTemplates", "TaskRules", "TaskSearch", "TaskSettingRules", "TaskViews", "TemplateRules", "UsageReport",
    ];

    /// <summary>The package with the texts of <see cref="OnlyForTasks"/>.</summary>
    public const string Tasks = "Tasks";

    /// <summary>The groups that only the scripts of tasks and approvals name. The same test compares them.</summary>
    public static readonly IReadOnlyList<string> OnlyForTasks =
    [
        "Approvals", "OwnFieldPage", "ProjectPage", "RecordTasks", "SubtaskRule", "TaskBoard", "TaskCalendar", "TaskChecklists", "TaskComments", "TaskCompany", "TaskDependencies", "TaskFiles", "TaskList",
        "TaskNotices", "TaskOverview", "TaskPage", "TaskRecurrence", "TaskReminders", "TaskReportPage", "TaskRulesPage", "TaskSettingPage", "TaskSubtasks", "TaskTime", "TaskTimeline", "TaskWorkload", "Tasks",
        "TeamPage", "TemplatePage", "WorkDaysForm",
    ];

    /// <summary>The package of the tasks on the page of another record: only what their list says.</summary>
    public const string TasksOfRecord = "TasksOfRecord";
    public static readonly IReadOnlyList<string> ForTasksOfRecord = ["RecordTasks", "Tasks"];

    /// <summary>The package of the list, the archive and the board, which are the heaviest pages of the tasks: what they say before a task is opened.</summary>
    public const string TasksOfList = "TasksOfList";
    public static readonly IReadOnlyList<string> ForTasksOfList = ["SubtaskRule", "TaskBoard", "TaskList", "Tasks"];

    /// <summary>How the framework writes "everybody who has signed in". Without a right a script is closed to all.</summary>
    private const string SignedIn = "?";

    private static readonly HashSet<string> Left = new([.. OnlyOnTheServer, .. OnlyForTasks], StringComparer.OrdinalIgnoreCase);

    /// <summary>The framework would build the package with the filter above, which leaves these texts out. So it finds the finished one.</summary>
    public static void AddTasks(IServiceProvider services)
    {
        var scripts = services.GetRequiredService<IDynamicScriptManager>();
        foreach (var culture in LozemaCultures.All)
            foreach (var (package, groups) in new[] { (Tasks, OnlyForTasks), (TasksOfRecord, ForTasksOfRecord), (TasksOfList, ForTasksOfList) })
                scripts.Register(new LocalTextScript(services.GetRequiredService<ILocalTextRegistry>(), package, $@"^Site\.({string.Join('|', groups)})\.", culture.Name, false,
                    services.GetRequiredService<LocalTextPermissionFilter>()) { Permission = SignedIn });
    }

    /// <summary>The list is the same for everyone, so the texts of two people differ only by their rights.</summary>
    public string GetCacheSuffix() => rights.GetCacheSuffix();

    public Func<string, bool> GetKeyFilter()
    {
        var allowed = rights.GetKeyFilter();
        return key => IsForScripts(key) && (allowed is null || allowed(key));
    }

    private static bool IsForScripts(string key) =>
        key.Split('.', 3) is not [var part, var group, _] || !part.Equals("Site", StringComparison.OrdinalIgnoreCase) || !Left.Contains(group);
}
