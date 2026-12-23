using Lozema.Admin.Administration;
using Lozema.Admin.Audit;
using Lozema.Admin.Dashboard;
using Lozema.Admin.Inventory;
using Lozema.Admin.Jobs;
using Lozema.Admin.Notices;
using Lozema.Admin.Reports;
using Lozema.Admin.Sales;
using Lozema.Admin.Settings;
using Lozema.Admin.Texts;

namespace Lozema.Admin.Host;

/// <param name="Section">The heading above it. Pages with the same heading stand together.</param>
/// <param name="Permission">Who may open it. Null for everyone who is signed in.</param>
/// <param name="Icon">A name of <see cref="Lozema.AspNetCore.LozemaIcons"/>.</param>
public sealed record MenuPage(LocalText? Section, LocalText Name, string Icon, string Address, string? Permission = null);

/// <summary>The pages of the side menu. A page joins it in the pull request that builds the page, so nothing leads to an empty place.</summary>
public static class MainMenu
{
    /// <summary>Made on each call, for the same reason as <see cref="ModuleStates.All"/>.</summary>
    public static IReadOnlyList<MenuPage> All =>
    [
        new(null, HostTexts.Home, "home", "~/"),
        new(null, DashboardTexts.Title, "chart", "~/dashboard", OrderPermissions.View + "|" + ProductPermissions.View),
        new(ShellTexts.Sales, ProductTexts.Title, "box", "~/products", ProductPermissions.View),
        new(ShellTexts.Sales, OrderTexts.Title, "cart", "~/orders", OrderPermissions.View),
        new(InventoryTexts.Stock, InventoryTexts.Movements, "list", "~/stock-movements", InventoryPermissions.View),
        new(InventoryTexts.Stock, InventoryTexts.Warehouses, "pin", "~/warehouses", InventoryPermissions.View),
        new(ShellTexts.Sales, ReportTexts.Title, "columns", "~/reports", OrderPermissions.View),
        new(ShellTexts.Administration, PeopleTexts.People, "users", "~/people", AdministrationPermissions.Security),
        new(ShellTexts.Administration, InvitationTexts.Title, "send", "~/invitations", AdministrationPermissions.Security),
        new(ShellTexts.Administration, PeopleTexts.Roles, "key", "~/roles", AdministrationPermissions.Security),
        new(ShellTexts.Administration, TextManagerTexts.Title, "globe", "~/texts", TextPermissions.Translate),
        new(ShellTexts.Administration, SystemSettingsTexts.Title, "gear", "~/settings", SettingsPermissions.System),
        new(ShellTexts.Administration, JobTexts.Title, "refresh", "~/jobs", JobPermissions.View),
        new(ShellTexts.Administration, MailTexts.Title, "mail", "~/settings/mail", SettingsPermissions.System),
        new(ShellTexts.Administration, AuditTexts.Title, "history", "~/audit", AuditPermissions.Read),
        new(ShellTexts.MyAccount, AccountTexts.Profile, "user", "~/account/profile"),
        new(ShellTexts.MyAccount, NoticeTexts.Title, "bell", "~" + NoticePages.Address),
        new(ShellTexts.MyAccount, SettingsTexts.Appearance, "palette", "~/account/appearance"),
        new(ShellTexts.MyAccount, AccountTexts.Sessions, "clock", "~/account/sessions"),
        new(ShellTexts.MyAccount, SecondFactorTexts.Title, "shield", "~/account/second-factor"),
        new(ShellTexts.MyAccount, AccountTexts.ChangePassword, "lock", "~/account/password"),
    ];

    public static IEnumerable<IGrouping<string?, MenuPage>> For(IPermissionService permissions, ITextLocalizer texts) =>
        All.Where(page => page.Permission is null || permissions.HasPermission(page.Permission)).GroupBy(page => page.Section?.ToString(texts));
}
