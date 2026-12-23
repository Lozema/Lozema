using System.Globalization;
using Lozema.Admin.Host.Identity;
using Lozema.Admin.Settings;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Administration;

public sealed class RightsGroup
{
    public required string Name { get; init; }
    /// <summary>The key of each right, and its name in the language of the reader.</summary>
    public required IReadOnlyDictionary<string, string> Rights { get; init; }
}

/// <summary>What the scripts of the pages need to know of the server.</summary>
public sealed class PeoplePageModel
{
    /// <summary>Nobody changes their own access, so the page does not offer it.</summary>
    public required int OwnId { get; init; }
    public required string AdministratorKey { get; init; }
    public required IReadOnlyList<RightsGroup> Groups { get; init; }
    /// <summary>Only for the list of people.</summary>
    public SavedViewsResponse? Views { get; init; }
}

[PageAuthorize(AdministrationPermissions.Security)]
public sealed class PeoplePages(ITextLocalizer texts, IPermissionKeyLister rights, SavedViews views) : Controller
{
    [HttpGet("~/people")]
    public IActionResult People() => View("~/Modules/Administration/Users/PeoplePage.cshtml", Model(views.Read(User, "people")));

    [HttpGet("~/roles")]
    public IActionResult Roles() => View("~/Modules/Administration/Roles/RolesPage.cshtml", Model());

    private PeoplePageModel Model(SavedViewsResponse? seen = null) => new()
    {
        OwnId = int.Parse(User.GetIdentifier()!, CultureInfo.InvariantCulture),
        AdministratorKey = RoleKeys.Administrator,
        Views = seen,
        Groups = [.. rights.ListPermissionKeys(includeRoles: false).Order(StringComparer.Ordinal).GroupBy(key => key[..(key.IndexOf(':', StringComparison.Ordinal) + 1)])
            .Select(group => new RightsGroup
            {
                Name = texts.TryGet("Permission." + group.Key) ?? group.Key.TrimEnd(':'),
                Rights = group.ToDictionary(key => key, key => texts.TryGet("Permission." + key) ?? key),
            })],
    };
}
