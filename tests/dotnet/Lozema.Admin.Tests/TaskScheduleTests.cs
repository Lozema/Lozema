using System.Globalization;
using System.Text.Json;
using Lozema.Admin.Tasks;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>
/// TM-12: what follows from new dates, the critical path and baselines. The examples are worked out by hand. 3 January 2027 is a Sunday, so
/// 3 to 7 and 10 to 14 January are work days, with the numbers 0 to 9.
/// </summary>
public sealed class TaskScheduleTests(AdminServer server)
{
    private static DateOnly Day(int day) => new(2027, 1, day);
    private static PlannedTask Plan(int id, int start, int due) => new(id, Day(start), Day(due));
    private static PlannedLink Link(int before, int task, string kind = "fs", int lag = 0) => new(before, task, kind, lag);
    private static Schedule For(params PlannedTask[] tasks) => new(WorkWeek.Usual, tasks.Min(task => task.Start ?? task.Due), tasks.Max(task => task.Due));
    private static string Follow(PlannedTask[] tasks, PlannedLink[] links, int[] wished, params int[] stays) =>
        string.Join(' ', For(tasks).Follow(tasks, links, wished.ToHashSet(), stays.ToHashSet()).Select(one => $"{one.TaskId}:{one.Start?.Day}-{one.Due.Day}"));
    private static string Slack(PlannedTask[] tasks, params PlannedLink[] links) => string.Join(' ', For(tasks).Slack(tasks, links).Select(one => $"{one.TaskId}:{one.Days}"));

    [Fact]
    public void A_later_end_pushes_what_waits_over_the_free_days()
    {
        // 1 was 3 to 5, now 4 to 6. 2 needs two work days after it: Thursday and Sunday. 3 follows on Monday. 4 waits for nothing that moved.
        PlannedTask[] tasks = [Plan(1, 4, 6), Plan(2, 6, 7), Plan(3, 10, 11), Plan(4, 3, 3)];
        Assert.Equal("2:7-10 3:11-12", Follow(tasks, [Link(1, 2), Link(2, 3), Link(4, 3)], [1]));
        // With room between them nothing moves.
        Assert.Equal("", Follow([Plan(1, 4, 6), Plan(2, 10, 11)], [Link(1, 2)], [1]));
        // Nor does anything come earlier.
        Assert.Equal("", Follow([Plan(1, 3, 3), Plan(2, 10, 11)], [Link(1, 2)], [1]));
        // A link that was broken before stays as it is when nothing before it moves.
        Assert.Equal("", Follow([Plan(1, 3, 7), Plan(2, 3, 4), Plan(3, 5, 5)], [Link(1, 2)], [3]));
    }

    [Fact]
    public void Each_kind_of_link_pushes_as_it_says()
    {
        // 1 covers the numbers 2 to 5 (5, 6, 7 and 10 January). 2 has two days and stands on 3 and 4 January.
        PlannedTask[] tasks = [Plan(1, 5, 10), Plan(2, 3, 4)];
        Assert.Equal("2:11-12", Follow(tasks, [Link(1, 2, "fs")], [1]));
        Assert.Equal("2:12-13", Follow(tasks, [Link(1, 2, "fs", 1)], [1]));
        Assert.Equal("2:10-11", Follow(tasks, [Link(1, 2, "fs", -1)], [1]));
        Assert.Equal("2:5-6", Follow(tasks, [Link(1, 2, "ss")], [1]));
        Assert.Equal("2:7-10", Follow(tasks, [Link(1, 2, "ss", 2)], [1]));
        Assert.Equal("2:7-10", Follow(tasks, [Link(1, 2, "ff")], [1]));
        Assert.Equal("2:10-11", Follow(tasks, [Link(1, 2, "ff", 1)], [1]));
        // It ends when 1 begins, which it does already.
        Assert.Equal("", Follow(tasks, [Link(1, 2, "sf")], [1]));
        Assert.Equal("2:4-5", Follow(tasks, [Link(1, 2, "sf", 1)], [1]));
    }

    [Fact]
    public void A_milestone_stands_at_the_end_of_its_day_and_a_task_that_cannot_move_stops_the_others()
    {
        var milestone = new PlannedTask(3, null, Day(7), true);
        Assert.Equal("2:7-10 3:-10", Follow([Plan(1, 4, 6), Plan(2, 6, 7), milestone], [Link(1, 2), Link(2, 3)], [1]));
        Assert.Equal("2:7-10", Follow([Plan(1, 4, 6), Plan(2, 6, 7), Plan(3, 10, 11)], [Link(1, 2), Link(2, 3)], [1], 2));
    }

    [Fact]
    public void The_critical_path_is_what_has_no_room()
    {
        // 1 (3 days), then 2 (2 days), then 3 (2 days). 4 has one day and has to be done before 3, which begins on number 5.
        Assert.Equal("1:0 2:0 3:0 4:4", Slack([Plan(1, 3, 5), Plan(2, 6, 7), Plan(3, 10, 11), Plan(4, 3, 3)], Link(1, 2), Link(2, 3), Link(4, 3)));
        // A distance takes room away, and an overlap gives it.
        Assert.Equal("1:1 2:0", Slack([Plan(1, 3, 3), Plan(2, 5, 6)], Link(1, 2)));
        Assert.Equal("1:0 2:0", Slack([Plan(1, 3, 3), Plan(2, 5, 6)], Link(1, 2, "fs", 1)));
        Assert.Equal("1:2 2:0", Slack([Plan(1, 3, 3), Plan(2, 5, 6)], Link(1, 2, "fs", -1)));
    }

    [Fact]
    public void The_path_is_right_for_the_other_three_kinds()
    {
        // 9 ends the plan on 14 January, number 10 without its own.
        // ss: 2 begins on number 3 at the latest it can, which is its place because 9 follows it at once. So 1 may begin on 3 - 1 = 2.
        Assert.Equal("1:2 2:0 9:0", Slack([Plan(1, 3, 4), Plan(2, 6, 7), Plan(9, 10, 14)], Link(1, 2, "ss", 1), Link(2, 9)));
        // ff: 2 ends on number 5, so 1 ends on 5 - 1 = 4 at the latest. It ends on 2.
        Assert.Equal("1:2 2:0 9:0", Slack([Plan(1, 3, 4), Plan(2, 6, 7), Plan(9, 10, 14)], Link(1, 2, "ff", 1), Link(2, 9)));
        // sf: 2 ends on number 5 at the latest, so 1 begins on 5 - 1 = 4 at the latest. It begins on 3.
        Assert.Equal("1:1 2:0 9:0", Slack([Plan(1, 6, 7), Plan(2, 6, 7), Plan(9, 10, 14)], Link(1, 2, "sf", 1), Link(2, 9)));
        // Dates that break a link already have less than no room.
        Assert.Equal("1:-2 2:0", Slack([Plan(1, 3, 6), Plan(2, 5, 6)], Link(1, 2)));
    }

    [Fact]
    public async Task Nothing_moves_before_somebody_confirms_it()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var (one, two, three) = (await AddAsync(mona, "أولى", 3, 5), await AddAsync(mona, "ثانية", 6, 7), await AddAsync(mona, "ثالثة", 10, 11));
        await LinkAsync(mona, two, one);
        await LinkAsync(mona, three, two);

        var preview = await mona.OkAsync("Timeline/Preview", new { Moves = new[] { new { TaskId = one, StartDate = "2027-01-04", DueDate = "2027-01-06" } } });
        var changes = preview.GetProperty("Changes").EnumerateArray().ToList();
        Assert.Equal([(one, "2027-01-04", "2027-01-06", true), (two, "2027-01-07", "2027-01-10", false), (three, "2027-01-11", "2027-01-12", false)],
            changes.Select(change => (change.GetProperty("TaskId").GetInt32(), Text(change, "StartDate")!, Text(change, "DueDate")!, change.GetProperty("IsWished").GetBoolean())));
        Assert.Equal(["2027-01-05", "2027-01-07", "2027-01-11"], await DuesAsync(one, two, three));

        // Somebody changed the third one after the list was shown. Then none of them moves.
        await mona.ChangeAsync(three, new { Title = "غيرها" });
        var moves = changes.Select(change => new { TaskId = change.GetProperty("TaskId").GetInt32(), StartDate = Text(change, "StartDate"), DueDate = Text(change, "DueDate"), Version = change.GetProperty("Version").GetInt32() }).ToList();
        Assert.Equal("ConcurrencyConflict", await mona.RefusedAsync("Timeline/Apply", new { Moves = moves }));
        Assert.Equal(["2027-01-05", "2027-01-07", "2027-01-11"], await DuesAsync(one, two, three));
        await mona.OkAsync("Timeline/Apply", new { Moves = moves.Select(move => move.TaskId == three ? move with { Version = move.Version + 1 } : move) });
        Assert.Equal(["2027-01-06", "2027-01-10", "2027-01-12"], await DuesAsync(one, two, three));

        // One that goes before what it waits for is said to be too early, and stays the choice of the person.
        preview = await mona.OkAsync("Timeline/Preview", new { Moves = new[] { new { TaskId = two, StartDate = "2027-01-04", DueDate = "2027-01-05" } } });
        Assert.True(Assert.Single(preview.GetProperty("Changes").EnumerateArray()).GetProperty("IsTooEarly").GetBoolean());
        Assert.Equal("Required", await mona.RefusedAsync("Timeline/Preview", new { }));
        Assert.Equal("WrongDates", await mona.RefusedAsync("Timeline/Preview", new { Moves = new[] { new { TaskId = two, StartDate = "2027-01-06", DueDate = "2027-01-05" } } }));
    }

    [Fact]
    public async Task What_the_person_may_not_change_stays_and_what_is_hidden_has_no_name()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var shared = await mona.AddAsync(new { Title = "مشتركة", StartDate = "2027-01-03", DueDate = "2027-01-05", Visibility = "people", AssigneeId = omar.UserId });
        var visible = await mona.AddAsync(new { Title = "للنظر", StartDate = "2027-01-06", DueDate = "2027-01-06", Visibility = "people", ReviewerIds = new[] { omar.UserId } });
        var hidden = await mona.AddAsync(new { Title = "مخفية", StartDate = "2027-01-06", DueDate = "2027-01-06", Visibility = "people" });
        var secret = await mona.AddAsync(new { Title = "خاصة", StartDate = "2027-01-06", DueDate = "2027-01-06" });
        var after = await AddAsync(mona, "بعدها", 7, 7);
        foreach (var task in new[] { visible, hidden, secret })
            await LinkAsync(mona, task, shared);
        await LinkAsync(mona, after, visible);

        var answer = await omar.OkAsync("Timeline/Preview", new { Moves = new[] { new { TaskId = shared, StartDate = "2027-01-03", DueDate = "2027-01-06" } } });
        Assert.Equal([(shared, false), (visible, true)], answer.GetProperty("Changes").EnumerateArray().Select(change => (change.GetProperty("TaskId").GetInt32(), change.GetProperty("Stays").GetBoolean())));
        Assert.Equal(1, answer.GetProperty("Hidden").GetInt32());
        foreach (var word in new[] { "مخفية", "خاصة", "بعدها", $"{hidden}", $"{secret}" })
            Assert.DoesNotContain(word, answer.GetRawText(), StringComparison.Ordinal);
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Timeline/Apply", new { Moves = new[] { new { TaskId = visible, StartDate = "2027-01-07", DueDate = "2027-01-07", Version = 1 } } }));
        Assert.Equal("EntityNotFound", await omar.RefusedAsync("Timeline/Preview", new { Moves = new[] { new { TaskId = hidden, StartDate = "2027-01-07", DueDate = "2027-01-07" } } }));
        Assert.Equal("EntityNotFound", await omar.RefusedAsync("Timeline/Apply", new { Moves = new[] { new { TaskId = hidden, StartDate = "2027-01-07", DueDate = "2027-01-07", Version = 1 } } }));
        // For Mona all of them move, and the one after them.
        answer = await mona.OkAsync("Timeline/Preview", new { Moves = new[] { new { TaskId = shared, StartDate = "2027-01-03", DueDate = "2027-01-06" } } });
        Assert.Equal((5, 0), (answer.GetProperty("Changes").GetArrayLength(), answer.GetProperty("Hidden").GetInt32()));
    }

    [Fact]
    public async Task The_timeline_is_a_tree_by_section_in_pages_with_the_path_and_a_baseline()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var stranger = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new
        {
            Visibility = "private", Members = new[] { new { omar.UserId, Role = "member" } }, Sections = new[] { new { Name = "ب" }, new { Name = "أ" } }, Milestones = new[] { new { Name = "التسليم", DueDate = "2027-01-31" } },
        });
        var sections = (await mona.OkAsync("Timeline/Read", new { ProjectId = project, TimeZone = "Asia/Riyadh" })).GetProperty("Sections").EnumerateArray().Select(one => one.GetProperty("Id").GetInt32()).ToList();
        var last = await mona.AddAsync(new { Title = "أخيرة", ProjectId = project, SectionId = sections[1], StartDate = "2027-01-10", DueDate = "2027-01-11" });
        var top = await mona.AddAsync(new { Title = "أولى", ProjectId = project, SectionId = sections[0], StartDate = "2027-01-03", DueDate = "2027-01-07" });
        var hidden = await mona.AddAsync(new { Title = "سر", ParentId = top, Visibility = "private", StartDate = "2027-01-03", DueDate = "2027-02-28" });
        var deep = await mona.AddAsync(new { Title = "عميقة", ParentId = hidden, Visibility = "project", StartDate = "2027-01-03", DueDate = "2027-01-03" });
        await LinkAsync(mona, last, top);
        await LinkAsync(mona, last, hidden, "ss");

        var hers = await ReadAsync(mona);
        Assert.Equal([(top, 1, true), (hidden, 2, true), (deep, 3, false), (last, 1, false)], Lines(hers));
        Assert.Equal((2, "2027-01-03", "2027-02-28", true), (hers.GetProperty("Links").GetArrayLength(), Text(hers, "First"), Text(hers, "Last"), hers.GetProperty("MayManage").GetBoolean()));
        Assert.Equal("التسليم", Text(hers.GetProperty("Milestones")[0], "Name"));
        var his = await ReadAsync(omar);
        Assert.Equal([(top, 1, true), (deep, 2, false), (last, 1, false)], Lines(his));
        Assert.Equal((1, "2027-01-31", false), (his.GetProperty("Links").GetArrayLength(), Text(his, "Last"), his.GetProperty("MayManage").GetBoolean()));
        Assert.DoesNotContain("سر", his.GetRawText(), StringComparison.Ordinal);
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Timeline/Read", new { ProjectId = project, TimeZone = "Asia/Riyadh" }));

        var page = await mona.OkAsync("Timeline/Read", new { ProjectId = project, TimeZone = "Asia/Riyadh", Skip = 2, Take = 1 });
        Assert.Equal([(deep, 3, false)], Lines(page));
        Assert.Equal(4, page.GetProperty("TotalCount").GetInt32());

        // Without the hidden one the path goes through the first and the last task.
        var path = await omar.OkAsync("Timeline/Critical", new { ProjectId = project });
        Assert.True(path.GetProperty("IsPartial").GetBoolean());
        Assert.Equal(new HashSet<(int, int)> { (top, 0), (deep, 6), (last, 0) }, path.GetProperty("Tasks").EnumerateArray().Select(one => (one.GetProperty("TaskId").GetInt32(), one.GetProperty("SlackDays").GetInt32())).ToHashSet());
        Assert.False((await mona.OkAsync("Timeline/Critical", new { ProjectId = project })).GetProperty("IsPartial").GetBoolean());
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Timeline/Critical", new { ProjectId = project }));

        Assert.Equal("AccessDenied", await omar.RefusedAsync("Timeline/SaveBaseline", new { ProjectId = project, Name = "x" }));
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Timeline/SaveBaseline", new { ProjectId = project, Name = "x" }));
        var baseline = (await mona.OkAsync("Timeline/SaveBaseline", new { ProjectId = project, Name = " الخطة الأولى " })).GetProperty("Id").GetInt32();
        Assert.Equal("SameName", await mona.RefusedAsync("Timeline/SaveBaseline", new { ProjectId = project, Name = "الخطة الأولى" }));
        await mona.ChangeAsync(last, new { DueDate = "2027-01-14" });
        var compared = (await omar.OkAsync("Timeline/Read", new { ProjectId = project, TimeZone = "Asia/Riyadh", BaselineId = baseline })).GetProperty("Tasks")[2];
        Assert.Equal(("2027-01-14", "2027-01-10", "2027-01-11"), (Text(compared, "DueDate"), Text(compared, "BaselineStart"), Text(compared, "BaselineDue")));
        Assert.Equal("الخطة الأولى", Text((await omar.OkAsync("Timeline/Baselines", new { ProjectId = project })).GetProperty("Baselines")[0], "Name"));
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Timeline/Baselines", new { ProjectId = project }));
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Timeline/RemoveBaseline", new { BaselineId = baseline }));
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Timeline/RemoveBaseline", new { BaselineId = baseline }));
        await mona.OkAsync("Timeline/RemoveBaseline", new { BaselineId = baseline });
        Assert.Equal("EntityNotFound", await mona.RefusedAsync("Timeline/Read", new { ProjectId = project, TimeZone = "Asia/Riyadh", BaselineId = baseline }));

        Task<JsonElement> ReadAsync(TaskPerson person) => person.OkAsync("Timeline/Read", new { ProjectId = project, TimeZone = "Asia/Riyadh" });
        static IEnumerable<(int, int, bool)> Lines(JsonElement answer) => answer.GetProperty("Tasks").EnumerateArray().Select(one => (one.GetProperty("TaskId").GetInt32(), one.GetProperty("Level").GetInt32(), one.GetProperty("HasSubtasks").GetBoolean()));
    }

    private static string? Text(JsonElement one, string name) => one.TryGetProperty(name, out var value) && value.ValueKind != JsonValueKind.Null ? value.GetString() : null;
    private static Task<int> AddAsync(TaskPerson person, string title, int start, int due) => person.AddAsync(new { Title = title, StartDate = Text(start), DueDate = Text(due) });
    private static string Text(int day) => Day(day).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
    private static async Task LinkAsync(TaskPerson person, int task, int before, string kind = "fs") => await person.OkAsync("Dependency/Add", new { TaskId = task, BeforeId = before, Kind = kind });

    private async Task<string[]> DuesAsync(params int[] tasks) =>
        (await server.Database.ReadAsync<string>($"""SELECT string_agg("DueDate"::text, ' ' ORDER BY "TaskId") FROM "Tasks" WHERE "TaskId" IN ({string.Join(", ", tasks)})"""))!.Split(' ');
}
