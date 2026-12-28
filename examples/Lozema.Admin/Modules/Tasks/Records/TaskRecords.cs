using System.Data;
using Lozema.Admin.Audit;

namespace Lozema.Admin.Tasks;

/// <summary>A record of any module as a task shows it.</summary>
/// <param name="Url">Where it opens, such as <c>/orders/5</c>, without the path that the application runs under.</param>
/// <param name="Icon">A name of <see cref="Lozema.AspNetCore.LozemaIcons"/>.</param>
public sealed record TaskRecord(string RecordType, string RecordId, string Title, string? Detail, string Url, string Icon);

/// <summary>For which record a page shows the tasks, see <c>_RecordTasks.cshtml</c>. Without a key it only prepares the page.</summary>
public sealed record RecordPlace(string Type, string? Id = null);

/// <summary>
/// Makes the records of a module something that tasks can belong to. Register it with <c>AddSingleton&lt;ITaskRecordProvider, …&gt;</c>.
/// A type that has no provider, and a record that <see cref="Read"/> leaves out, do not exist for tasks, whatever a request names.
/// </summary>
public interface ITaskRecordProvider
{
    /// <summary>Stored with each link, so it never changes. Usually the same as in the audit log, such as <c>Sales.Order</c>.</summary>
    string RecordType { get; }

    /// <summary>What a person calls this kind of record.</summary>
    LocalText Name { get; }

    /// <summary>Those of these records that exist and that this person may see. Asks the rights of <paramref name="actor"/>, never those of the request.</summary>
    IEnumerable<TaskRecord> Read(IDbConnection connection, TaskActor actor, IReadOnlyCollection<string> recordIds);
}

/// <summary>Kinds of records that come and go while the application runs, such as those of installed modules.</summary>
public interface ITaskRecordSource
{
    /// <summary>The kind with this name, or null when it does not exist now.</summary>
    ITaskRecordProvider? Find(string recordType);
}

public sealed class TaskRecords(IEnumerable<ITaskRecordProvider> providers, IEnumerable<ITaskRecordSource> sources, TaskDesk desk, TaskEvents events, AuditLog log, ITextLocalizer texts, TimeProvider clock)
{
    private const int MostOfOneTask = 50;
    private readonly Dictionary<string, ITaskRecordProvider> known = providers.ToDictionary(one => one.RecordType, StringComparer.Ordinal);

    private sealed class Stored
    {
        public string RecordType { get; set; } = "";
        public string RecordId { get; set; } = "";
    }

    /// <summary>The kind with this name, of the application or of a module that is installed now. Null when there is none.</summary>
    public ITaskRecordProvider? Find(string recordType) => known.GetValueOrDefault(recordType) ?? sources.Select(source => source.Find(recordType)).FirstOrDefault(one => one is not null);

    /// <summary>The records of a task that this person may see. Nothing says that there are others.</summary>
    public IReadOnlyList<TaskRecord> OfTask(IDbConnection connection, TaskActor actor, int taskId)
    {
        desk.Seen(connection, actor, taskId, null);
        return [.. connection.Query<Stored>("""SELECT "RecordType", "RecordId" FROM "TaskRecords" WHERE "TaskId" = @taskId ORDER BY "InsertDate", "RecordType", "RecordId" """, new { taskId })
            .GroupBy(link => link.RecordType)
            .SelectMany(group => Find(group.Key)?.Read(connection, actor, [.. group.Select(link => link.RecordId)]) ?? [])];
    }

    /// <summary>The record as this person sees it, or a refusal that does not tell a missing one from a closed one.</summary>
    public TaskRecord Seen(IDbConnection connection, TaskActor actor, string? recordType, string? recordId) =>
        recordType is not null && recordId is { Length: > 0 and <= 60 } && Find(recordType) is { } provider
            && provider.Read(connection, actor, [recordId]).FirstOrDefault(record => record.RecordId == recordId) is { } record
            ? record : throw new ValidationError("NoSuchRecord", "RecordId", TaskRuleTexts.NoSuchRecord.ToString(texts));

    public void Link(IUnitOfWork uow, TaskActor actor, int taskId, string? recordType, string? recordId) => Change(uow, actor, taskId, recordType, recordId, isLinking: true);

    public void Unlink(IUnitOfWork uow, TaskActor actor, int taskId, string? recordType, string? recordId) => Change(uow, actor, taskId, recordType, recordId, isLinking: false);

    private void Change(IUnitOfWork uow, TaskActor actor, int taskId, string? recordType, string? recordId, bool isLinking)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var connection = uow.Connection;
        connection.Execute("""SELECT 1 FROM "Tasks" WHERE "TaskId" = @taskId FOR UPDATE""", new { taskId });
        var task = desk.Seen(connection, actor, taskId, null);
        if (!TaskAccess.RightsTo(connection, actor, [taskId])[taskId].MayEdit)
            throw new ValidationError("AccessDenied", null, (task.ArchivedDate is null ? TaskRuleTexts.NotYours : TaskRuleTexts.IsArchived).ToString(texts));
        var record = Seen(connection, actor, recordType, recordId);
        if (isLinking && connection.Query<int>("""SELECT count(*)::int FROM "TaskRecords" WHERE "TaskId" = @taskId""", new { taskId }).Single() >= MostOfOneTask)
            throw new ValidationError("TooManyRecords", "RecordId", string.Format(CultureInfo.CurrentCulture, TaskRuleTexts.TooManyRecords.ToString(texts), MostOfOneTask));
        if (connection.Execute(isLinking
            ? """INSERT INTO "TaskRecords" ("TaskId", "RecordType", "RecordId", "InsertDate", "InsertUserId") VALUES (@taskId, @RecordType, @RecordId, @now, @UserId) ON CONFLICT DO NOTHING"""
            : """DELETE FROM "TaskRecords" WHERE "TaskId" = @taskId AND "RecordType" = @RecordType AND "RecordId" = @RecordId""",
            new { taskId, record.RecordType, record.RecordId, now = clock.GetUtcNow(), actor.UserId }) == 0)
            return;
        var key = $"{record.RecordType} {record.RecordId}";
        var isPrivate = task.Visibility == TaskVisibility.Private;
        log.Write(connection, AuditActions.Update, task.GetFields().RowIdentifier, taskId, isPrivate ? $"T-{taskId}" : task.Title,
            [isPrivate ? new() { Field = nameof(AuditFieldTexts.LinkedRecords), Type = FieldChange.Secret } : new() { Field = nameof(AuditFieldTexts.LinkedRecords), Old = isLinking ? null : key, New = isLinking ? key : null }]);
        events.Tell(uow, actor, task, [(isLinking ? TaskEventKinds.Linked : TaskEventKinds.Unlinked, new() { RecordType = record.RecordType, RecordId = record.RecordId })]);
    }
}
