using System.Text.Json;
using Lozema.Admin.Tasks;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-08.1 and TM-08.2: the tree under a task, its progress, and the rule for open subtasks.</summary>
public sealed class TaskSubtaskTests(AdminServer server)
{
    [Fact]
    public async Task The_tree_is_read_in_order_and_what_is_hidden_is_not_there()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var top = await mona.AddAsync(new { Title = "الأصل", AssigneeIds = new[] { omar.UserId } });
        var (first, second) = (await Under(mona, top, "أولى"), await Under(mona, top, "ثانية"));
        // Only for Mona, and one under it that Omar sees again.
        var hidden = await mona.AddAsync(new { Title = "سر", ParentId = first, Visibility = "private", AssigneeIds = Array.Empty<int>(), FollowerIds = Array.Empty<int>() });
        var deep = await mona.AddAsync(new { Title = "عميقة", ParentId = hidden, Visibility = "people", AssigneeId = omar.UserId });

        Assert.Equal([(first, null, 1), (hidden, first, 2), (deep, hidden, 3), (second, null, 1)], await TreeAsync(mona, top));
        var seen = await omar.OkAsync("Subtask/Tree", new { TaskId = top });
        Assert.Equal([(deep, null, 1)], (await TreeAsync(omar, top)).Where(one => one.Item1 == deep));
        Assert.DoesNotContain("سر", seen.GetRawText(), StringComparison.Ordinal);
        Assert.DoesNotContain($"{hidden}", seen.GetRawText(), StringComparison.Ordinal);

        // Under another one, then below its neighbor.
        await mona.ChangeAsync(second, new { ParentId = first });
        Assert.Equal([(first, null, 1), (second, first, 2), (hidden, first, 2), (deep, hidden, 3)], await TreeAsync(mona, top));
        await mona.OkAsync("Task/Move", new { Move = new { TaskId = second, AfterId = hidden } });
        Assert.Equal([first, hidden, deep, second], (await TreeAsync(mona, top)).Select(one => one.Item1));

        using var stranger = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Subtask/Tree", new { TaskId = top }));
    }

    [Fact]
    public async Task Progress_follows_the_subtasks_that_the_reader_sees()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var top = await mona.AddAsync(new { Title = "الأصل", AssigneeIds = new[] { omar.UserId }, Progress = 10 });
        Assert.Equal((10, false), await ProgressAsync(mona, top));
        var done = await mona.AddAsync(new { Title = "سر", ParentId = top, Visibility = "private", AssigneeIds = Array.Empty<int>() });
        await mona.ChangeAsync(done, new { StatusId = await server.StatusAsync("done") });
        // Omar sees no subtask, so for him nothing changed: another number would tell that there is one.
        Assert.Equal((100, true), await ProgressAsync(mona, top));
        Assert.Equal((10, false), await ProgressAsync(omar, top));
        var open = await mona.AddAsync(new { Title = "مشتركة", ParentId = top, Visibility = "people", AssigneeId = omar.UserId });
        await mona.AddAsync(new { Title = "أخرى", ParentId = top, Visibility = "people", AssigneeId = omar.UserId });
        Assert.Equal(33, (await ProgressAsync(mona, top)).Item1);
        Assert.Equal((0, true), await ProgressAsync(omar, top));
        Assert.Equal("ProgressIsCounted", await mona.RefusedAsync("Task/Update", new { TaskId = top, Version = (await mona.ReadAsync(top)).GetProperty("Entity").GetProperty("Version").GetInt32(), Entity = new { Progress = 50 } }));
        // What is cancelled does not count.
        await mona.ChangeAsync(open, new { StatusId = await server.StatusAsync("cancelled") });
        Assert.Equal(50, (await ProgressAsync(mona, top)).Item1);

        var list = await mona.OkAsync("Task/List", new { EqualityFilter = new { TaskId = top }, IncludeColumns = OnlyProgress });
        Assert.Equal(50, list.GetProperty("Entities")[0].GetProperty("Progress").GetInt32());

        // In a project where people write it themselves, they do.
        var project = await mona.ProjectAsync(new { Visibility = "private", ProgressBy = "manual", Progress = 0 });
        var own = await mona.AddAsync(new { Title = "يدوي", ProjectId = project });
        await Under(mona, own, "فرعية");
        await mona.ChangeAsync(own, new { Progress = 70 });
        Assert.Equal((70, false), await ProgressAsync(mona, own));
    }

    [Theory]
    [InlineData("allow", false)]
    [InlineData("warn", false)]
    [InlineData("refuse", true)]
    public async Task The_rule_of_the_project_holds_for_one_task_and_for_many(string rule, bool isRefused)
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new { Visibility = "private" });
        await mona.OkAsync("Subtask/SaveRule", new { ProjectId = project, WhenOpen = rule });
        var done = await server.StatusAsync("done");
        var top = await mona.AddAsync(new { Title = "الأصل", ProjectId = project });
        var middle = await Under(mona, top, "وسطى");
        var low = await Under(mona, middle, "سفلى");

        var check = Assert.Single((await mona.OkAsync("Subtask/BeforeDone", new { TaskIds = new[] { top } })).GetProperty("Tasks").EnumerateArray());
        Assert.Equal((2, 0, rule), (check.GetProperty("OpenSubtasks").GetInt32(), check.GetProperty("OpenRequiredItems").GetInt32(), check.GetProperty("WhenOpen").GetString()));

        // Many at once follow the same rule. The one below may be completed in any case.
        var many = await mona.OkAsync("Task/UpdateMany", new { TaskIds = new[] { top }, Entity = new { StatusId = done } });
        Assert.Equal(isRefused ? ["SubtasksOpen"] : [], many.GetProperty("Failed").EnumerateArray().Select(one => one.GetProperty("ErrorCode").GetString()!));
        if (!isRefused)
            return;
        await mona.ChangeAsync(middle, new { StatusId = await server.StatusAsync("cancelled") });
        // Under a cancelled one nothing is left to do.
        await mona.ChangeAsync(top, new { StatusId = done });
        Assert.Empty((await mona.OkAsync("Subtask/BeforeDone", new { TaskIds = new[] { top, low } })).GetProperty("Tasks").EnumerateArray());
    }

    [Fact]
    public async Task Only_managers_choose_the_rule_and_a_project_without_one_follows_the_company()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var stranger = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new { Visibility = "private", Members = new[] { new { omar.UserId, Role = "member" } } });
        var rule = await omar.OkAsync("Subtask/Rule", new { ProjectId = project });
        Assert.Equal(("warn", JsonValueKind.Null, false), (rule.GetProperty("WhenOpen").GetString(), Kind(rule, "Own"), rule.GetProperty("MayChange").GetBoolean()));
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Subtask/SaveRule", new { ProjectId = project, WhenOpen = "allow" }));
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Subtask/Rule", new { ProjectId = project }));
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Subtask/SaveRule", new { ProjectId = project, WhenOpen = "allow" }));
        Assert.Equal("AccessDenied", await mona.RefusedAsync("Subtask/SaveRule", new { WhenOpen = "allow" }));
        Assert.Equal("WrongValue", await mona.RefusedAsync("Subtask/SaveRule", new { ProjectId = project, WhenOpen = "sometimes" }));

        rule = await mona.OkAsync("Subtask/SaveRule", new { ProjectId = project, WhenOpen = "refuse" });
        Assert.Equal(("refuse", "refuse"), (rule.GetProperty("WhenOpen").GetString(), rule.GetProperty("Own").GetString()));
        rule = await mona.OkAsync("Subtask/SaveRule", new { ProjectId = project, WhenOpen = (string?)null });
        Assert.Equal("warn", rule.GetProperty("WhenOpen").GetString());
        Assert.Equal(2, await server.Database.ReadAsync<long>($"""SELECT count(*) FROM "AuditEntries" e WHERE e."RecordId" = '{project}' AND e::text LIKE '%OpenSubtasks%'"""));
    }

    [Fact]
    public async Task What_somebody_does_not_see_is_not_counted_in_the_question()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var top = await mona.AddAsync(new { Title = "الأصل", AssigneeIds = new[] { omar.UserId } });
        await mona.AddAsync(new { Title = "سر", ParentId = top, Visibility = "private", AssigneeIds = Array.Empty<int>() });
        Assert.Single((await mona.OkAsync("Subtask/BeforeDone", new { TaskIds = new[] { top } })).GetProperty("Tasks").EnumerateArray());
        Assert.Empty((await omar.OkAsync("Subtask/BeforeDone", new { TaskIds = new[] { top } })).GetProperty("Tasks").EnumerateArray());
    }

    private static readonly string[] OnlyProgress = ["Progress"];

    private static JsonValueKind Kind(JsonElement one, string name) => one.TryGetProperty(name, out var value) ? value.ValueKind : JsonValueKind.Null;
    private static Task<int> Under(TaskPerson person, int parent, string title) => person.AddAsync(new { Title = title, ParentId = parent });

    private static async Task<(int, bool)> ProgressAsync(TaskPerson person, int id)
    {
        var answer = await person.ReadAsync(id);
        return (answer.GetProperty("Entity").GetProperty("Progress").GetInt32(), answer.GetProperty("ProgressIsCounted").GetBoolean());
    }

    private static async Task<List<(int, int?, int)>> TreeAsync(TaskPerson person, int top) =>
        [.. (await person.OkAsync("Subtask/Tree", new { TaskId = top })).GetProperty("Tasks").EnumerateArray()
            .Select(one => (one.GetProperty("TaskId").GetInt32(), one.TryGetProperty("ParentId", out var parent) && parent.ValueKind == JsonValueKind.Number ? parent.GetInt32() : (int?)null, one.GetProperty("Level").GetInt32()))];
}
