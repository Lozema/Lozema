using System.Data;
using Lozema.Admin.Audit;

namespace Lozema.Admin.Tasks;

/// <summary>
/// What the parts of a task that have tables of their own do alike: checklists, dependencies and recurrence. They change nothing of the task
/// itself, so its version stays, and nobody who has it open is told that it changed.
/// </summary>
public sealed class TaskParts(TaskDesk desk, TaskEvents events, AuditLog log, ITextLocalizer texts)
{
    internal ITextLocalizer Texts => texts;

    /// <summary>Keeps the task as it is until the end of the transaction. It exists for this person, or this is refused.</summary>
    public TaskRow Lock(IDbConnection connection, TaskActor actor, int taskId, string? field = null)
    {
        connection.Execute("""SELECT 1 FROM "Tasks" WHERE "TaskId" = @taskId FOR UPDATE""", new { taskId });
        return TaskAccess.RightsTo(connection, actor, [taskId]).ContainsKey(taskId) ? desk.Seen(connection, actor, taskId, null) : throw Refuse("EntityNotFound", field, TaskRuleTexts.NoSuchTask);
    }

    /// <summary>The same, for somebody who may change the task.</summary>
    public TaskRow LockToChange(IDbConnection connection, TaskActor actor, int taskId)
    {
        var task = Lock(connection, actor, taskId);
        MustEdit(connection, actor, task);
        return task;
    }

    public void MustEdit(IDbConnection connection, TaskActor actor, TaskRow task)
    {
        ArgumentNullException.ThrowIfNull(task);
        var id = task.TaskId!.Value;
        if (!TaskAccess.RightsTo(connection, actor, [id])[id].MayEdit)
            throw Refuse("AccessDenied", null, task.ArchivedDate is null ? TaskRuleTexts.NotYours : TaskRuleTexts.IsArchived);
        MustBeOpen(connection, task);
    }

    /// <summary>Nothing changes in the archive.</summary>
    public void MustBeOpen(IDbConnection connection, TaskRow task)
    {
        ArgumentNullException.ThrowIfNull(task);
        if (task.ArchivedDate is not null)
            throw Refuse("IsArchived", null, TaskRuleTexts.IsArchived);
        if (task.ProjectId is int project && connection.Query<int>("""SELECT 1 FROM "Projects" WHERE "ProjectId" = @project AND "ArchivedDate" IS NOT NULL""", new { project }).Any())
            throw Refuse("ProjectIsArchived", null, TaskRuleTexts.ProjectIsArchived);
    }

    /// <summary>Writes the history of the task and the audit log. The log says of a private task only that something changed.</summary>
    /// <param name="kind">A word for "TaskEvents" that never changes.</param>
    public void Tell(IUnitOfWork uow, TaskActor actor, TaskRow task, string kind, IReadOnlyList<FieldChange> changes)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(task);
        ArgumentNullException.ThrowIfNull(changes);
        if (changes.Count == 0)
            return;
        var isPrivate = task.Visibility == TaskVisibility.Private;
        log.Write(uow.Connection, AuditActions.Update, task.GetFields().RowIdentifier, task.TaskId!.Value, isPrivate ? $"T-{task.TaskId}" : task.Title,
            isPrivate ? changes.DistinctBy(change => change.Field).Select(change => new FieldChange { Field = change.Field, Type = FieldChange.Secret }) : changes);
        events.Tell(uow, actor, task, [(kind, new() { Fields = changes })]);
    }

    public ValidationError Refuse(string code, string? field, LocalText text, params object[] parts)
    {
        ArgumentNullException.ThrowIfNull(text);
        return new(code, field, string.Format(CultureInfo.CurrentCulture, text.ToString(texts), parts));
    }
}
