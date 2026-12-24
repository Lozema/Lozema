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
<partial name="~/Modules/Tasks/Records/_RecordTasks.cshtml" model='$"Purchasing.Supplier/{Model.SupplierId}"' />
```

Whoever may not see tasks gets nothing. The page needs `_LozemaBridge` in its head and shows messages with `<Toasts />`. For a record that opens in a panel, give the partial the kind alone (`"Sales.Refund"`) and load the component `Records/RecordTasks.tsx` in the panel, as `RefundPanel.tsx` does.

A return has no page and no kind of its own: its tasks belong to the order.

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

## Modules in packages

A module of the [module kit](../modules/README.md) passes only data between itself and the application, also when it runs in a process of its own. The bridge that makes its records known to `ITaskRecordProvider` is planned as TM-16.3 and does not exist yet. Until then only code inside the application can register a provider.
