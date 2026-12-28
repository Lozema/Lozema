using System.Globalization;
using System.Text.Json;
using Lozema.Admin.Tasks;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Serenity.Data;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-11.3: when tasks come again, and that each comes once.</summary>
[Collection(nameof(RecurringTasks))]
public sealed class TaskRecurrenceTests(AdminServer server) : IAsyncLifetime
{
    private const string Cairo = "Africa/Cairo";
    private static readonly string[] Tags = ["تقارير"];
    private static readonly int[] SundayAndTuesday = [0, 2];

    private static DateOnly Day(string day) => DateOnly.ParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture);
    private static RecurrenceRule Rule(string unit, string from, int every = 1) => new() { Unit = unit, From = Day(from), Every = every };
    private static string Next(RecurrenceRule rule, int many, WorkWeek? week = null) => string.Join(' ', rule.Days(week ?? WorkWeek.Usual, rule.From).Take(many).Select(one => one.Due.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)));

    /// <summary>The job makes the tasks of every series, so each test begins without those of others.</summary>
    public async ValueTask InitializeAsync() => await server.WriteAsync("""DELETE FROM "TaskSeries" """);
    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    [Fact]
    public void Months_of_every_length_and_leap_years_keep_their_day()
    {
        Assert.Equal("2027-02-28 2027-03-31 2027-04-30 2027-05-31", Next(Rule("month", "2027-01-31"), 4));
        Assert.Equal("2028-02-29 2028-03-31", Next(Rule("month", "2028-01-31"), 2));
        Assert.Equal("2029-02-28 2030-02-28 2031-02-28 2032-02-29", Next(Rule("year", "2028-02-29"), 4));
        Assert.Equal("2027-04-30 2027-07-31 2027-10-31", Next(Rule("month", "2027-01-31", 3), 3));
        Assert.Equal("2027-02-10 2027-03-10", Next(Rule("month", "2027-01-15") with { MonthDay = 10 }, 2));
    }

    [Fact]
    public void Weeks_begin_where_the_company_says()
    {
        // 3 January 2027 is a Sunday.
        Assert.Equal("2027-01-05 2027-01-17 2027-01-19 2027-01-31", Next(Rule("week", "2027-01-03", 2) with { Weekdays = SundayAndTuesday }, 4));
        // With weeks from Monday that Sunday ends its week, so the Tuesday after it is in one that is left out.
        Assert.Equal("2027-01-12 2027-01-17 2027-01-26", Next(Rule("week", "2027-01-03", 2) with { Weekdays = SundayAndTuesday, WeekStart = 1 }, 3));
        Assert.Equal("2027-01-13 2027-01-20", Next(Rule("week", "2027-01-06"), 2));
    }

    [Fact]
    public void Days_within_a_month_are_found()
    {
        Assert.Equal("2027-02-09 2027-03-09", Next(Rule("month", "2027-01-12") with { InMonth = RecurrenceInMonth.Weekday, Nth = 2, Weekday = 2 }, 2));
        Assert.Equal("2027-02-25 2027-03-25 2027-04-29", Next(Rule("month", "2027-01-28") with { InMonth = RecurrenceInMonth.Weekday, Nth = -1, Weekday = 4 }, 3));
        // 30 April 2027 is a Friday, 1 May a Saturday.
        Assert.Equal("2027-04-29 2027-05-31", Next(Rule("month", "2027-03-31") with { InMonth = RecurrenceInMonth.LastWorkDay }, 2));
        Assert.Equal("2027-05-02 2027-06-01", Next(Rule("month", "2027-04-01") with { InMonth = RecurrenceInMonth.FirstWorkDay }, 2));
        var holiday = new WorkWeek(WorkWeek.Usual.WorkDays, DayOfWeek.Sunday, 480, [new() { FirstDate = Day("2027-05-02"), LastDate = Day("2027-05-03") }]);
        Assert.Equal("2027-05-04 2027-06-01", Next(Rule("month", "2027-04-01") with { InMonth = RecurrenceInMonth.FirstWorkDay }, 2, holiday));
    }

    [Fact]
    public void A_free_day_moves_the_task_and_two_on_one_day_are_one()
    {
        Assert.Equal("2027-04-29 2027-06-01", Next(Rule("month", "2027-04-01") with { OnDayOff = RecurrenceDayOff.Before }, 2));
        Assert.Equal("2027-05-02 2027-06-01", Next(Rule("month", "2027-04-01") with { OnDayOff = RecurrenceDayOff.After }, 2));
        // From Thursday: Friday, Saturday and Sunday all fall on Sunday.
        Assert.Equal("2027-01-10 2027-01-11 2027-01-12", Next(Rule("day", "2027-01-07") with { OnDayOff = RecurrenceDayOff.After }, 3));
    }

    [Fact]
    public void It_ends_and_a_rule_that_makes_no_sense_is_none()
    {
        Assert.Equal("2027-01-02 2027-01-03", Next(Rule("day", "2027-01-01") with { Until = Day("2027-01-03") }, 9));
        Assert.Equal("2027-03-31 2027-04-03", Next(Rule("day", "2027-03-28", 3), 2));
        Assert.Equal(Day("2027-02-28"), Rule("month", "2027-01-01").After(Day("2027-01-31")));
        Assert.True(Rule("day", "2027-01-01").IsValid());
        foreach (var wrong in new RecurrenceRule[]
        {
            Rule("hour", "2027-01-01"), Rule("day", "2027-01-01", 0), Rule("day", "2027-01-01", 367), Rule("day", "2027-01-01") with { Until = Day("2026-12-31") }, Rule("day", "2027-01-01") with { Times = 0 },
            Rule("week", "2027-01-01") with { Weekdays = [7] }, Rule("month", "2027-01-01") with { MonthDay = 32 }, Rule("month", "2027-01-01") with { Nth = 5 }, Rule("month", "2027-01-01") with { InMonth = "x" },
        })
            Assert.False(wrong.IsValid());
    }

    [Fact]
    public async Task The_job_makes_each_task_once_however_often_and_however_many_run()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var first = await mona.AddAsync(new { Title = "تقرير يومي", Description = "<p>نص</p>", Priority = "high", StartDate = "2027-01-03", StartTime = "09:00", DueDate = "2027-01-04", DueTime = "16:30", TimeZone = Cairo, Tags = Tags, EstimatedMinutes = 90 });
        var list = (await mona.OkAsync("Checklist/Add", new { TaskId = first, Name = "قائمة", RequestId = Guid.NewGuid() })).GetProperty("Id").GetInt32();
        var item = (await mona.OkAsync("Checklist/AddItem", new { ChecklistId = list, RequestId = Guid.NewGuid(), Item = new { Title = "بند", IsRequired = true } })).GetProperty("Id").GetInt32();
        await mona.OkAsync("Checklist/Tick", new { ItemId = item, IsDone = true });
        await SaveAsync(mona, first, new { Unit = "day", Every = 2 }, ahead: 1);

        // Four runs at once, on two days.
        var made = await Task.WhenAll(Enumerable.Range(0, 4).Select(_ => Task.Run(() => RunAsync("2027-01-07T12:00:00Z"))));
        Assert.Equal(2, made.Sum());
        Assert.Equal(0, await RunAsync("2027-01-07T13:00:00Z"));
        var tasks = await SeriesAsync(first);
        Assert.Equal(["2027-01-04", "2027-01-06", "2027-01-08"], tasks.Select(one => one.Due));

        var next = (await mona.ReadAsync(tasks[1].TaskId)).GetProperty("Entity");
        Assert.Equal(("تقرير يومي", "<p>نص</p>", "high", "2027-01-05", "09:00", "2027-01-06", "16:30", Cairo, 90, "todo"),
            (Text(next, "Title"), Text(next, "Description"), Text(next, "Priority"), Text(next, "StartDate"), Text(next, "StartTime"), Text(next, "DueDate"), Text(next, "DueTime"), Text(next, "TimeZone"), next.GetProperty("EstimatedMinutes").GetInt32(), Text(next, "State")));
        Assert.Equal("تقارير", Assert.Single(next.GetProperty("Tags").EnumerateArray()).GetString());
        var copy = (await mona.OkAsync("Checklist/Of", new { TaskId = tasks[2].TaskId })).GetProperty("Checklists")[0].GetProperty("Items")[0];
        Assert.Equal(("بند", true), (Text(copy, "Title"), copy.GetProperty("IsRequired").GetBoolean()));
        Assert.Null(Text(copy, "DoneDate"));
    }

    [Fact]
    public async Task A_day_begins_in_the_zone_of_the_series_also_when_the_clocks_change()
    {
        // In Cairo the clocks go forward at midnight between 29 and 30 April 2027, so that night is an hour shorter.
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var first = await mona.AddAsync(new { Title = "يومية", DueDate = "2027-04-28" });
        await SaveAsync(mona, first, new { Unit = "day" });
        Assert.Equal(1, await RunAsync("2027-04-29T21:59:00Z"));
        Assert.Equal(1, await RunAsync("2027-04-29T22:00:00Z"));
        Assert.Equal(0, await RunAsync("2027-04-30T20:59:00Z"));
        Assert.Equal(1, await RunAsync("2027-04-30T21:00:00Z"));
        Assert.Equal(["2027-04-28", "2027-04-29", "2027-04-30", "2027-05-01"], (await SeriesAsync(first)).Select(one => one.Due));
        await mona.OkAsync("Recurrence/Remove", new { TaskId = first });

        // And back: 28 October has 25 hours.
        first = await mona.AddAsync(new { Title = "يومية", DueDate = "2027-10-28" });
        await SaveAsync(mona, first, new { Unit = "day" });
        Assert.Equal(0, await RunAsync("2027-10-28T21:59:00Z"));
        Assert.Equal(1, await RunAsync("2027-10-28T22:00:00Z"));
        await mona.OkAsync("Recurrence/Remove", new { TaskId = first });
    }

    [Fact]
    public async Task After_the_server_was_off_the_last_days_are_made_up_for_and_a_pause_is_not()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var first = await mona.AddAsync(new { Title = "أسبوعية", DueDate = "2027-01-03" });
        await SaveAsync(mona, first, new { Unit = "week", Times = 8 });
        // Ten weeks later: only those of the last month, and then the two that are left of eight.
        Assert.Equal(5, await RunAsync("2027-03-14T12:00:00Z"));
        var tasks = await SeriesAsync(first);
        Assert.Equal(["2027-01-03", "2027-02-14", "2027-02-21", "2027-02-28", "2027-03-07", "2027-03-14"], tasks.Select(one => one.Due));
        await mona.OkAsync("Recurrence/Pause", new { TaskId = first, Pause = true });
        Assert.Equal(0, await RunAsync("2027-03-28T12:00:00Z"));
        Assert.True((await mona.OkAsync("Recurrence/Of", new { TaskId = first })).GetProperty("IsPaused").GetBoolean());
        await mona.OkAsync("Recurrence/Pause", new { TaskId = first, Pause = false });
        // The test runs before 2027, so the server's own "today" lets nothing go here.
        await server.WriteAsync($"""UPDATE "TaskSeries" SET "NotBefore" = '2027-04-01' WHERE "SeriesId" = (SELECT "SeriesId" FROM "TaskOccurrences" WHERE "TaskId" = {first})""");
        Assert.Equal(1, await RunAsync("2027-04-04T12:00:00Z"));
        Assert.Equal(1, await RunAsync("2027-05-01T12:00:00Z"));
        tasks = await SeriesAsync(first);
        Assert.Equal(8, tasks.Count);
        Assert.Equal("2027-04-11", tasks[^1].Due);
        Assert.True((await mona.OkAsync("Recurrence/Of", new { TaskId = first })).GetProperty("IsOver").GetBoolean());
    }

    [Fact]
    public async Task After_completion_the_next_one_waits_for_the_last_one()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var first = await mona.AddAsync(new { Title = "صيانة", DueDate = "2027-01-03" });
        await SaveAsync(mona, first, new { Unit = "week", AfterCompletion = true, OnDayOff = "after", Times = 3 });
        Assert.Equal(0, await RunAsync("2027-02-01T12:00:00Z"));
        await mona.ChangeAsync(first, new { StatusId = await server.StatusAsync("done") });
        // Friday 8 January, late in the evening of UTC, is Saturday in Cairo. A week later is a Saturday, which is free.
        await server.WriteAsync($"""UPDATE "Tasks" SET "CompletedDate" = '2027-01-08T22:30:00Z' WHERE "TaskId" = {first}""");
        Assert.Equal(1, await RunAsync("2027-02-01T12:00:00Z"));
        Assert.Equal(0, await RunAsync("2027-02-01T12:05:00Z"));
        var second = (await SeriesAsync(first))[^1];
        Assert.Equal("2027-01-17", second.Due);
        // A cancelled one counts from the day on which the server finds it.
        await mona.OkAsync("Recurrence/Skip", new { TaskId = second.TaskId });
        Assert.Equal("cancelled", Text((await mona.ReadAsync(second.TaskId)).GetProperty("Entity"), "State"));
        Assert.Equal(1, await RunAsync("2027-02-01T12:10:00Z"));
        var third = (await SeriesAsync(first))[^1];
        await mona.ChangeAsync(third.TaskId, new { StatusId = await server.StatusAsync("done") });
        Assert.Equal(0, await RunAsync("2027-03-01T12:00:00Z"));
        Assert.True((await mona.OkAsync("Recurrence/Of", new { TaskId = first })).GetProperty("IsOver").GetBoolean());
    }

    [Fact]
    public async Task A_change_holds_for_one_for_those_that_follow_or_for_all()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var first = await mona.AddAsync(new { Title = "اجتماع", DueDate = "2027-01-03" });
        await SaveAsync(mona, first, new { Unit = "week" });
        await RunAsync("2027-01-24T12:00:00Z");
        var tasks = await SeriesAsync(first);
        Assert.Equal(4, tasks.Count);
        await mona.ChangeAsync(tasks[3].TaskId, new { StatusId = await server.StatusAsync("done") });

        await ChangeAsync(1, "one", new { Title = "وحدها", DueDate = "2027-01-11" });
        Assert.Equal(["اجتماع", "وحدها", "اجتماع", "اجتماع"], await TitlesAsync());
        await ChangeAsync(1, "following", new { Title = " من الآن ", DueTime = "10:00", TimeZone = Cairo });
        // The completed one stays as it was.
        Assert.Equal(["اجتماع", "من الآن", "من الآن", "اجتماع"], await TitlesAsync());
        await RunAsync("2027-01-31T12:00:00Z");
        tasks = await SeriesAsync(first);
        var fifth = (await mona.ReadAsync(tasks[4].TaskId)).GetProperty("Entity");
        Assert.Equal(("من الآن", "10:00", "2027-01-31"), (Text(fifth, "Title"), Text(fifth, "DueTime"), Text(fifth, "DueDate")));
        await ChangeAsync(2, "all", new { Title = "الكل" });
        Assert.Equal(["الكل", "الكل", "الكل", "اجتماع", "الكل"], await TitlesAsync());

        var version = await VersionAsync(tasks[1].TaskId);
        Assert.Equal("DatesByRule", await mona.RefusedAsync("Recurrence/Change", new { tasks[1].TaskId, Version = version, Scope = "all", Entity = new { DueDate = "2027-01-12" } }));
        Assert.Equal("WrongValue", await mona.RefusedAsync("Recurrence/Change", new { tasks[1].TaskId, Version = version, Scope = "some", Entity = new { Title = "x" } }));
        Assert.Equal("ConcurrencyConflict", await mona.RefusedAsync("Recurrence/Change", new { tasks[1].TaskId, Version = version - 1, Scope = "all", Entity = new { Title = "x" } }));
        Assert.Equal("الكل", (await TitlesAsync())[0]);

        // Another rule from now on. What is there stays, and nothing comes twice.
        await SaveAsync(mona, first, new { Unit = "month" }, version: (await mona.OkAsync("Recurrence/Of", new { TaskId = first })).GetProperty("Version").GetInt32());
        await RunAsync("2027-03-01T12:00:00Z");
        Assert.Equal(["2027-01-31", "2027-02-28"], (await SeriesAsync(first)).Skip(4).Select(one => one.Due));

        async Task ChangeAsync(int which, string scope, object entity) => await mona.OkAsync("Recurrence/Change", new { tasks[which].TaskId, Version = await VersionAsync(tasks[which].TaskId), Scope = scope, Entity = entity });
        async Task<List<string?>> TitlesAsync()
        {
            var titles = new List<string?>();
            foreach (var one in await SeriesAsync(first))
                titles.Add(Text((await mona.ReadAsync(one.TaskId)).GetProperty("Entity"), "Title"));
            return titles;
        }
    }

    [Fact]
    public async Task A_planned_one_is_skipped_or_made_early()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var first = await mona.AddAsync(new { Title = "مخططة", DueDate = "2027-01-03" });
        await SaveAsync(mona, first, new { Unit = "week" });
        await mona.OkAsync("Recurrence/Skip", new { TaskId = first, Day = "2027-01-10" });
        var early = (await mona.OkAsync("Recurrence/MakeEarly", new { TaskId = first, Day = "2027-01-24" })).GetProperty("TaskId").GetInt32();
        Assert.Equal("2027-01-24", Text((await mona.ReadAsync(early)).GetProperty("Entity"), "DueDate"));
        foreach (var day in new[] { "2027-01-10", "2027-01-24", "2027-01-11" })
        {
            Assert.Equal("NotPlanned", await mona.RefusedAsync("Recurrence/Skip", new { TaskId = first, Day = day }));
            Assert.Equal("NotPlanned", await mona.RefusedAsync("Recurrence/MakeEarly", new { TaskId = first, Day = day }));
        }
        var answer = await mona.OkAsync("Recurrence/Of", new { TaskId = first });
        Assert.Equal(["2027-01-17", "2027-01-31"], answer.GetProperty("Next").EnumerateArray().Take(2).Select(one => Text(one, "DueDate")));
        await RunAsync("2027-02-01T12:00:00Z");
        Assert.Equal(["2027-01-03", "2027-01-17", "2027-01-24", "2027-01-31"], (await SeriesAsync(first)).Select(one => one.Due));
    }

    [Fact]
    public async Task Whoever_loses_the_right_makes_no_more_tasks_and_the_page_says_why()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new { Visibility = "private", Members = new[] { new { omar.UserId, Role = "member" } } });
        var first = await omar.AddAsync(new { Title = "في المشروع", ProjectId = project, DueDate = "2027-01-03" });
        await SaveAsync(omar, first, new { Unit = "day" });
        await server.WriteAsync($"""DELETE FROM "ProjectMembers" WHERE "ProjectId" = {project} AND "UserId" = {omar.UserId}""");
        Assert.Equal(0, await RunAsync("2027-01-04T12:00:00Z"));
        var answer = await mona.OkAsync("Recurrence/Of", new { TaskId = first });
        Assert.Equal("NoSuchProject", Text(answer, "Problem"));
        // Nothing half made is left, and once the right is back it goes on.
        Assert.Single(await SeriesAsync(first));
        await SaveAsync(mona, first, new { Unit = "day" }, version: answer.GetProperty("Version").GetInt32());
        Assert.Equal(1, await RunAsync("2027-01-04T12:05:00Z"));
        Assert.Null(Text(await mona.OkAsync("Recurrence/Of", new { TaskId = first }), "Problem"));
    }

    [Fact]
    public async Task One_that_was_made_narrower_gives_its_checklist_to_nobody()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new { Visibility = "private", Members = new[] { new { omar.UserId, Role = "member" } } });
        var first = await mona.AddAsync(new { Title = "أسبوعية", ProjectId = project, DueDate = "2027-01-03" });
        await ItemAsync(first, "للجميع", omar.UserId);
        await SaveAsync(mona, first, new { Unit = "week" });
        Assert.Equal(1, await RunAsync("2027-01-10T12:00:00Z"));
        var second = (await SeriesAsync(first))[1].TaskId;
        await mona.ChangeAsync(second, new { Visibility = "private" });
        await ItemAsync(second, "سر", null);

        Assert.Equal(1, await RunAsync("2027-01-17T12:00:00Z"));
        var third = (await SeriesAsync(first))[2].TaskId;
        Assert.Equal([("للجميع", omar.UserId)], await ItemsAsync(omar, third));

        // Omar leaves the project: his item stays and belongs to nobody.
        await server.WriteAsync($"""DELETE FROM "ProjectMembers" WHERE "ProjectId" = {project} AND "UserId" = {omar.UserId}""");
        Assert.Equal(1, await RunAsync("2027-01-24T12:00:00Z"));
        Assert.Equal([("للجميع", null)], await ItemsAsync(mona, (await SeriesAsync(first))[3].TaskId));

        async Task ItemAsync(int task, string title, int? person)
        {
            var list = (await mona.OkAsync("Checklist/Add", new { TaskId = task, Name = "قائمة", RequestId = Guid.NewGuid() })).GetProperty("Id").GetInt32();
            await mona.OkAsync("Checklist/AddItem", new { ChecklistId = list, RequestId = Guid.NewGuid(), Item = new { Title = title, AssigneeId = person } });
        }

        static async Task<List<(string, int?)>> ItemsAsync(TaskPerson person, int task) =>
            [.. (await person.OkAsync("Checklist/Of", new { TaskId = task })).GetProperty("Checklists").EnumerateArray().SelectMany(list => list.GetProperty("Items").EnumerateArray())
                .Select(item => (item.GetProperty("Title").GetString()!, item.TryGetProperty("AssigneeId", out var id) && id.ValueKind == JsonValueKind.Number ? id.GetInt32() : (int?)null))];
    }

    [Fact]
    public async Task A_broken_series_does_not_stop_the_others()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var broken = await mona.AddAsync(new { Title = "تالفة", DueDate = "2027-01-03" });
        var sound = await mona.AddAsync(new { Title = "سليمة", DueDate = "2027-01-03" });
        await SaveAsync(mona, broken, new { Unit = "day" });
        await SaveAsync(mona, sound, new { Unit = "day" });
        // Not what the code reads: a list in place of the task.
        await server.WriteAsync($"""UPDATE "TaskSeries" SET "Template" = '[]' WHERE "SeriesId" = (SELECT "SeriesId" FROM "TaskOccurrences" WHERE "TaskId" = {broken})""");
        Assert.Equal(1, await RunAsync("2027-01-04T12:00:00Z"));
        Assert.Equal(2, (await SeriesAsync(sound)).Count);
        Assert.Single(await SeriesAsync(broken));
        Assert.Equal("Exception", await server.Database.ReadAsync<string>($"""SELECT "Problem" FROM "TaskSeries" WHERE "SeriesId" = (SELECT "SeriesId" FROM "TaskOccurrences" WHERE "TaskId" = {broken})"""));
    }

    [Fact]
    public async Task What_is_not_allowed_is_refused_and_strangers_learn_nothing()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var stranger = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var task = await mona.AddAsync(new { Title = "بلا تاريخ", Visibility = "people", ReviewerIds = new[] { omar.UserId } });
        Assert.Equal("DueNeeded", await mona.RefusedAsync("Recurrence/Save", new { TaskId = task, Rule = new { Unit = "day" }, TimeZone = Cairo }));
        await mona.ChangeAsync(task, new { DueDate = "2027-01-03" });
        Assert.Equal("WrongRule", await mona.RefusedAsync("Recurrence/Save", new { TaskId = task, Rule = new { Unit = "hour" }, TimeZone = Cairo }));
        Assert.Equal("WrongRule", await mona.RefusedAsync("Recurrence/Save", new { TaskId = task, TimeZone = Cairo }));
        Assert.Equal("WrongValue", await mona.RefusedAsync("Recurrence/Save", new { TaskId = task, Rule = new { Unit = "day" }, TimeZone = Cairo, DaysAhead = 61 }));
        Assert.Equal("InvalidTimeZone", await mona.RefusedAsync("Recurrence/Save", new { TaskId = task, Rule = new { Unit = "day" } }));
        Assert.Equal("NoSeries", await mona.RefusedAsync("Recurrence/Pause", new { TaskId = task, Pause = true }));
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Recurrence/Save", new { TaskId = task, Rule = new { Unit = "day" }, TimeZone = Cairo }));
        await SaveAsync(mona, task, new { Unit = "day" });
        Assert.False((await omar.OkAsync("Recurrence/Of", new { TaskId = task })).GetProperty("MayEdit").GetBoolean());
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Recurrence/Of", new { TaskId = task }));
        foreach (var service in new[] { "Save", "Remove", "Pause", "Skip", "MakeEarly", "Change" })
            Assert.Equal("EntityNotFound", await stranger.RefusedAsync($"Recurrence/{service}", new { TaskId = task, Rule = new { Unit = "day" }, TimeZone = Cairo, Scope = "all", Version = 1, Day = "2027-01-04", Entity = new { Title = "x" } }));

        // Omar gets one of the later tasks alone. That lets him change it, and nothing of the series.
        await RunAsync("2027-01-05T12:00:00Z");
        var tasks = await SeriesAsync(task);
        await mona.ChangeAsync(tasks[1].TaskId, new { AssigneeId = omar.UserId });
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Recurrence/Remove", new { tasks[1].TaskId }));
        Assert.Equal("AccessDenied", await omar.RefusedAsync("Recurrence/Change", new { tasks[1].TaskId, Version = await VersionAsync(tasks[1].TaskId), Scope = "all", Entity = new { Title = "x" } }));
        var preview = await mona.OkAsync("Recurrence/Preview", new { Rule = new { Unit = "month", From = "2027-01-31", Times = 3 } });
        Assert.Equal(["2027-02-28", "2027-03-31"], preview.GetProperty("Next").EnumerateArray().Select(one => Text(one, "DueDate")));
    }

    private static string? Text(JsonElement one, string name) => one.TryGetProperty(name, out var value) && value.ValueKind != JsonValueKind.Null ? value.GetString() : null;

    private Task<int> VersionAsync(int task) => server.Database.ReadAsync<int>($"""SELECT "Version" FROM "Tasks" WHERE "TaskId" = {task}""");

    private static Task<JsonElement> SaveAsync(TaskPerson person, int task, object rule, int ahead = 0, int? version = null) => person.OkAsync("Recurrence/Save", new { TaskId = task, Rule = rule, TimeZone = Cairo, DaysAhead = ahead, Version = version });

    /// <summary>The tasks of a series in the order of their days.</summary>
    private async Task<List<(int TaskId, string Due)>> SeriesAsync(int task) =>
        [.. ((await server.Database.ReadAsync<string>($"""
            SELECT string_agg(t."TaskId" || ' ' || t."DueDate", ',' ORDER BY o."Day") FROM "TaskOccurrences" o JOIN "Tasks" t USING ("TaskId") WHERE o."SeriesId" = (SELECT "SeriesId" FROM "TaskOccurrences" WHERE "TaskId" = {task})
            """))!).Split(',').Select(one => one.Split(' ')).Select(one => (int.Parse(one[0], CultureInfo.InvariantCulture), one[1]))];

    /// <summary>The job as the server runs it, at another moment.</summary>
    private Task<int> RunAsync(string moment)
    {
        var all = server.Services;
        var desk = new SeriesDesk(all.GetRequiredService<TaskDesk>(), all.GetRequiredService<TaskActors>(), all.GetRequiredService<TaskParts>(), new Clock(DateTimeOffset.Parse(moment, CultureInfo.InvariantCulture)));
        return new RecurrenceJob(all.GetRequiredService<ISqlConnections>(), desk, NullLogger<RecurrenceJob>.Instance).RunAsync(TestContext.Current.CancellationToken);
    }

    private sealed class Clock(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }
}

/// <summary>Tests with series of their own run one after the other, because the job makes the tasks of every series.</summary>
[CollectionDefinition(nameof(RecurringTasks))]
public sealed class RecurringTasks;
