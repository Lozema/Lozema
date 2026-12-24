using System.Text.Json;
using Lozema.Admin.Tasks;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-08.3: checklists, the items without which a task cannot be completed, and lists that are used again.</summary>
public sealed class TaskChecklistTests(AdminServer server)
{
    [Fact]
    public async Task An_open_required_item_blocks_the_completion()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var task = await mona.AddAsync(new { Title = "تسليم" });
        var list = await ListAsync(mona, task, "قبل التسليم");
        var needed = await ItemAsync(mona, list, new { Title = "  مراجعة  ", IsRequired = true });
        var other = await ItemAsync(mona, list, new { Title = "صور" });
        var done = await server.StatusAsync("done");

        var version = (await mona.ReadAsync(task)).GetProperty("Entity").GetProperty("Version").GetInt32();
        Assert.Equal("ChecklistOpen", await mona.RefusedAsync("Task/Update", new { TaskId = task, Version = version, Entity = new { StatusId = done } }));
        var many = await mona.OkAsync("Task/UpdateMany", new { TaskIds = new[] { task }, Entity = new { StatusId = done } });
        Assert.Equal("ChecklistOpen", Assert.Single(many.GetProperty("Failed").EnumerateArray()).GetProperty("ErrorCode").GetString());

        await mona.OkAsync("Checklist/Tick", new { ItemId = needed, IsDone = true });
        await mona.ChangeAsync(task, new { StatusId = done });
        // Nor can one be opened again under a completed task.
        Assert.Equal("TaskIsDone", await mona.RefusedAsync("Checklist/Tick", new { ItemId = needed, IsDone = false }));
        Assert.Equal("TaskIsDone", await mona.RefusedAsync("Checklist/ChangeItem", new { ItemId = other, Version = 1, Item = new { Title = "صور", IsRequired = true } }));
        Assert.Equal("TaskIsDone", await mona.RefusedAsync("Checklist/AddItem", new { ChecklistId = list, RequestId = Guid.NewGuid(), Item = new { Title = "جديد", IsRequired = true } }));

        var item = (await mona.OkAsync("Checklist/Of", new { TaskId = task })).GetProperty("Checklists")[0].GetProperty("Items")[0];
        Assert.Equal("مراجعة", item.GetProperty("Title").GetString());
        Assert.EndsWith("Z", item.GetProperty("DoneDate").GetString(), StringComparison.Ordinal);
        Assert.NotNull(item.GetProperty("DoneBy").GetString());
        var kinds = (await mona.OkAsync("Task/History", new { TaskId = task })).GetProperty("Events").EnumerateArray().Select(one => one.GetProperty("Kind").GetString());
        Assert.Equal(4, kinds.Count(kind => kind == "checklist"));
    }

    [Fact]
    public async Task The_last_item_and_the_completion_cannot_pass_each_other()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var done = await server.StatusAsync("done");
        for (var round = 0; round < 8; round++)
        {
            var task = await mona.AddAsync(new { Title = $"سباق {round}" });
            var item = await ItemAsync(mona, await ListAsync(mona, task, "قائمة"), new { Title = "إلزامي", IsRequired = true });
            await mona.OkAsync("Checklist/Tick", new { ItemId = item, IsDone = true });
            var answers = await Task.WhenAll(
                mona.SendAsync("Checklist/Tick", new { ItemId = item, IsDone = false }),
                mona.SendAsync("Task/Update", new { TaskId = task, Version = 1, Entity = new { StatusId = done } }));
            Assert.Single(answers, answer => answer.IsSuccessStatusCode);
            Assert.False(await server.Database.ReadAsync<bool>($"""
                SELECT EXISTS (SELECT 1 FROM "Tasks" t JOIN "TaskChecklists" l USING ("TaskId") JOIN "TaskCheckItems" i USING ("ChecklistId") WHERE t."TaskId" = {task} AND t."State" = 'done' AND i."DoneDate" IS NULL)
                """));
        }
    }

    [Fact]
    public async Task An_item_is_for_somebody_who_sees_the_task_and_that_person_may_complete_it()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPermissions.View);
        using var stranger = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var task = await mona.AddAsync(new { Title = "مشتركة", Visibility = "people", ReviewerIds = new[] { omar.UserId } });
        var list = await ListAsync(mona, task, "قائمة");
        Assert.Equal("PersonCannotOpen", await mona.RefusedAsync("Checklist/AddItem", new { ChecklistId = list, RequestId = Guid.NewGuid(), Item = new { Title = "x", AssigneeId = stranger.UserId } }));
        Assert.Equal("NoSuchPerson", await mona.RefusedAsync("Checklist/AddItem", new { ChecklistId = list, RequestId = Guid.NewGuid(), Item = new { Title = "x", AssigneeId = 999999 } }));
        var his = await ItemAsync(mona, list, new { Title = "لعمر", AssigneeId = omar.UserId });
        var hers = await ItemAsync(mona, list, new { Title = "لمنى" });

        // Omar may only look at the task, and complete what is his.
        await omar.OkAsync("Checklist/Tick", new { ItemId = his, IsDone = true });
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Checklist/Tick", new { ItemId = hers, IsDone = true }));
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Checklist/RemoveItem", new { ItemId = his }));
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Checklist/Add", new { TaskId = task, Name = "x", RequestId = Guid.NewGuid() }));

        foreach (var (service, request) in new (string, object)[]
        {
            ("Of", new { TaskId = task }), ("Add", new { TaskId = task, Name = "x", RequestId = Guid.NewGuid() }), ("Rename", new { ChecklistId = list, Name = "x", Version = 1 }), ("Remove", new { ChecklistId = list }),
            ("AddItem", new { ChecklistId = list, RequestId = Guid.NewGuid(), Item = new { Title = "x" } }), ("ChangeItem", new { ItemId = his, Version = 1, Item = new { Title = "x" } }), ("Tick", new { ItemId = his, IsDone = false }),
            ("RemoveItem", new { ItemId = his }), ("MoveItem", new { ItemId = his, ChecklistId = list }),
        })
            Assert.Equal("EntityNotFound", await stranger.RefusedAsync($"Checklist/{service}", request));

        await mona.OkAsync("Task/Archive", new { TaskIds = new[] { task } });
        Assert.Equal("IsArchived", await omar.RefusedAsync("Checklist/Tick", new { ItemId = his, IsDone = false }));
        Assert.Equal("AccessDenied", await mona.RefusedAsync("Checklist/Remove", new { ChecklistId = list }));
    }

    [Fact]
    public async Task Items_change_move_and_are_not_written_over()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var task = await mona.AddAsync(new { Title = "ترتيب" });
        var (one, two) = (await ListAsync(mona, task, "أولى"), await ListAsync(mona, task, "ثانية"));
        var (a, b, c) = (await ItemAsync(mona, one, new { Title = "a" }), await ItemAsync(mona, one, new { Title = "b" }), await ItemAsync(mona, one, new { Title = "c" }));
        await mona.OkAsync("Checklist/MoveItem", new { ItemId = c, ChecklistId = one, AfterId = a });
        Assert.Equal(["a", "c", "b"], await TitlesAsync(0));
        await mona.OkAsync("Checklist/MoveItem", new { ItemId = b, ChecklistId = one });
        Assert.Equal(["b", "a", "c"], await TitlesAsync(0));
        await mona.OkAsync("Checklist/MoveItem", new { ItemId = a, ChecklistId = two });
        Assert.Equal(["b", "c"], await TitlesAsync(0));
        Assert.Equal(["a"], await TitlesAsync(1));
        var foreign = await ListAsync(mona, await mona.AddAsync(new { Title = "أخرى" }), "بعيدة");
        Assert.Equal("EntityNotFound", await mona.RefusedAsync("Checklist/MoveItem", new { ItemId = a, ChecklistId = foreign }));

        await mona.OkAsync("Checklist/ChangeItem", new { ItemId = a, Version = 1, Item = new { Title = "A", DueDate = "2027-02-01" } });
        Assert.Equal("ConcurrencyConflict", await mona.RefusedAsync("Checklist/ChangeItem", new { ItemId = a, Version = 1, Item = new { Title = "B" } }));
        Assert.Equal("TitleNeeded", await mona.RefusedAsync("Checklist/ChangeItem", new { ItemId = a, Version = 2, Item = new { Title = " " } }));

        // The same request again adds nothing.
        var request = new { ChecklistId = two, RequestId = Guid.NewGuid(), Item = new { Title = "مرة واحدة" } };
        Assert.Equal((await mona.OkAsync("Checklist/AddItem", request)).GetProperty("Id").GetInt32(), (await mona.OkAsync("Checklist/AddItem", request)).GetProperty("Id").GetInt32());
        Assert.Equal(["A", "مرة واحدة"], await TitlesAsync(1));

        async Task<List<string?>> TitlesAsync(int list) =>
            [.. (await mona.OkAsync("Checklist/Of", new { TaskId = task })).GetProperty("Checklists")[list].GetProperty("Items").EnumerateArray().Select(item => item.GetProperty("Title").GetString())];
    }

    [Fact]
    public async Task A_list_is_saved_shared_and_used_again()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var keeper = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, ChecklistPermissions.Templates]);
        var items = new object[] { new { Title = "العقد", IsRequired = true }, new { Title = "الختم" } };
        var own = (await mona.OkAsync("Checklist/SaveTemplate", new { RequestId = Guid.NewGuid(), Entity = new { Name = "استلام", Items = items } })).GetProperty("Id").GetInt32();
        Assert.Equal("AccessDenied", await mona.RefusedAsync("Checklist/SaveTemplate", new { RequestId = Guid.NewGuid(), Entity = new { Name = "للجميع", IsShared = true, Items = items } }));
        var shared = (await keeper.OkAsync("Checklist/SaveTemplate", new { RequestId = Guid.NewGuid(), Entity = new { Name = "للجميع", IsShared = true, Items = items } })).GetProperty("Id").GetInt32();

        var seen = (await omar.OkAsync("Checklist/Templates", new { })).GetProperty("Templates").EnumerateArray().ToList();
        Assert.Contains(seen, one => one.GetProperty("TemplateId").GetInt32() == shared && !one.GetProperty("MayChange").GetBoolean());
        Assert.DoesNotContain(seen, one => one.GetProperty("TemplateId").GetInt32() == own);

        var task = await omar.AddAsync(new { Title = "مهمة" });
        Assert.Equal("EntityNotFound", await omar.RefusedAsync("Checklist/UseTemplate", new { TemplateId = own, TaskId = task, RequestId = Guid.NewGuid() }));
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Checklist/RemoveTemplate", new { TemplateId = shared }));
        await omar.OkAsync("Checklist/UseTemplate", new { TemplateId = shared, TaskId = task, RequestId = Guid.NewGuid() });
        await keeper.OkAsync("Checklist/SaveTemplate", new { TemplateId = shared, Version = 1, Entity = new { Name = "أخرى", IsShared = true, Items = items[..1] } });
        Assert.Equal("ConcurrencyConflict", await keeper.RefusedAsync("Checklist/SaveTemplate", new { TemplateId = shared, Version = 1, Entity = new { Name = "x", IsShared = true, Items = items } }));
        await keeper.OkAsync("Checklist/RemoveTemplate", new { TemplateId = shared });
        // Shared ones stand in the audit log, and the one of a single person does not.
        Assert.Equal("Insert Update Delete", await server.Database.ReadAsync<string>($"""SELECT string_agg("Action", ' ' ORDER BY "AuditEntryId") FROM "AuditEntries" WHERE "RecordType" = '{ChecklistTemplates.RecordType}' AND "RecordId" = '{shared}'"""));
        Assert.Equal(0, await server.Database.ReadAsync<int>($"""SELECT count(*)::int FROM "AuditEntries" WHERE "RecordType" = '{ChecklistTemplates.RecordType}' AND "RecordId" = '{own}'"""));
        // What was made from it stays as it was.
        var list = Assert.Single((await omar.OkAsync("Checklist/Of", new { TaskId = task })).GetProperty("Checklists").EnumerateArray());
        Assert.Equal("للجميع", list.GetProperty("Name").GetString());
        Assert.Equal([("العقد", true), ("الختم", false)], list.GetProperty("Items").EnumerateArray().Select(item => (item.GetProperty("Title").GetString()!, item.GetProperty("IsRequired").GetBoolean())));
    }

    private static async Task<int> ListAsync(TaskPerson person, int task, string name) => (await person.OkAsync("Checklist/Add", new { TaskId = task, Name = name, RequestId = Guid.NewGuid() })).GetProperty("Id").GetInt32();
    private static async Task<int> ItemAsync(TaskPerson person, int list, object item) => (await person.OkAsync("Checklist/AddItem", new { ChecklistId = list, RequestId = Guid.NewGuid(), Item = item })).GetProperty("Id").GetInt32();
}
