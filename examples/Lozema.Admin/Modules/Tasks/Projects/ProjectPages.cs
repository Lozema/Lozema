using Lozema.Admin.Host.Services;
using Lozema.Admin.Sales;
using Lozema.Admin.Settings;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>What the pages of projects know besides <see cref="TaskPageModel"/>. The type "ProjectWords" in projects.ts is the same.</summary>
public sealed class ProjectPageModel
{
    public required TaskPageModel Page { get; init; }
    public required ProjectWords Words { get; init; }
    /// <summary>Only for the page of one project.</summary>
    public string? Title { get; init; }
}

/// <summary>The names of the fixed values of a project, in the language of the reader.</summary>
public sealed class ProjectWords
{
    public int? ProjectId { get; init; }
    public required IReadOnlyDictionary<string, string> Statuses { get; init; }
    public required IReadOnlyDictionary<string, string> Visibilities { get; init; }
    public required IReadOnlyDictionary<string, string> Roles { get; init; }
    public required IReadOnlyDictionary<string, string> FieldKinds { get; init; }
    public required IReadOnlyDictionary<string, string> Measures { get; init; }
    /// <summary>The kinds of records that this person can look up and connect with a project. RecordChoice.tsx knows how each is found.</summary>
    public required IReadOnlyList<string> RecordTypes { get; init; }
    /// <summary>The saved views of the list. Only for its page.</summary>
    public SavedViewsResponse? Views { get; init; }
}

[PageAuthorize(TaskPermissions.View)]
public sealed class ProjectPages(TaskActors actors, ITextLocalizer texts, ISqlConnections connections, SavedViews views) : Controller
{
    public const string Address = "~/tasks/projects";

    [HttpGet(Address)]
    public IActionResult All()
    {
        using var connection = connections.NewFor<ProjectRow>();
        return View("~/Modules/Tasks/Projects/ProjectsPage.cshtml", ModelFor(connection, actors.Current, null));
    }

    /// <summary>The same answer for a project that does not exist and one that the person may not see.</summary>
    [HttpGet(Address + "/{id:int}")]
    public IActionResult One(int id)
    {
        using var connection = connections.NewFor<ProjectRow>();
        var actor = actors.Current;
        return ProjectDesk.Seen(connection, actor, id) is { } project ? View("~/Modules/Tasks/Projects/ProjectPage.cshtml", ModelFor(connection, actor, project)) : NotFound();
    }

    private ProjectPageModel ModelFor(System.Data.IDbConnection connection, TaskActor actor, ProjectRow? project) => new()
    {
        Page = TaskPages.ModelFor(connection, actor, texts),
        Title = project?.Name,
        Words = new()
        {
            ProjectId = project?.ProjectId,
            Statuses = EnumNames.Of(typeof(ProjectStatus), texts),
            Visibilities = EnumNames.Of(typeof(ProjectVisibility), texts),
            Roles = EnumNames.Of(typeof(ProjectRole), texts),
            FieldKinds = EnumNames.Of(typeof(TaskFieldKind), texts),
            Measures = EnumNames.Of(typeof(ProgressBy), texts),
            Views = project is null ? views.Read(User, "projects") : null,
            RecordTypes = [.. new[] { (OrderPermissions.View, OrderRow.Fields.RowIdentifier), (ProductPermissions.View, ProductRow.Fields.RowIdentifier) }.Where(one => actor.Has(one.Item1)).Select(one => one.Item2)],
        },
    };
}
