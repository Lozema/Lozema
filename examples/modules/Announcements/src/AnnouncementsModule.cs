using System.Globalization;
using Lozema.Modules;

namespace Example.Announcements;

/// <summary>Shows most of what a module can do. The guide in docs/modules/ explains it step by step.</summary>
public sealed class AnnouncementsModule : LozemaModule
{
    private const string View = "View";
    private const string Manage = "Manage";
    private const string ChangedKey = "changed-orders";
    private const int LongestTitle = 120;
    private const int LongestText = 2000;

    public override void Configure(IModuleBuilder module)
    {
        ArgumentNullException.ThrowIfNull(module);
        module
            .Page("", View, ListAsync)
            .Page("read", View, ReadOneAsync)
            .Page("edit", Manage, EditAsync)
            .Records("announcement", RecordsAsync)
            .Action("save", Manage, SaveAsync)
            .Action("delete", Manage, DeleteAsync)
            .Part(ModulePlaces.Dashboard, "latest", View, LatestAsync)
            .On("core/sales.order/update", OrderChangedAsync);
    }

    public override Task InstalledAsync(IModuleContext context, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(context);
        context.Log(ModuleLogLevel.Information, $"Announcements {context.Version} are ready.");
        return Task.CompletedTask;
    }

    private static async Task<ModuleView> ListAsync(ModuleRequest request, IModuleContext context, CancellationToken cancellationToken)
    {
        var found = await ReadAsync(context, 100, cancellationToken);
        var mayManage = context.Caller.Has(Manage);
        // Its publisher can switch this without a new version. See "Features" in the guide.
        var showsWriters = context.Features.IsOn("writer-names");
        Html add = $"""<p><a class="lz-btn lz-btn-main" href="{context.PageAddress("edit")}">{context.Text("add")}</a></p>""";
        Html none = $"""<p>{context.Text("none")}</p>""";
        var cards = found.Select(one => Html.Of($"""
            <article class="lz-card">
              <h2><a href="{context.PageAddress("read")}?id={one.AnnouncementId}">{one.Title}</a></h2>
              {(one.IsPinned ? Html.Of($"""<p><span class="lz-badge">{context.Text("pinned")}</span></p>""") : null)}
              <p class="example-announcements-text">{one.Text}</p>
              <p><small>{(showsWriters ? Html.Of($"<bdi>{one.CreatedBy}</bdi> · ") : null)}<time datetime="{one.CreatedDate:O}">{one.CreatedDate:yyyy-MM-dd}</time></small></p>
              {(mayManage ? Html.Of($"""<p><a href="{context.PageAddress("edit")}?id={one.AnnouncementId}">{context.Text("edit")}</a></p>""") : null)}
            </article>
            """));
        return new(context.Text("title"), $"{(mayManage ? add : null)}{(found.Count == 0 ? none : null)}<div class=\"lz-cards\">{cards}</div>") { Styles = ["announcements.css"] };
    }

    /// <summary>One announcement. The application shows its tasks below, because the manifest names this page for the kind <c>announcement</c>.</summary>
    private static async Task<ModuleView> ReadOneAsync(ModuleRequest request, IModuleContext context, CancellationToken cancellationToken)
    {
        var one = await FindAsync(request["id"] ?? "", context, cancellationToken);
        return new(one.Title, $"""
            <p><a href="{context.PageAddress()}">{context.Text("back")}</a></p>
            <p class="example-announcements-text">{one.Text}</p>
            """) { Styles = ["announcements.css"] };
    }

    /// <summary>For a task that belongs to an announcement. The keys come from a request and can be anything.</summary>
    private static async Task<IReadOnlyList<ModuleRecord>> RecordsAsync(IReadOnlyList<string> ids, IModuleContext context, CancellationToken cancellationToken)
    {
        var numbers = ids.Select(id => int.TryParse(id, NumberStyles.None, CultureInfo.InvariantCulture, out var number) ? number : 0).ToArray();
        var found = await context.Database.QueryAsync<Announcement>("SELECT * FROM announcements WHERE announcement_id = ANY(@numbers)", new { numbers }, cancellationToken);
        return [.. found.Select(one => new ModuleRecord(one.AnnouncementId.ToString(CultureInfo.InvariantCulture), one.Title, $"{one.CreatedDate:yyyy-MM-dd}"))];
    }

    private static async Task<ModuleView> EditAsync(ModuleRequest request, IModuleContext context, CancellationToken cancellationToken)
    {
        var one = request["id"] is { Length: > 0 } id ? await FindAsync(id, context, cancellationToken) : null;
        Html delete = $$"""
            <button type="button" class="lz-btn lz-btn-danger" data-action="delete" data-values='{"id":{{one?.AnnouncementId}}}' data-confirm="{{context.Text("delete.sure")}}" data-after="~/">{{context.Text("delete")}}</button>
            """;
        return new(context.Text(one is null ? "add" : "edit"), $"""
            <p><a href="{context.PageAddress()}">{context.Text("back")}</a></p>
            <form class="host-card host-fields" data-action="save" data-after="~/">
              <input type="hidden" name="id" value="{one?.AnnouncementId}">
              <div class="lz-field"><label for="title">{context.Text("field.title")}</label><input class="lz-input" id="title" name="title" maxlength="{LongestTitle}" required value="{one?.Title}"></div>
              <div class="lz-field"><label for="text">{context.Text("field.text")}</label><textarea class="lz-input" id="text" name="text" rows="6" maxlength="{LongestText}" required aria-describedby="left">{one?.Text}</textarea><small class="lz-field-hint" id="left" data-left="{context.Text("left")}"></small></div>
              <label class="lz-check"><input class="lz-check-box" type="checkbox" name="pinned"{(one?.IsPinned is true ? " checked" : "")}><span class="lz-check-text">{context.Text("field.pinned")}</span></label>
              <div class="host-actions"><button class="lz-btn lz-btn-main">{context.Text("save")}</button>{(one is null ? null : delete)}</div>
            </form>
            """) { Scripts = ["count.js"] };
    }

    private static async Task<object?> SaveAsync(ModuleRequest request, IModuleContext context, CancellationToken cancellationToken)
    {
        // The browser checks the same, but anybody can send a request without it.
        var form = request.Read<Form>();
        var title = form.Title?.Trim();
        var text = form.Text?.Trim();
        if (title is not { Length: > 0 and <= LongestTitle })
            throw new ModuleProblem(context.Text("problem.title"), "title");
        if (text is not { Length: > 0 and <= LongestText })
            throw new ModuleProblem(context.Text("problem.text"), "text");

        if (!string.IsNullOrEmpty(form.Id))
        {
            await FindAsync(form.Id, context, cancellationToken);
            await context.Database.ExecuteAsync("UPDATE announcements SET title = @title, text = @text, is_pinned = @pinned WHERE announcement_id = @id",
                new { title, text, pinned = form.Pinned, id = form.Id }, cancellationToken);
            return new { form.Id };
        }
        var saved = await context.Database.QueryAsync<Announcement>("INSERT INTO announcements (title, text, is_pinned, created_by) VALUES (@title, @text, @pinned, @by) RETURNING *",
            new { title, text, pinned = form.Pinned, by = context.Caller.Name }, cancellationToken);
        await context.Events.PublishAsync("announced", new { id = saved[0].AnnouncementId, title }, cancellationToken);
        return new { id = saved[0].AnnouncementId };
    }

    private static async Task<object?> DeleteAsync(ModuleRequest request, IModuleContext context, CancellationToken cancellationToken)
    {
        await context.Database.ExecuteAsync("DELETE FROM announcements WHERE announcement_id = @id", new { id = request.Read<Chosen>().Id }, cancellationToken);
        return null;
    }

    private static async Task<ModuleView> LatestAsync(ModuleRequest request, IModuleContext context, CancellationToken cancellationToken)
    {
        var found = await ReadAsync(context, (int)context.Features.Number("on-dashboard"), cancellationToken);
        var changed = (await context.Settings.ReadAsync(ChangedKey, cancellationToken))?.GetValue<int>() ?? 0;
        return new(context.Text("latest"), $"""
            <ul>{found.Select(one => Html.Of($"<li><strong>{one.Title}</strong></li>"))}</ul>
            {(found.Count == 0 ? Html.Of($"<p>{context.Text("none")}</p>") : null)}
            <p><small>{context.Text("changed", changed)}</small></p>
            """);
    }

    /// <summary>Counts the changes of orders. An event says which record changed and not to what, because not everybody may read orders.</summary>
    private static async Task OrderChangedAsync(ModuleEvent happened, IModuleContext context, CancellationToken cancellationToken)
    {
        var count = (await context.Settings.ReadAsync(ChangedKey, cancellationToken))?.GetValue<int>() ?? 0;
        await context.Settings.WriteAsync(ChangedKey, count + 1, cancellationToken);
    }

    private static Task<IReadOnlyList<Announcement>> ReadAsync(IModuleContext context, int most, CancellationToken cancellationToken) =>
        context.Database.QueryAsync<Announcement>("SELECT * FROM announcements ORDER BY is_pinned DESC, created_date DESC, announcement_id DESC LIMIT @most", new { most }, cancellationToken);

    private static async Task<Announcement> FindAsync(string id, IModuleContext context, CancellationToken cancellationToken) =>
        int.TryParse(id, out var number) && await context.Database.QueryAsync<Announcement>("SELECT * FROM announcements WHERE announcement_id = @number", new { number }, cancellationToken) is [var found]
            ? found
            : throw new ModuleProblem(context.Text("problem.gone"));

    private sealed record Form(string? Id, string? Title, string? Text, bool Pinned);
    private sealed record Chosen(int Id);
    private sealed record Announcement(int AnnouncementId, string Title, string Text, bool IsPinned, DateTime CreatedDate, string CreatedBy);
}
