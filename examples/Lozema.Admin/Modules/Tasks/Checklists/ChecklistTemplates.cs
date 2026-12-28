using System.Data;
using Lozema.Admin.Audit;

namespace Lozema.Admin.Tasks;

public sealed class ChecklistTemplateItem
{
    public string? Title { get; set; }
    public bool IsRequired { get; set; }
}

/// <summary>A list that can be used again. It belongs to one person until it is shared with the company.</summary>
public sealed class ChecklistTemplate
{
    public int TemplateId { get; set; }
    public string Name { get; set; } = "";
    public bool IsShared { get; set; }
    public int Version { get; set; }
    public int OwnerId { get; set; }
    public string? OwnerName { get; set; }
    public bool MayChange { get; set; }
    public List<ChecklistTemplateItem> Items { get; set; } = [];
}

public sealed class ChecklistTemplates(TaskParts parts, AuditLog log, ITextLocalizer texts)
{
    /// <summary>In the audit log.</summary>
    public const string RecordType = "Tasks.ChecklistTemplate";
    private const int MostTemplates = 500;

    private sealed class StoredItem
    {
        public int TemplateId { get; set; }
        public string Title { get; set; } = "";
        public bool IsRequired { get; set; }
    }

    /// <summary>The own ones and the shared ones.</summary>
    public static IReadOnlyList<ChecklistTemplate> Read(IDbConnection connection, TaskActor actor, int? templateId = null)
    {
        ArgumentNullException.ThrowIfNull(actor);
        var found = connection.Query<ChecklistTemplate>($"""
            SELECT t."TemplateId", t."Name", t."IsShared", t."Version", t."OwnerId", u."DisplayName" AS "OwnerName", {(actor.Has(ChecklistPermissions.Templates) ? "true" : """(t."OwnerId" = @UserId AND NOT t."IsShared")""")} AS "MayChange"
            FROM "ChecklistTemplates" t JOIN "Users" u ON u."UserId" = t."OwnerId"
            WHERE t."CompanyId" = @CompanyId AND (t."OwnerId" = @UserId OR t."IsShared") AND (@templateId::int IS NULL OR t."TemplateId" = @templateId) ORDER BY t."Name", t."TemplateId" LIMIT {MostTemplates}
            """, new { actor.CompanyId, actor.UserId, templateId }).ToList();
        var items = connection.Query<StoredItem>("""SELECT "TemplateId", "Title", "IsRequired" FROM "ChecklistTemplateItems" WHERE "TemplateId" = ANY(@ids) ORDER BY "TemplateId", "Position" """, new { ids = found.Select(one => one.TemplateId).ToArray() }).ToLookup(item => item.TemplateId);
        foreach (var one in found)
            one.Items = [.. items[one.TemplateId].Select(item => new ChecklistTemplateItem { Title = item.Title, IsRequired = item.IsRequired })];
        return found;
    }

    public ChecklistTemplate Seen(IDbConnection connection, TaskActor actor, int templateId) =>
        Read(connection, actor, templateId) is [var one] ? one : throw parts.Refuse("EntityNotFound", null, ChecklistTexts.NoSuchTemplate);

    /// <param name="templateId">Null for a new one.</param>
    public int Save(IUnitOfWork uow, TaskActor actor, int? templateId, ChecklistTemplate wish, int? version)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(wish);
        var connection = uow.Connection;
        var name = wish.Name.TrimToNull();
        if (name is null || name.Length > ChecklistDesk.LongestName)
            throw parts.Refuse("NameNeeded", nameof(wish.Name), TaskRuleTexts.NameNeeded, ChecklistDesk.LongestName);
        if (wish.Items.Count > ChecklistDesk.MostItems)
            throw parts.Refuse("TooMany", nameof(wish.Items), ChecklistTexts.TooManyItems, ChecklistDesk.MostItems);
        foreach (var item in wish.Items)
        {
            item.Title = item.Title.TrimToNull();
            if (item.Title is null || item.Title.Length > ChecklistDesk.LongestTitle)
                throw parts.Refuse("TitleNeeded", nameof(wish.Items), ChecklistTexts.ItemTitle, ChecklistDesk.LongestTitle);
        }
        if (!actor.Has(TaskPermissions.Create) || (wish.IsShared && !actor.Has(ChecklistPermissions.Templates)))
            throw parts.Refuse("AccessDenied", nameof(wish.IsShared), TaskRuleTexts.NoRight);
        ChecklistTemplate? before = null;
        if (templateId is int id)
        {
            before = Locked(connection, actor, id);
            if (version is null)
                throw new ValidationError("Required", "Version", "Version is needed.");
            if (version != before.Version)
                throw DataValidation.ConcurrencyConflictError(texts);
            connection.Execute("""UPDATE "ChecklistTemplates" SET "Name" = @name, "IsShared" = @IsShared WHERE "TemplateId" = @id""", new { id, name, wish.IsShared });
            connection.Execute("""DELETE FROM "ChecklistTemplateItems" WHERE "TemplateId" = @id""", new { id });
        }
        else
            id = connection.Query<int>("""INSERT INTO "ChecklistTemplates" ("CompanyId", "OwnerId", "Name", "IsShared") VALUES (@CompanyId, @UserId, @name, @IsShared) RETURNING "TemplateId" """, new { actor.CompanyId, actor.UserId, name, wish.IsShared }).Single();
        connection.Execute("""
            INSERT INTO "ChecklistTemplateItems" ("TemplateId", "Position", "Title", "IsRequired") SELECT @id, place, title, required FROM unnest(@titles, @needed) WITH ORDINALITY i (title, required, place)
            """, new { id, titles = wish.Items.Select(item => item.Title!).ToArray(), needed = wish.Items.Select(item => item.IsRequired).ToArray() });
        Log(connection, before is null ? AuditActions.Insert : AuditActions.Update, id, before, new() { Name = name, IsShared = wish.IsShared, Items = wish.Items });
        return id;
    }

    /// <summary>Lists that were made from it stay in their tasks.</summary>
    public void Remove(IUnitOfWork uow, TaskActor actor, int templateId)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var before = Locked(uow.Connection, actor, templateId);
        uow.Connection.Execute("""DELETE FROM "ChecklistTemplates" WHERE "TemplateId" = @templateId""", new { templateId });
        Log(uow.Connection, AuditActions.Delete, templateId, before, null);
    }

    /// <summary>Of one that others use or used. The list of one person alone is nobody else's business.</summary>
    private void Log(IDbConnection connection, string action, int templateId, ChecklistTemplate? before, ChecklistTemplate? after)
    {
        if (before?.IsShared != true && after?.IsShared != true)
            return;
        var changes = new (string Field, object? Old, object? New)[]
        {
            (nameof(AuditFieldTexts.ReadyListName), before?.Name, after?.Name),
            (nameof(AuditFieldTexts.ReadyListShared), before?.IsShared, after?.IsShared),
            (nameof(AuditFieldTexts.CheckItem), Lines(before), Lines(after)),
        };
        log.Write(connection, action, RecordType, templateId, (after ?? before)!.Name, changes.Where(change => !Equals(change.Old, change.New)).Select(change => new FieldChange { Field = change.Field, Old = change.Old, New = change.New }));

        static string? Lines(ChecklistTemplate? list) => list is null ? null : string.Join("\n", list.Items.Select(item => item.IsRequired ? $"{item.Title} (!)" : item.Title));
    }

    private ChecklistTemplate Locked(IDbConnection connection, TaskActor actor, int templateId)
    {
        connection.Execute("""SELECT 1 FROM "ChecklistTemplates" WHERE "TemplateId" = @templateId FOR UPDATE""", new { templateId });
        var one = Seen(connection, actor, templateId);
        return one.MayChange ? one : throw parts.Refuse("AccessDenied", null, ChecklistTexts.NotYourTemplate);
    }
}
