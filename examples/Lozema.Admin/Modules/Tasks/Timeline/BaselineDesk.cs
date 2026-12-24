using System.Data;
using Lozema.Admin.Audit;

namespace Lozema.Admin.Tasks;

public sealed class BaselineLine
{
    public int BaselineId { get; set; }
    public string Name { get; set; } = "";
    public DateTime InsertDate { get; set; }
    public string? InsertUserName { get; set; }
}

/// <summary>TM-12.3. Keeps the dates of a project as they are now. A task that comes later has none in it.</summary>
public sealed class BaselineDesk(AuditLog log, ITextLocalizer texts, TimeProvider clock)
{
    public const int MostOfOneProject = 20, LongestName = 100;

    public IReadOnlyList<BaselineLine> Of(IDbConnection connection, TaskActor actor, int projectId)
    {
        _ = TaskAccess.LevelOf(connection, actor, projectId) ?? throw Refuse("EntityNotFound", null, TaskRuleTexts.NoSuchProject);
        var found = connection.Query<BaselineLine>("""
            SELECT b."BaselineId", b."Name", b."InsertDate", u."DisplayName" AS "InsertUserName" FROM "ProjectBaselines" b LEFT JOIN "Users" u ON u."UserId" = b."InsertUserId"
            WHERE b."ProjectId" = @projectId ORDER BY b."InsertDate" DESC, b."BaselineId" DESC
            """, new { projectId }).ToList();
        foreach (var one in found)
            one.InsertDate = DateTime.SpecifyKind(one.InsertDate, DateTimeKind.Utc);
        return found;
    }

    /// <summary>Keeps every task with a date, also those that this manager does not see. Whoever reads it later sees only their own.</summary>
    public int Save(IUnitOfWork uow, TaskActor actor, int projectId, string? name)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var connection = uow.Connection;
        var project = Managed(connection, actor, projectId);
        name = name.TrimToNull();
        if (name is null || name.Length > LongestName)
            throw Refuse("NameNeeded", "Name", TaskRuleTexts.NameNeeded, LongestName);
        // Two at once could pass the limit together.
        connection.Execute("""SELECT 1 FROM "Projects" WHERE "ProjectId" = @projectId FOR UPDATE""", new { projectId });
        if (connection.Query<int>("""SELECT count(*)::int FROM "ProjectBaselines" WHERE "ProjectId" = @projectId""", new { projectId }).Single() >= MostOfOneProject)
            throw Refuse("TooMany", null, TimelineTexts.TooManyBaselines, MostOfOneProject);
        var id = connection.Query<int?>("""
            INSERT INTO "ProjectBaselines" ("ProjectId", "Name", "InsertDate", "InsertUserId") VALUES (@projectId, @name, @now, @UserId) ON CONFLICT DO NOTHING RETURNING "BaselineId"
            """, new { projectId, name, now = clock.GetUtcNow(), actor.UserId }).FirstOrDefault() ?? throw Refuse("SameName", "Name", TimelineTexts.SameName);
        connection.Execute("""
            INSERT INTO "BaselineTasks" ("BaselineId", "TaskId", "StartDate", "DueDate") SELECT @id, "TaskId", "StartDate", "DueDate" FROM "Tasks"
            WHERE "ProjectId" = @projectId AND "ArchivedDate" IS NULL AND COALESCE("StartDate", "DueDate") IS NOT NULL
            """, new { id, projectId });
        Log(connection, project, null, name);
        return id;
    }

    public void Remove(IUnitOfWork uow, TaskActor actor, int baselineId)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var connection = uow.Connection;
        var projectId = connection.Query<int?>("""SELECT "ProjectId" FROM "ProjectBaselines" WHERE "BaselineId" = @baselineId""", new { baselineId }).FirstOrDefault();
        if (projectId is not int own || TaskAccess.LevelOf(connection, actor, own) is null)
            throw Refuse("EntityNotFound", null, TimelineTexts.NoSuchBaseline);
        var project = Managed(connection, actor, own);
        var name = connection.Query<string>("""DELETE FROM "ProjectBaselines" WHERE "BaselineId" = @baselineId RETURNING "Name" """, new { baselineId }).FirstOrDefault();
        if (name is not null)
            Log(connection, project, name, null);
    }

    private ProjectRow Managed(IDbConnection connection, TaskActor actor, int projectId)
    {
        var level = TaskAccess.LevelOf(connection, actor, projectId) ?? throw Refuse("EntityNotFound", null, TaskRuleTexts.NoSuchProject);
        if (level < ProjectLevel.Manager)
            throw Refuse("AccessDenied", null, TaskRuleTexts.NotYourProject);
        var project = ProjectDesk.Seen(connection, actor, projectId)!;
        return project.ArchivedDate is null ? project : throw Refuse("ProjectIsArchived", null, TaskRuleTexts.ProjectIsArchived);
    }

    private void Log(IDbConnection connection, ProjectRow project, string? old, string? now)
    {
        var isPersonal = project.Visibility == ProjectVisibility.Personal;
        log.Write(connection, AuditActions.Update, project.GetFields().RowIdentifier, project.ProjectId!.Value, isPersonal ? $"#{project.ProjectId}" : project.Name!,
            [isPersonal ? new() { Field = nameof(AuditFieldTexts.Baseline), Type = FieldChange.Secret } : new() { Field = nameof(AuditFieldTexts.Baseline), Old = old, New = now }]);
    }

    private ValidationError Refuse(string code, string? field, LocalText text, params object[] parts) => new(code, field, string.Format(CultureInfo.CurrentCulture, text.ToString(texts), parts));
}
