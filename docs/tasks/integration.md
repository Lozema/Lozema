# Using tasks from another module

## Records that tasks can belong to

Write one provider for each kind of record and register it. Those for products, orders and refunds are in `Modules/Tasks/Records/`.

```csharp
public sealed class SupplierRecords : ITaskRecordProvider
{
    // Stored with each link: never change it.
    public string RecordType => "Purchasing.Supplier";
    public LocalText Name => PurchasingTexts.Supplier;

    public IEnumerable<TaskRecord> Read(IDbConnection connection, TaskActor actor, IReadOnlyCollection<string> recordIds)
    {
        // The rights of the actor, not of the request: a job may ask for somebody else.
        if (!actor.Has(SupplierPermissions.View))
            return [];
        var ids = recordIds.Select(id => int.TryParse(id, NumberStyles.None, CultureInfo.InvariantCulture, out var number) ? number : 0).ToArray();
        return connection.Query<SupplierRow>("""SELECT "SupplierId", "Name" FROM "Suppliers" WHERE "SupplierId" = ANY(@ids)""", new { ids })
            .Select(one => new TaskRecord(RecordType, $"{one.SupplierId}", one.Name!, null, $"/suppliers/{one.SupplierId}", "users"));
    }
}

services.AddSingleton<ITaskRecordProvider, SupplierRecords>();
```

Rules:

- `Read` gets several keys at once and asks the database once.
- It leaves out what does not exist and what the actor may not see. The caller cannot tell one from the other, and must not.
- A kind without a provider does not exist, whatever a request says. When a module is taken away its links stay stored and are not shown.

Tasks of a record: `Task/List` with `Filter: { RecordType, RecordId }`. The answer, and so every count, holds only what the reader sees. A new task that belongs to a record: `Task/Create` with `Records: [{ RecordType, RecordId }]`.

### The tasks on the page of a record

One line at the end of the page shows them, with the numbers of open and overdue ones, a button for a new task and one that links a task that exists:

```html
<partial name="~/Modules/Tasks/Records/_RecordTasks.cshtml" model='new RecordPlace("Purchasing.Supplier", $"{Model.SupplierId}")' />
```

Whoever may not see tasks gets nothing. The page needs `_LozemaBridge` in its head and shows messages with `<Toasts />`. For a record that opens in a panel, give the partial the kind alone (`new RecordPlace("Sales.Refund")`) and load the component `Records/RecordTasks.tsx` in the panel, as `RefundPanel.tsx` does.

A return has no page and no kind of its own: its tasks belong to the order.

## Content that is copied with a task

A part that keeps something for a task, such as a checklist, adds an `ITaskPlanPart` (`Templates/TaskPlan.cs`). Then its content goes along when a task or a project is copied, or becomes a template. It names tasks by keys of the plan, checks what it gets as it would check a request, and runs in the transaction of the copy.

## Values in a table of its own

A part that lets people change something about a task in its own table calls `TaskDesk.Note` first. That asks for the right, holds the task, compares the version, and writes the audit log and the history. `Fields/TaskFieldValues.cs` is the example.

## Taking part in changes

```csharp
public sealed class ChecklistRule : ITaskListener
{
    public void Check(IUnitOfWork uow, TaskActor actor, TaskRow? before, TaskRow after)
    {
        if (after.State == TaskState.Done && before?.State != TaskState.Done && HasOpenPoints(uow.Connection, after.TaskId))
            throw new ValidationError("ChecklistOpen", "StatusId", "…");
    }
}

services.AddSingleton<ITaskListener, ChecklistRule>();
```

`Check` runs before a change is stored and can refuse it. `Happened` runs after, in the same transaction, with the events. It holds for every way a task changes: page, several at once, rule or job. Work that takes long, or may fail alone, reads `TaskEvents` in a job, beginning after the last `EventId` it handled.

A program of the server changes a task through `TaskDesk`, with the person it acts for: `desk.Update(uow, actors.Of(connection, userId), taskId, wish, version: null)`. It never writes the tables itself.

## Something that tasks have: `ITaskFact`

A part that knows something about tasks, such as files or a checklist, registers an `ITaskFact`. Then the search finds it with `has:…`, in both languages, and the cards of the board can show its numbers. With `Blocks` it also counts for `blocked:true`.

- `Condition` is SQL about one task. It holds numbers of the server only, never a text from a request, and nothing that the reader may not see may count, or the search would tell of it.
- The tables in it need names that the query around it does not use.
- `Counts` is SQL that counts for all cards. The board asks all facts together with one question to the database. `TaskQuestionsTests` allows 12 for the whole board.

## An answer with tasks: `ITaskAnswer`

A service that answers with tasks implements `ITaskAnswer` and ends with `TaskLists.Finish`. This adds people, tags, own fields, and whether the reader may change each task, with four questions to the database for any number of tasks.

## Modules in packages

A module of the [module kit](../modules/README.md) names its kinds of records in `module.json` and reads them by key. Only data passes between it and the application, also when it runs in a process of its own. How a module does it: [Tasks of your records](../modules/guide.md#tasks-of-your-records).

The application does the rest, in `Records/ModuleRecords.cs`:

- The type of a link is `<id of the module>/<kind>`, such as `example.announcements/announcement`.
- The page that shows a record gets its tasks below it, outside the closed frame of a module that runs apart.
- The module is asked with the rights of the person, or of the person a rule acts for. The answer is cut to what was asked for, and the address is always a page of the same module.
- A module that is switched off, fails, or needs more than three seconds has no records for the moment. The task opens without them.
