using System.Data;
using Lozema.Admin.Audit;
using Lozema.Admin.Settings;

namespace Lozema.Admin.Tasks;

/// <summary>What happens when somebody completes a task whose subtasks are still open.</summary>
[EnumKey("Tasks.WhenOpen")]
public abstract class WhenOpen : StringEnum
{
    [DescriptionText("مسموح")]
    public const string Allow = "allow";
    /// <summary>The page asks first. A rule or a job has nobody to ask, so for them it is allowed.</summary>
    [DescriptionText("مسموح بعد تنبيه")]
    public const string Warn = "warn";
    [DescriptionText("ممنوع")]
    public const string Refuse = "refuse";
}

[NestedLocalTexts(Prefix = "Site.TaskRules.Subtasks.")]
public static class SubtaskTexts
{
    public static readonly LocalText Open = "لا تكتمل هذه المهمة قبل مهامها الفرعية.";
    public static readonly LocalText IsCounted = "نسبة الإنجاز محسوبة من المهام الفرعية في هذا المشروع.";
    public static readonly LocalText WrongRule = "القاعدة غير معروفة.";
}

/// <summary>
/// TM-08.2. The rule of a project, or that of the company where the project has none. As an <see cref="ITaskListener"/> it holds for a page,
/// for many tasks at once, for a rule and for a job alike.
/// </summary>
public sealed class SubtaskRules(AuditLog log, ITextLocalizer texts) : ITaskListener
{
    /// <summary>What holds until somebody chooses.</summary>
    public const string Usual = WhenOpen.Warn;

    public static string Of(IDbConnection connection, int companyId, int? projectId) => connection.Query<string>("""
        SELECT "WhenOpen" FROM "SubtaskRules" WHERE "CompanyId" = @companyId AND ("ProjectId" = @projectId OR "ProjectId" IS NULL) ORDER BY "ProjectId" NULLS LAST LIMIT 1
        """, new { companyId, projectId }).FirstOrDefault() ?? Usual;

    /// <summary>
    /// The progress of a task as the reader sees it. In a project that counts tasks, and outside of projects, one with subtasks has the share
    /// of them that is completed. Only subtasks that the reader sees count, so the number says nothing about others. It is worked out for
    /// each reader and never stored.
    /// </summary>
    /// <param name="alias">The name of "Tasks" in the query.</param>
    internal static string Progress(TaskActor actor, string alias) => $"""
        COALESCE((SELECT round(100.0 * count(*) FILTER (WHERE x."State" = '{TaskState.Done}') / NULLIF(count(*), 0)) FROM "Tasks" x WHERE {Counted(actor, alias)} AND {IsCounted(alias)}), {alias}."Progress")::smallint
        """;

    private static string IsCounted(string alias) => $"""NOT EXISTS (SELECT 1 FROM "Projects" c WHERE c."ProjectId" = {alias}."ProjectId" AND c."ProgressBy" = '{ProgressBy.Manual}')""";

    private static string Counted(TaskActor actor, string alias) =>
        $"""x."ParentId" = {alias}."TaskId" AND x."ArchivedDate" IS NULL AND x."State" <> '{TaskState.Cancelled}' AND {TaskAccess.SeesTask(actor, "x")}""";

    /// <summary>Whether <see cref="Progress"/> is worked out for this task and this reader, so nobody can write it.</summary>
    public static bool IsProgressCounted(IDbConnection connection, TaskActor actor, int taskId) =>
        connection.Query<bool>($"""SELECT EXISTS (SELECT 1 FROM "Tasks" x WHERE {Counted(actor, "t")}) AND {IsCounted("t")} FROM "Tasks" t WHERE t."TaskId" = @taskId""", new { taskId }).SingleOrDefault();

    public void Check(IUnitOfWork uow, TaskActor actor, TaskRow? before, TaskRow after)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(after);
        if (before?.TaskId is not int id)
            return;
        if (after.Progress != before.Progress && IsProgressCounted(uow.Connection, actor, id))
            throw Refuse("ProgressIsCounted", nameof(TaskRow.Progress), SubtaskTexts.IsCounted);
        if (after.State == TaskState.Done && before.State != TaskState.Done && Of(uow.Connection, actor.CompanyId, after.ProjectId) == WhenOpen.Refuse && HasOpen(uow.Connection, id))
            throw Refuse("SubtasksOpen", nameof(TaskRow.StatusId), SubtaskTexts.Open);
    }

    /// <summary>Also subtasks that the person does not see: the rule is about the work, and the refusal names none.</summary>
    private static bool HasOpen(IDbConnection connection, int taskId) => connection.Query<int>($"""
        WITH RECURSIVE below AS (
            SELECT "TaskId", "State" FROM "Tasks" WHERE "ParentId" = @taskId AND "ArchivedDate" IS NULL
            UNION SELECT t."TaskId", t."State" FROM "Tasks" t JOIN below b ON t."ParentId" = b."TaskId" WHERE t."ArchivedDate" IS NULL AND b."State" <> '{TaskState.Cancelled}')
        SELECT 1 FROM below WHERE "State" NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}') LIMIT 1
        """, new { taskId }).Any();

    /// <summary>The managers of a project choose for it, and who has the right for settings chooses for the company.</summary>
    /// <param name="rule">Null gives a project the rule of the company again.</param>
    public void Save(IUnitOfWork uow, TaskActor actor, int? projectId, string? rule)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        var connection = uow.Connection;
        if ((rule is null && projectId is null) || (rule is not null && !StringEnum.GetValues<WhenOpen>().Contains(rule)))
            throw Refuse("WrongValue", nameof(WhenOpen), SubtaskTexts.WrongRule);
        string recordType, name;
        if (projectId is int project)
        {
            var level = TaskAccess.LevelOf(connection, actor, project) ?? throw Refuse("EntityNotFound", null, TaskRuleTexts.NoSuchProject);
            if (level < ProjectLevel.Manager)
                throw Refuse("AccessDenied", null, TaskRuleTexts.NotYourProject);
            var row = ProjectDesk.Seen(connection, actor, project)!;
            (recordType, name) = (row.GetFields().RowIdentifier, row.Visibility == ProjectVisibility.Personal ? $"#{project}" : row.Name!);
        }
        else
        {
            if (!actor.Has(TaskPermissions.Settings))
                throw Refuse("AccessDenied", null, TaskRuleTexts.NoRight);
            (recordType, name) = (CompanyRow.Fields.RowIdentifier, connection.Query<string>("""SELECT "ArabicName" FROM "Companies" WHERE "CompanyId" = @CompanyId""", new { actor.CompanyId }).Single());
        }
        var values = new { actor.CompanyId, projectId, rule };
        var old = connection.Query<string>("""SELECT "WhenOpen" FROM "SubtaskRules" WHERE "CompanyId" = @CompanyId AND "ProjectId" IS NOT DISTINCT FROM @projectId""", values).FirstOrDefault();
        if (old == rule)
            return;
        connection.Execute(rule is null
            ? """DELETE FROM "SubtaskRules" WHERE "CompanyId" = @CompanyId AND "ProjectId" = @projectId"""
            : """INSERT INTO "SubtaskRules" ("CompanyId", "ProjectId", "WhenOpen") VALUES (@CompanyId, @projectId, @rule) ON CONFLICT ON CONSTRAINT "UQ_SubtaskRules" DO UPDATE SET "WhenOpen" = excluded."WhenOpen" """, values);
        log.Write(connection, AuditActions.Update, recordType, projectId ?? actor.CompanyId, name, [new() { Field = nameof(AuditFieldTexts.OpenSubtasks), Old = old, New = rule }]);
    }

    private ValidationError Refuse(string code, string? field, LocalText text) => new(code, field, text.ToString(texts));
}
