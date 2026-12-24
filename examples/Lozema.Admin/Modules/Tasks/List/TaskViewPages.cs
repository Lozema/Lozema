using System.Data;
using Lozema.Admin.Host.Services;
using Lozema.Admin.Settings;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <param name="Other">The same word in the other language. It can be typed too.</param>
public sealed record TaskSearchWord(string Id, string Text, string Other);

public sealed class TaskSearchChoice
{
    public required TaskSearchWord Name { get; init; }
    public required IReadOnlyList<TaskSearchWord> Takes { get; init; }
    public required bool IsFree { get; init; }
}

/// <summary>What the list, the board and the archive know from the start. The type "TaskView" in client.ts is the same.</summary>
public sealed class TaskViewModel
{
    public required SavedViewsResponse Views { get; init; }
    /// <summary>What this person arranged, as the page wrote it.</summary>
    public string? Layout { get; init; }
    public required IReadOnlyList<TaskSearchChoice> Search { get; init; }
    /// <summary>The names of the numbers that a card can show, by the key of <see cref="ITaskFact"/>.</summary>
    public required IReadOnlyDictionary<string, string> Facts { get; init; }
    /// <summary>Those that the person may see and that are not archived.</summary>
    public required IReadOnlyList<TaskChoice> Projects { get; init; }
}

[PageAuthorize(TaskPermissions.View)]
public sealed class TaskViewPages(TaskActors actors, TaskWords words, TaskLayouts layouts, SavedViews views, ITextLocalizer texts, ISqlConnections connections) : Controller
{
    public const string List = "~/tasks/all", Archive = "~/tasks/archive", Board = "~/tasks/board";
    private const int MostProjects = 1000;

    [HttpGet(List)]
    public IActionResult All() => View("~/Modules/Tasks/List/TasksPage.cshtml", Model("tasks", TaskLayouts.List));

    [HttpGet(Archive)]
    public IActionResult Archived() => View("~/Modules/Tasks/List/ArchivePage.cshtml", Model("archive", null));

    [HttpGet(Board)]
    public IActionResult OnBoard() => View("~/Modules/Tasks/Board/BoardPage.cshtml", Model("board", TaskLayouts.Board));

    /// <param name="list">The name of the list in <see cref="SavedViews"/>.</param>
    private TaskPageModel Model(string list, string? layout)
    {
        using var connection = connections.NewFor<TaskRow>();
        var actor = actors.Current;
        var model = TaskPages.ModelFor(connection, actor, texts);
        model.View = new()
        {
            Views = views.Read(User, list), Layout = layout is null ? null : layouts.Read(connection, actor.UserId, layout),
            Search = [.. words.Fields.Select(field => new TaskSearchChoice { Name = Shown(field.Name), Takes = [.. field.Takes.Select(Shown)], IsFree = field.IsFree })],
            Facts = words.Facts.Where(fact => fact.Word is not null).ToDictionary(fact => fact.Key, fact => Shown(fact.Word!).Text),
            Projects = connection.Query<TaskChoice>($"""
                SELECT p."ProjectId" AS "Id", p."Name", p."Code" FROM "Projects" p WHERE p."ArchivedDate" IS NULL AND {TaskAccess.SeesProject(actor, "p")} ORDER BY p."Name", p."ProjectId" LIMIT {MostProjects}
                """).ToList(),
        };
        return model;
    }

    private static TaskSearchWord Shown(TaskWord word) =>
        CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "en" ? new(word.Id, word.English, word.Arabic) : new(word.Id, word.Arabic, word.English);
}
