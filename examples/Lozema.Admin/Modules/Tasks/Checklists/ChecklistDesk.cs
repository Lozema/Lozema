using System.Data;
using Lozema.Admin.Audit;

namespace Lozema.Admin.Tasks;

public sealed class CheckItem
{
    public int ItemId { get; set; }
    public int ChecklistId { get; set; }
    public string Title { get; set; } = "";
    /// <summary>The task cannot be completed while it is open.</summary>
    public bool IsRequired { get; set; }
    public int? AssigneeId { get; set; }
    public string? AssigneeName { get; set; }
    public DateOnly? DueDate { get; set; }
    public DateTime? DoneDate { get; set; }
    public string? DoneBy { get; set; }
    public int Version { get; set; }
}

public sealed class Checklist
{
    public int ChecklistId { get; set; }
    public string Name { get; set; } = "";
    public int Version { get; set; }
    public IReadOnlyList<CheckItem> Items { get; set; } = [];
}

/// <summary>What a person writes into an item. The whole of it, not only what changed.</summary>
public sealed class CheckItemWish
{
    public string? Title { get; set; }
    public bool IsRequired { get; set; }
    public int? AssigneeId { get; set; }
    public DateOnly? DueDate { get; set; }
}

/// <summary>
/// TM-08.3. The only place that writes checklists. Every change locks the task first, so the last required item and the completion of the
/// task cannot pass each other.
/// </summary>
public sealed class ChecklistDesk(TaskParts parts, TaskActors actors, ITextLocalizer texts, TimeProvider clock)
{
    /// <summary>In "TaskEvents".</summary>
    public const string EventKind = "checklist";
    public const int LongestName = 100, LongestTitle = 300, MostLists = 20, MostItems = 200;

    private const string ItemColumns = """
        i."ItemId", i."ChecklistId", i."Title", i."IsRequired", i."AssigneeId", a."DisplayName" AS "AssigneeName", i."DueDate", i."DoneDate", d."DisplayName" AS "DoneBy", i."Version"
        FROM "TaskCheckItems" i LEFT JOIN "Users" a ON a."UserId" = i."AssigneeId" LEFT JOIN "Users" d ON d."UserId" = i."DoneUserId"
        """;

    /// <summary>The caller has asked already whether the reader may see the task.</summary>
    public static IReadOnlyList<Checklist> Read(IDbConnection connection, int taskId)
    {
        var lists = connection.Query<Checklist>("""SELECT "ChecklistId", "Name", "Version" FROM "TaskChecklists" WHERE "TaskId" = @taskId ORDER BY "Position", "ChecklistId" """, new { taskId }).ToList();
        var items = connection.Query<CheckItem>($"""SELECT {ItemColumns} WHERE i."ChecklistId" = ANY(@ids) ORDER BY i."Position", i."ItemId" """, new { ids = lists.Select(list => list.ChecklistId).ToArray() }).ToLookup(item => item.ChecklistId);
        foreach (var list in lists)
        {
            list.Items = [.. items[list.ChecklistId]];
            foreach (var item in list.Items)
                item.DoneDate = item.DoneDate is { } moment ? DateTime.SpecifyKind(moment, DateTimeKind.Utc) : null;
        }
        return lists;
    }

    public int AddList(IUnitOfWork uow, TaskActor actor, int taskId, string? name)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var task = parts.LockToChange(uow.Connection, actor, taskId);
        return AddList(uow, actor, task, name);
    }

    private int AddList(IUnitOfWork uow, TaskActor actor, TaskRow task, string? name)
    {
        var values = new { task.TaskId, name = NameOf(name) };
        if (uow.Connection.Query<int>("""SELECT count(*)::int FROM "TaskChecklists" WHERE "TaskId" = @TaskId""", values).Single() >= MostLists)
            throw parts.Refuse("TooMany", null, ChecklistTexts.TooManyLists, MostLists);
        var id = uow.Connection.Query<int>("""
            INSERT INTO "TaskChecklists" ("TaskId", "Name", "Position") VALUES (@TaskId, @name, (SELECT COALESCE(max("Position"), 0) + 1 FROM "TaskChecklists" WHERE "TaskId" = @TaskId)) RETURNING "ChecklistId"
            """, values).Single();
        Tell(uow, actor, task, nameof(AuditFieldTexts.Checklist), null, values.name);
        return id;
    }

    public void RenameList(IUnitOfWork uow, TaskActor actor, int checklistId, string? name, int? version)
    {
        var (task, list) = LockList(uow, actor, checklistId);
        MustBe(version, list.Version);
        var text = NameOf(name);
        if (text == list.Name)
            return;
        uow.Connection.Execute("""UPDATE "TaskChecklists" SET "Name" = @text, "Version" = "Version" + 1 WHERE "ChecklistId" = @checklistId""", new { checklistId, text });
        Tell(uow, actor, task, nameof(AuditFieldTexts.Checklist), list.Name, text);
    }

    public void RemoveList(IUnitOfWork uow, TaskActor actor, int checklistId)
    {
        var (task, list) = LockList(uow, actor, checklistId);
        uow.Connection.Execute("""DELETE FROM "TaskChecklists" WHERE "ChecklistId" = @checklistId""", new { checklistId });
        Tell(uow, actor, task, nameof(AuditFieldTexts.Checklist), list.Name, null);
    }

    public int AddItem(IUnitOfWork uow, TaskActor actor, int checklistId, CheckItemWish wish)
    {
        ArgumentNullException.ThrowIfNull(wish);
        var (task, _) = LockList(uow, actor, checklistId);
        Settle(uow.Connection, actor, task, null, wish);
        MayStayOpen(task, wish.IsRequired);
        if (uow.Connection.Query<int>("""SELECT count(*)::int FROM "TaskCheckItems" WHERE "ChecklistId" = @checklistId""", new { checklistId }).Single() >= MostItems)
            throw parts.Refuse("TooMany", null, ChecklistTexts.TooManyItems, MostItems);
        var id = uow.Connection.Query<int>("""
            INSERT INTO "TaskCheckItems" ("ChecklistId", "Title", "IsRequired", "AssigneeId", "DueDate", "Position")
            VALUES (@checklistId, @Title, @IsRequired, @AssigneeId, @DueDate, (SELECT COALESCE(max("Position"), 0) + 1 FROM "TaskCheckItems" WHERE "ChecklistId" = @checklistId)) RETURNING "ItemId"
            """, new { checklistId, wish.Title, wish.IsRequired, wish.AssigneeId, wish.DueDate }).Single();
        Tell(uow, actor, task, nameof(AuditFieldTexts.CheckItem), null, wish.Title);
        return id;
    }

    public void ChangeItem(IUnitOfWork uow, TaskActor actor, int itemId, CheckItemWish wish, int? version)
    {
        ArgumentNullException.ThrowIfNull(wish);
        var (task, item) = LockItem(uow, actor, itemId);
        parts.MustEdit(uow.Connection, actor, task);
        MustBe(version, item.Version);
        Settle(uow.Connection, actor, task, item, wish);
        MayStayOpen(task, wish.IsRequired && item.DoneDate is null && !item.IsRequired);
        var (before, after) = (Line(item.Title, item.IsRequired, item.AssigneeId, item.DueDate), Line(wish.Title!, wish.IsRequired, wish.AssigneeId, wish.DueDate));
        if (before == after)
            return;
        uow.Connection.Execute("""
            UPDATE "TaskCheckItems" SET "Title" = @Title, "IsRequired" = @IsRequired, "AssigneeId" = @AssigneeId, "DueDate" = @DueDate, "Version" = "Version" + 1 WHERE "ItemId" = @itemId
            """, new { itemId, wish.Title, wish.IsRequired, wish.AssigneeId, wish.DueDate });
        Tell(uow, actor, task, nameof(AuditFieldTexts.CheckItem), before, after);

        static string Line(string title, bool isRequired, int? person, DateOnly? due) =>
            string.Join(" · ", new[] { title, isRequired ? "!" : null, person is null ? null : $"#{person}", due?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) }.OfType<string>());
    }

    public void RemoveItem(IUnitOfWork uow, TaskActor actor, int itemId)
    {
        var (task, item) = LockItem(uow, actor, itemId);
        parts.MustEdit(uow.Connection, actor, task);
        uow.Connection.Execute("""DELETE FROM "TaskCheckItems" WHERE "ItemId" = @itemId""", new { itemId });
        Tell(uow, actor, task, nameof(AuditFieldTexts.CheckItem), item.Title, null);
    }

    /// <summary>Whoever may change the task, and the one it is assigned to.</summary>
    public void Tick(IUnitOfWork uow, TaskActor actor, int itemId, bool isDone)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        var (task, item) = LockItem(uow, actor, itemId);
        if (item.AssigneeId == actor.UserId)
            parts.MustBeOpen(uow.Connection, task);
        else if (task.ArchivedDate is null && !TaskAccess.RightsTo(uow.Connection, actor, [task.TaskId!.Value])[task.TaskId.Value].MayEdit)
            throw parts.Refuse("AccessDenied", null, ChecklistTexts.NotYourItem);
        else
            parts.MustEdit(uow.Connection, actor, task);
        if (item.DoneDate is not null == isDone)
            return;
        MayStayOpen(task, !isDone && item.IsRequired);
        // The version stays: whoever corrects the text at this moment writes over nothing.
        uow.Connection.Execute("""UPDATE "TaskCheckItems" SET "DoneDate" = @at, "DoneUserId" = @by WHERE "ItemId" = @itemId""",
            new { itemId, at = isDone ? clock.GetUtcNow() : (DateTimeOffset?)null, by = isDone ? actor.UserId : (int?)null });
        Tell(uow, actor, task, nameof(AuditFieldTexts.CheckItemDone), isDone ? null : item.Title, isDone ? item.Title : null);
    }

    /// <summary>Another place in its list or in another list of the same task.</summary>
    /// <param name="afterId">The item right above the new place. Null for the first place.</param>
    public void MoveItem(IUnitOfWork uow, TaskActor actor, int itemId, int checklistId, int? afterId)
    {
        var (task, item) = LockItem(uow, actor, itemId);
        parts.MustEdit(uow.Connection, actor, task);
        var target = checklistId == item.ChecklistId || uow.Connection.Query<int>("""SELECT 1 FROM "TaskChecklists" WHERE "ChecklistId" = @checklistId AND "TaskId" = @TaskId""", new { checklistId, task.TaskId }).Any()
            ? checklistId : throw parts.Refuse("EntityNotFound", null, ChecklistTexts.NoSuchList);
        if (afterId == itemId)
            return;
        var order = uow.Connection.Query<int>("""SELECT "ItemId" FROM "TaskCheckItems" WHERE "ChecklistId" = @target ORDER BY "Position", "ItemId" """, new { target }).Where(id => id != itemId).ToList();
        if (order.Count >= MostItems)
            throw parts.Refuse("TooMany", null, ChecklistTexts.TooManyItems, MostItems);
        var place = afterId is int above ? order.IndexOf(above) + 1 : 0;
        if (afterId is not null && place == 0)
            throw parts.Refuse("EntityNotFound", null, ChecklistTexts.NoSuchItem);
        order.Insert(place, itemId);
        uow.Connection.Execute("""
            UPDATE "TaskCheckItems" i SET "ChecklistId" = @target, "Position" = o.place FROM unnest(@order) WITH ORDINALITY o (id, place) WHERE i."ItemId" = o.id
            """, new { target, order = order.ToArray() });
    }

    /// <summary>A copy of every list, with nothing done, for the next task of a series. An item of somebody who does not see the new task belongs to nobody.</summary>
    internal static void Copy(IDbConnection connection, TaskActors actors, int fromTaskId, int toTaskId)
    {
        foreach (var list in Read(connection, fromTaskId))
        {
            var id = connection.Query<int>("""
                INSERT INTO "TaskChecklists" ("TaskId", "Name", "Position") SELECT @toTaskId, "Name", "Position" FROM "TaskChecklists" WHERE "ChecklistId" = @ChecklistId RETURNING "ChecklistId"
                """, new { toTaskId, list.ChecklistId }).Single();
            connection.Execute("""
                INSERT INTO "TaskCheckItems" ("ChecklistId", "Title", "IsRequired", "AssigneeId", "Position") SELECT @id, "Title", "IsRequired", "AssigneeId", "Position" FROM "TaskCheckItems" WHERE "ChecklistId" = @ChecklistId
                """, new { id, list.ChecklistId });
        }
        LeaveStrangers(connection, actors, toTaskId);
    }

    /// <summary>An item of somebody who is gone, or who does not see the task, belongs to nobody.</summary>
    internal static void LeaveStrangers(IDbConnection connection, TaskActors actors, int toTaskId)
    {
        var strangers = connection.Query<int>("""SELECT DISTINCT i."AssigneeId" FROM "TaskCheckItems" i JOIN "TaskChecklists" l USING ("ChecklistId") WHERE l."TaskId" = @toTaskId AND i."AssigneeId" IS NOT NULL""", new { toTaskId })
            .ToList().Where(person => NameOf(connection, person) is null || !MaySee(connection, actors, person, toTaskId)).ToArray();
        if (strangers.Length > 0)
            connection.Execute("""UPDATE "TaskCheckItems" SET "AssigneeId" = NULL WHERE "AssigneeId" = ANY(@strangers) AND "ChecklistId" IN (SELECT "ChecklistId" FROM "TaskChecklists" WHERE "TaskId" = @toTaskId)""", new { strangers, toTaskId });
    }

    /// <summary>Null for somebody who is not there any more.</summary>
    private static string? NameOf(IDbConnection connection, int person) => connection.Query<string>("""SELECT "DisplayName" FROM "Users" WHERE "UserId" = @person AND "IsActive" = 1""", new { person }).FirstOrDefault();

    private static bool MaySee(IDbConnection connection, TaskActors actors, int person, int taskId)
    {
        var other = actors.Of(connection, person);
        return other.Has(TaskPermissions.View) && TaskAccess.RightsTo(connection, other, [taskId]).ContainsKey(taskId);
    }

    /// <summary>A new list with the items of a ready one.</summary>
    public int AddReady(IUnitOfWork uow, TaskActor actor, int taskId, ChecklistTemplate ready)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(ready);
        var task = parts.LockToChange(uow.Connection, actor, taskId);
        MayStayOpen(task, ready.Items.Exists(item => item.IsRequired));
        var id = AddList(uow, actor, task, ready.Name);
        uow.Connection.Execute("""
            INSERT INTO "TaskCheckItems" ("ChecklistId", "Title", "IsRequired", "Position") SELECT @id, "Title", "IsRequired", "Position" FROM "ChecklistTemplateItems" WHERE "TemplateId" = @TemplateId
            """, new { id, ready.TemplateId });
        return id;
    }

    private (TaskRow Task, Checklist List) LockList(IUnitOfWork uow, TaskActor actor, int checklistId)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var taskId = uow.Connection.Query<int?>("""SELECT "TaskId" FROM "TaskChecklists" WHERE "ChecklistId" = @checklistId""", new { checklistId }).FirstOrDefault() ?? throw parts.Refuse("EntityNotFound", null, ChecklistTexts.NoSuchList);
        // Whoever does not see the task learns the same as for a list that is not there.
        if (!TaskAccess.RightsTo(uow.Connection, actor, [taskId]).ContainsKey(taskId))
            throw parts.Refuse("EntityNotFound", null, ChecklistTexts.NoSuchList);
        var task = parts.LockToChange(uow.Connection, actor, taskId);
        return (task, uow.Connection.Query<Checklist>("""SELECT "ChecklistId", "Name", "Version" FROM "TaskChecklists" WHERE "ChecklistId" = @checklistId""", new { checklistId }).FirstOrDefault()
            ?? throw parts.Refuse("EntityNotFound", null, ChecklistTexts.NoSuchList));
    }

    private (TaskRow Task, CheckItem Item) LockItem(IUnitOfWork uow, TaskActor actor, int itemId)
    {
        ArgumentNullException.ThrowIfNull(uow);
        var taskId = uow.Connection.Query<int?>("""SELECT l."TaskId" FROM "TaskCheckItems" i JOIN "TaskChecklists" l USING ("ChecklistId") WHERE i."ItemId" = @itemId""", new { itemId }).FirstOrDefault()
            ?? throw parts.Refuse("EntityNotFound", null, ChecklistTexts.NoSuchItem);
        if (!TaskAccess.RightsTo(uow.Connection, actor, [taskId]).ContainsKey(taskId))
            throw parts.Refuse("EntityNotFound", null, ChecklistTexts.NoSuchItem);
        var task = parts.Lock(uow.Connection, actor, taskId);
        return (task, uow.Connection.Query<CheckItem>($"""SELECT {ItemColumns} WHERE i."ItemId" = @itemId""", new { itemId }).FirstOrDefault() ?? throw parts.Refuse("EntityNotFound", null, ChecklistTexts.NoSuchItem));
    }

    private void Settle(IDbConnection connection, TaskActor actor, TaskRow task, CheckItem? before, CheckItemWish wish)
    {
        wish.Title = wish.Title.TrimToNull();
        if (wish.Title is null || wish.Title.Length > LongestTitle)
            throw parts.Refuse("TitleNeeded", nameof(CheckItemWish.Title), ChecklistTexts.ItemTitle, LongestTitle);
        if (wish.AssigneeId is not int person || person == before?.AssigneeId)
            return;
        if (person != actor.UserId && !actor.Has(TaskPermissions.Assign))
            throw parts.Refuse("AccessDenied", nameof(CheckItemWish.AssigneeId), TaskRuleTexts.MayNotAssign);
        var name = NameOf(connection, person) ?? throw parts.Refuse("NoSuchPerson", nameof(CheckItemWish.AssigneeId), TaskRuleTexts.NoSuchPerson);
        // An item opens no task: whoever gets one must see the task already.
        if (!MaySee(connection, actors, person, task.TaskId!.Value))
            throw parts.Refuse("PersonCannotOpen", nameof(CheckItemWish.AssigneeId), ChecklistTexts.CannotSee, name);
    }

    private void MayStayOpen(TaskRow task, bool isOpenAndRequired)
    {
        if (isOpenAndRequired && task.State == TaskState.Done)
            throw parts.Refuse("TaskIsDone", nameof(CheckItemWish.IsRequired), ChecklistTexts.IsDone);
    }

    private void MustBe(int? version, int stored)
    {
        if (version is null)
            throw new ValidationError("Required", "Version", "Version is needed.");
        if (version != stored)
            throw DataValidation.ConcurrencyConflictError(texts);
    }

    private string NameOf(string? name) => name.TrimToNull() is { Length: <= LongestName } text ? text : throw parts.Refuse("NameNeeded", nameof(Checklist.Name), TaskRuleTexts.NameNeeded, LongestName);

    private void Tell(IUnitOfWork uow, TaskActor actor, TaskRow task, string field, string? old, string? now) => parts.Tell(uow, actor, task, EventKind, [new() { Field = field, Old = old, New = now }]);
}

/// <summary>A task with an open required item cannot be completed, whichever page, rule or job tries.</summary>
public sealed class ChecklistRule(ITextLocalizer texts) : ITaskListener
{
    public void Check(IUnitOfWork uow, TaskActor actor, TaskRow? before, TaskRow after)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(after);
        if (before?.TaskId is not int id || after.State != TaskState.Done || before.State == TaskState.Done)
            return;
        var open = uow.Connection.Query<int>("""
            SELECT count(*)::int FROM "TaskChecklists" l JOIN "TaskCheckItems" i USING ("ChecklistId") WHERE l."TaskId" = @id AND i."IsRequired" AND i."DoneDate" IS NULL
            """, new { id }).Single();
        if (open > 0)
            throw new ValidationError("ChecklistOpen", nameof(TaskRow.StatusId), string.Format(CultureInfo.CurrentCulture, ChecklistTexts.OpenItems.ToString(texts), open));
    }
}
