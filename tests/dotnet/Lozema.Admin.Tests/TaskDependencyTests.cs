using System.Text.Json;
using Lozema.Admin.Tasks;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-08.4: which task waits for which.</summary>
public sealed class TaskDependencyTests(AdminServer server)
{
    [Fact]
    public async Task A_circle_is_refused_however_long_it_is()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var tasks = new List<int>();
        for (var index = 0; index < 4; index++)
            tasks.Add(await mona.AddAsync(new { Title = $"مهمة {index}" }));
        var link = await LinkAsync(mona, tasks[1], tasks[0]);
        await LinkAsync(mona, tasks[2], tasks[1]);
        await LinkAsync(mona, tasks[3], tasks[2]);
        Assert.Equal("Circle", await Refused(tasks[0], tasks[3]));
        Assert.Equal("Circle", await Refused(tasks[0], tasks[1]));
        Assert.Equal("Circle", await Refused(tasks[0], tasks[0]));
        Assert.Equal("AlreadyThere", await Refused(tasks[1], tasks[0]));
        Assert.Equal("WrongValue", await mona.RefusedAsync("Dependency/Add", new { TaskId = tasks[3], BeforeId = tasks[0], Kind = "xx" }));
        Assert.Equal("WrongValue", await mona.RefusedAsync("Dependency/Add", new { TaskId = tasks[3], BeforeId = tasks[0], LagDays = 366 }));
        await mona.OkAsync("Dependency/Remove", new { DependencyId = link });
        await LinkAsync(mona, tasks[0], tasks[3]);

        var child = await mona.AddAsync(new { Title = "فرعية", ParentId = tasks[0] });
        Assert.Equal("OwnTree", await Refused(child, tasks[0]));
        Assert.Equal("OwnTree", await Refused(tasks[0], child));

        Task<string?> Refused(int task, int before) => mona.RefusedAsync("Dependency/Add", new { TaskId = task, BeforeId = before });
    }

    [Fact]
    public async Task Two_people_who_build_a_circle_at_once_do_not_finish_it()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new { Visibility = "private", Members = new[] { new { omar.UserId, Role = "member" } } });
        for (var round = 0; round < 8; round++)
        {
            var (a, b, c) = (await mona.AddAsync(new { Title = "a", ProjectId = project }), await mona.AddAsync(new { Title = "b", ProjectId = project }), await mona.AddAsync(new { Title = "c", ProjectId = project }));
            var answers = await Task.WhenAll(mona.SendAsync("Dependency/Add", new { TaskId = b, BeforeId = a }), omar.SendAsync("Dependency/Add", new { TaskId = c, BeforeId = b }), mona.SendAsync("Dependency/Add", new { TaskId = a, BeforeId = c }));
            Assert.Equal(2, answers.Count(answer => answer.IsSuccessStatusCode));
        }
    }

    [Fact]
    public async Task A_hidden_task_is_never_named()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var secret = await mona.AddAsync(new { Title = "صفقة سرية" });
        var shared = await mona.AddAsync(new { Title = "مشتركة", AssigneeIds = new[] { omar.UserId } });
        var later = await mona.AddAsync(new { Title = "سر لاحق" });
        var link = await LinkAsync(mona, shared, secret, "ss", 2);
        await LinkAsync(mona, later, shared);

        var his = await omar.OkAsync("Dependency/Of", new { TaskId = shared });
        var line = Assert.Single(his.GetProperty("Before").EnumerateArray());
        Assert.Equal((true, true, "ss", 2), (line.GetProperty("IsHidden").GetBoolean(), line.GetProperty("IsOpen").GetBoolean(), line.GetProperty("Kind").GetString(), line.GetProperty("LagDays").GetInt32()));
        Assert.Empty(his.GetProperty("After").EnumerateArray());
        Assert.DoesNotContain("سر", his.GetRawText(), StringComparison.Ordinal);
        Assert.DoesNotContain($"{secret}", his.GetRawText(), StringComparison.Ordinal);
        var hers = await mona.OkAsync("Dependency/Of", new { TaskId = shared });
        Assert.Equal("صفقة سرية", hers.GetProperty("Before")[0].GetProperty("Title").GetString());
        Assert.Equal(later, hers.GetProperty("After")[0].GetProperty("TaskId").GetInt32());

        // The history names it by number only.
        Assert.DoesNotContain("صفقة", (await omar.OkAsync("Task/History", new { TaskId = shared })).GetRawText(), StringComparison.Ordinal);
        // One that he does not see is for him one that does not exist.
        Assert.Equal("EntityNotFound", await omar.RefusedAsync("Dependency/Add", new { TaskId = await omar.AddAsync(new { Title = "له" }), BeforeId = secret }));
        using var stranger = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Dependency/Of", new { TaskId = shared }));
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Dependency/Remove", new { DependencyId = link }));
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Dependency/Change", new { DependencyId = link, Kind = "fs" }));
    }

    [Fact]
    public async Task Only_whoever_may_change_the_task_that_waits_makes_it_wait()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var hers = await mona.AddAsync(new { Title = "لها", Visibility = "people", ReviewerIds = new[] { omar.UserId } });
        var his = await omar.AddAsync(new { Title = "له", Visibility = "people", ReviewerIds = new[] { mona.UserId } });
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Dependency/Add", new { TaskId = hers, BeforeId = his }));
        var link = await LinkAsync(omar, his, hers);
        Assert.Equal("AccessDenied", await mona.RefusedAsync("Dependency/Remove", new { DependencyId = link }));
        await omar.OkAsync("Dependency/Change", new { DependencyId = link, Kind = "ff", LagDays = -1 });
        var line = (await omar.OkAsync("Dependency/Of", new { TaskId = his })).GetProperty("Before")[0];
        Assert.Equal(("ff", -1), (line.GetProperty("Kind").GetString(), line.GetProperty("LagDays").GetInt32()));
    }

    [Theory]
    [InlineData("done")]
    [InlineData("cancelled")]
    public async Task A_task_is_told_once_that_nothing_holds_it_any_more(string end)
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var (one, two, waits, starts) = (await mona.AddAsync(new { Title = "1" }), await mona.AddAsync(new { Title = "2" }), await mona.AddAsync(new { Title = "3" }), await mona.AddAsync(new { Title = "4" }));
        await LinkAsync(mona, waits, one);
        await LinkAsync(mona, waits, two);
        await LinkAsync(mona, starts, one, "ss");
        Assert.True(await BlockedAsync(waits));
        Assert.False(await BlockedAsync(starts));

        await mona.ChangeAsync(one, new { StatusId = await server.StatusAsync("done") });
        Assert.Empty(await ToldAsync(waits));
        Assert.True(await BlockedAsync(waits));
        await mona.ChangeAsync(two, new { StatusId = await server.StatusAsync(end) });
        Assert.Equal([$"{two}"], await ToldAsync(waits));
        Assert.Empty(await ToldAsync(starts));
        Assert.False(await BlockedAsync(waits));

        async Task<List<string?>> ToldAsync(int id) => [.. (await mona.OkAsync("Task/History", new { TaskId = id })).GetProperty("Events").EnumerateArray()
            .Where(happened => happened.GetProperty("Kind").GetString() == DependencyWatch.Unblocked).Select(happened => happened.GetProperty("Data").GetProperty("To").GetString())];
        Task<bool> BlockedAsync(int id) => server.Database.ReadAsync<bool>($"""SELECT {DependencyDesk.IsBlocked("t")} FROM "Tasks" t WHERE t."TaskId" = {id}""");
    }

    [Fact]
    public async Task The_search_finds_what_waits_and_says_nothing_of_a_hidden_task()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var word = $"انتظار{mona.UserId}";
        var hidden = await mona.AddAsync(new { Title = $"{word} مخفية", Visibility = "people" });
        var seen = await mona.AddAsync(new { Title = $"{word} ظاهرة", Visibility = "people", ReviewerIds = new[] { omar.UserId } });
        var (one, two) = (await mona.AddAsync(new { Title = $"{word} أولى", Visibility = "people", ReviewerIds = new[] { omar.UserId } }), await mona.AddAsync(new { Title = $"{word} ثانية", Visibility = "people", ReviewerIds = new[] { omar.UserId } }));
        await LinkAsync(mona, one, hidden);
        await LinkAsync(mona, two, seen);
        await mona.OkAsync("Checklist/AddItem", new { ChecklistId = (await mona.OkAsync("Checklist/Add", new { TaskId = two, Name = "قائمة", RequestId = Guid.NewGuid() })).GetProperty("Id").GetInt32(), RequestId = Guid.NewGuid(), Item = new { Title = "بند" } });

        Assert.Equal([one, two], await FoundAsync(mona, "blocked:true"));
        Assert.Equal([two], await FoundAsync(omar, "blocked:true"));
        Assert.Equal([seen, one], await FoundAsync(omar, "blocked:false"));
        Assert.Equal([two], await FoundAsync(omar, "has:checklist"));
        await mona.ChangeAsync(seen, new { StatusId = await server.StatusAsync("done") });
        Assert.Empty(await FoundAsync(omar, "blocked:true"));

        async Task<int[]> FoundAsync(TaskPerson person, string words) =>
            [.. (await person.OkAsync("Task/List", new { Filter = new { Query = $"{word} {words}" } })).GetProperty("Entities").EnumerateArray().Select(task => task.GetProperty("TaskId").GetInt32()).Order()];
    }

    private static async Task<int> LinkAsync(TaskPerson person, int task, int before, string kind = "fs", int lag = 0) =>
        (await person.OkAsync("Dependency/Add", new { TaskId = task, BeforeId = before, Kind = kind, LagDays = lag })).GetProperty("Id").GetInt32();
}
