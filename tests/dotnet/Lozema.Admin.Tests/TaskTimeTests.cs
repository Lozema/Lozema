using System.Net;
using System.Text.Json;
using Lozema.Admin.Tasks;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-13: the timer, the hours, who approves them and who learns of them.</summary>
public sealed class TaskTimeTests(AdminServer server)
{
    private const string Zone = "Asia/Riyadh";

    private static readonly string[] Employee = [TaskPermissions.Create, TaskPermissions.EditOwn, TaskPermissions.Assign, TaskPermissions.Projects];

    [Fact]
    public async Task A_timer_counts_on_the_server_through_pauses()
    {
        using var mona = await TaskPerson.OfAsync(server, Employee);
        var task = await mona.AddAsync(new { Title = "مراجعة الكتالوج" });
        Assert.Equal(JsonValueKind.Undefined, Timer(await mona.OkAsync("Time/Timer", new { })).ValueKind);
        await mona.OkAsync("Time/Start", new { TaskId = task, TimeZone = Zone });
        await AgoAsync(mona, "RunningSince", 90);

        var timer = Timer(await mona.OkAsync("Time/Timer", new { }));
        Assert.Equal((task, "مراجعة الكتالوج", true), (Number(timer, "TaskId"), Text(timer, "Title"), timer.GetProperty("IsRunning").GetBoolean()));
        Assert.InRange(Number(timer, "Seconds"), 90 * 60, (90 * 60) + 60);

        await mona.OkAsync("Time/Pause", new { });
        var paused = Number(Timer(await mona.OkAsync("Time/Pause", new { })), "Seconds");
        Assert.InRange(paused, 90 * 60, (90 * 60) + 60);
        await mona.OkAsync("Time/Resume", new { });
        await AgoAsync(mona, "RunningSince", 30);
        var id = Number(await mona.OkAsync("Time/Stop", new { Entity = new { Note = "  الصور فقط ", IsBillable = true } }), "TimeEntryId");

        var entry = Assert.Single(await EntriesAsync(mona));
        Assert.Equal((id, "الصور فقط", true, true, "open"), (Number(entry, "TimeEntryId"), Text(entry, "Note"), entry.GetProperty("IsBillable").GetBoolean(), entry.GetProperty("ByTimer").GetBoolean(), Text(entry, "State")));
        Assert.InRange(Number(entry, "Minutes"), 120, 122);
        Assert.Equal("NoTimer", await mona.RefusedAsync("Time/Stop", new { }));
        Assert.Equal("NoTimer", await mona.RefusedAsync("Time/Pause", new { }));
        Assert.Single(await EntriesAsync(mona));
    }

    [Fact]
    public async Task Nobody_has_two_timers()
    {
        using var mona = await TaskPerson.OfAsync(server, Employee);
        var (first, second) = (await mona.AddAsync(new { Title = "أ" }), await mona.AddAsync(new { Title = "ب" }));
        var answers = await Task.WhenAll(Enumerable.Range(0, 8).Select(i => mona.SendAsync("Time/Start", new { TaskId = i % 2 == 0 ? first : second, TimeZone = Zone })));
        Assert.Equal(1, answers.Count(one => one.StatusCode == HttpStatusCode.OK));
        Array.ForEach(answers, one => one.Dispose());
        // Also when somebody goes around the service.
        var refused = await Assert.ThrowsAsync<Npgsql.PostgresException>(() => server.Database.ReadAsync<int>($"""INSERT INTO "TaskTimers" ("UserId", "TaskId", "Day", "StartedAt") VALUES ({mona.UserId}, {first}, now(), now()) RETURNING 1"""));
        Assert.Equal("PK_TaskTimers", refused.ConstraintName);

        var running = Number(Timer(await mona.OkAsync("Time/Timer", new { })), "TaskId");
        var other = running == first ? second : first;
        Assert.Equal("TimerExists", await mona.RefusedAsync("Time/Start", new { TaskId = other, TimeZone = Zone }));
        Assert.Equal(other, Number(Timer(await mona.OkAsync("Time/Start", new { TaskId = other, TimeZone = Zone, StopOther = true })), "TaskId"));
        var written = Assert.Single(await EntriesAsync(mona));
        Assert.Equal((running, 1), (Number(written, "TaskId"), Number(written, "Minutes")));

        await mona.OkAsync("Time/Discard", new { });
        Assert.Equal(JsonValueKind.Undefined, Timer(await mona.OkAsync("Time/Timer", new { })).ValueKind);
        Assert.Single(await EntriesAsync(mona));
    }

    [Fact]
    public async Task A_forgotten_timer_asks_for_the_real_hours()
    {
        using var mona = await TaskPerson.OfAsync(server, Employee);
        await mona.OkAsync("Time/Start", new { TaskId = await mona.AddAsync(new { Title = "أ" }), TimeZone = Zone });
        await AgoAsync(mona, "RunningSince", 25 * 60);
        Assert.Equal("TimerTooLong", await mona.RefusedAsync("Time/Stop", new { }));
        await mona.OkAsync("Time/Stop", new { Entity = new { Minutes = 45 } });
        Assert.Equal(45, Number(Assert.Single(await EntriesAsync(mona)), "Minutes"));
    }

    [Fact]
    public async Task Hours_by_hand_are_checked_and_every_change_is_in_the_audit_log()
    {
        using var mona = await TaskPerson.OfAsync(server, Employee);
        var task = await mona.AddAsync(new { Title = "مشتركة", Visibility = "company" });
        var request = new { RequestId = Guid.NewGuid(), TimeZone = Zone, Entity = new { TaskId = task, Day = Day(-1), Minutes = 60, Note = "اجتماع" } };
        var id = Number(await mona.OkAsync("Time/Create", request), "TimeEntryId");
        Assert.Equal(id, Number(await mona.OkAsync("Time/Create", request), "TimeEntryId"));

        async Task<string?> RefusedAsync(object entity) => await mona.RefusedAsync("Time/Create", new { RequestId = Guid.NewGuid(), TimeZone = Zone, Entity = entity });
        Assert.Equal("WrongMinutes", await RefusedAsync(new { TaskId = task, Minutes = 0 }));
        Assert.Equal("WrongMinutes", await RefusedAsync(new { TaskId = task, Minutes = 1441 }));
        Assert.Equal("DayIsFull", await RefusedAsync(new { TaskId = task, Day = Day(-1), Minutes = 1381 }));
        Assert.Equal("FutureDay", await RefusedAsync(new { TaskId = task, Day = Day(2), Minutes = 5 }));
        Assert.Equal("EntityNotFound", await RefusedAsync(new { TaskId = 999_999_999, Minutes = 5 }));

        await mona.OkAsync("Time/Update", new { Key = new { TimeEntryId = id, Version = 1 }, TimeZone = Zone, Entity = new { Minutes = 75, IsBillable = true } });
        Assert.Equal("ConcurrencyConflict", await mona.RefusedAsync("Time/Update", new { Key = new { TimeEntryId = id, Version = 1 }, TimeZone = Zone, Entity = new { Minutes = 5 } }));
        var entry = Assert.Single(await EntriesAsync(mona));
        Assert.Equal((75, "اجتماع", 2), (Number(entry, "Minutes"), Text(entry, "Note"), Number(entry, "Version")));
        await mona.OkAsync("Time/Delete", new { Key = new { TimeEntryId = id, Version = 2 } });

        Assert.Equal("Insert Update Delete", await server.Database.ReadAsync<string>($"""SELECT string_agg("Action", ' ' ORDER BY "AuditEntryId") FROM "AuditEntries" WHERE "RecordType" = 'Tasks.TimeEntry' AND "RecordId" = '{id}'"""));
        Assert.True(await server.Database.ReadAsync<bool>($"""SELECT "Changes"::text LIKE '%60%' AND "Changes"::text LIKE '%75%' FROM "AuditEntries" WHERE "RecordType" = 'Tasks.TimeEntry' AND "RecordId" = '{id}' AND "Action" = 'Update'"""));
    }

    [Fact]
    public async Task What_somebody_wrote_about_a_private_task_stays_out_of_the_audit_log()
    {
        using var mona = await TaskPerson.OfAsync(server, Employee);
        var id = await AddAsync(mona, await mona.AddAsync(new { Title = "خاصة" }), 30, "كلمة سرية جدًا");
        Assert.False(await server.Database.ReadAsync<bool>($"""SELECT "Changes"::text LIKE '%سرية%' FROM "AuditEntries" WHERE "RecordType" = 'Tasks.TimeEntry' AND "RecordId" = '{id}'"""));
    }

    [Fact]
    public async Task Hours_are_recorded_only_by_whoever_works_on_the_task()
    {
        using var mona = await TaskPerson.OfAsync(server, Employee);
        using var omar = await TaskPerson.OfAsync(server, TaskPermissions.EditOwn);
        using var reader = await TaskPerson.OfAsync(server, TaskPermissions.View);
        var open = await mona.AddAsync(new { Title = "للجميع", Visibility = "company" });
        var hidden = await mona.AddAsync(new { Title = "خاصة" });
        var reviewed = await mona.AddAsync(new { Title = "للمراجعة", Visibility = "people", ReviewerIds = new[] { omar.UserId, reader.UserId } });
        Assert.Equal("MayNotRecord", await omar.RefusedAsync("Time/Start", new { TaskId = open, TimeZone = Zone }));
        Assert.Equal("EntityNotFound", await omar.RefusedAsync("Time/Start", new { TaskId = hidden, TimeZone = Zone }));
        Assert.Equal("EntityNotFound", await omar.RefusedAsync("Time/OfTask", new { TaskId = hidden }));
        await omar.OkAsync("Time/Start", new { TaskId = reviewed, TimeZone = Zone });
        Assert.Equal("MayNotRecord", await reader.RefusedAsync("Time/Start", new { TaskId = reviewed, TimeZone = Zone }));
        Assert.True((await omar.OkAsync("Time/OfTask", new { TaskId = reviewed })).GetProperty("MayRecord").GetBoolean());
        Assert.False((await reader.OkAsync("Time/OfTask", new { TaskId = reviewed })).GetProperty("MayRecord").GetBoolean());

        // Whoever loses the task keeps the hours, without its name.
        await mona.ChangeAsync(reviewed, new { ReviewerIds = Array.Empty<int>() });
        await omar.OkAsync("Time/Stop", new { });
        var entry = Assert.Single(await EntriesAsync(omar));
        Assert.Null(Text(entry, "Title"));
        Assert.False(entry.TryGetProperty("TaskId", out _));
    }

    [Fact]
    public async Task Approved_hours_change_only_with_the_right_to_it()
    {
        using var lead = await TaskPerson.OfAsync(server, [.. Employee, TimePermissions.Correct]);
        using var second = await TaskPerson.OfAsync(server, TaskPermissions.EditOwn, TimePermissions.Review);
        using var omar = await TaskPerson.OfAsync(server, Employee);
        await TeamAsync((lead, true), (second, true), (omar, false));
        var (good, wrong) = (await AddAsync(omar, await omar.AddAsync(new { Title = "أ" }), 60), await AddAsync(omar, await omar.AddAsync(new { Title = "ب" }), 90));

        // Not handed in yet: seen by the lead, and touched by nobody else.
        Assert.Equal("NotWaiting", await lead.RefusedAsync("Time/Review", Review(omar, true, (good, 1))));
        Assert.Equal("AccessDenied", await lead.RefusedAsync("Time/Update", Change(good, 1, 5)));
        Assert.Equal(2, Number(await omar.OkAsync("Time/HandIn", Period()), "Count"));
        Assert.Equal("HandedIn", await omar.RefusedAsync("Time/Update", Change(good, 2, 5)));
        await omar.OkAsync("Time/TakeBack", Period());
        await omar.OkAsync("Time/Update", Change(good, 3, 61));
        await omar.OkAsync("Time/HandIn", Period());

        Assert.Equal("ConcurrencyConflict", await lead.RefusedAsync("Time/Review", Review(omar, true, (good, 2))));
        Assert.Equal("ReasonNeeded", await lead.RefusedAsync("Time/Review", Review(omar, false, (wrong, 4))));
        await lead.OkAsync("Time/Review", Review(omar, true, (good, 5)));
        await lead.OkAsync("Time/Review", Review(omar, false, (wrong, 4), "يوم آخر"));

        Assert.Equal("IsApproved", await omar.RefusedAsync("Time/Update", Change(good, 6, 5)));
        Assert.Equal("IsApproved", await omar.RefusedAsync("Time/Delete", new { Key = new { TimeEntryId = good, Version = 6 } }));
        Assert.Equal("AccessDenied", await second.RefusedAsync("Time/Update", Change(good, 6, 5)));
        Assert.Equal("NotWaiting", await second.RefusedAsync("Time/Review", Review(omar, false, (good, 6), "x")));
        await lead.OkAsync("Time/Update", Change(good, 6, 45));
        await omar.OkAsync("Time/Update", Change(wrong, 5, 30));

        var entries = (await EntriesAsync(omar)).ToDictionary(one => Number(one, "TimeEntryId"));
        Assert.Equal((45, "approved", 30, "returned", "يوم آخر"), (Number(entries[good], "Minutes"), Text(entries[good], "State"), Number(entries[wrong], "Minutes"), Text(entries[wrong], "State"), Text(entries[wrong], "ReviewNote")));
        Assert.Equal("TaskTimeCorrected TaskTimeReturned", await server.Database.ReadAsync<string>($"""SELECT string_agg("Kind", ' ' ORDER BY "Kind") FROM "Notices" WHERE "UserId" = {omar.UserId}"""));
        await omar.OkAsync("Time/HandIn", Period());
        Assert.Equal("submitted", Text((await EntriesAsync(omar)).Single(one => Number(one, "TimeEntryId") == wrong), "State"));
        Assert.Equal("NothingToHandIn", await omar.RefusedAsync("Time/HandIn", Period()));
    }

    [Fact]
    public async Task Nobody_reviews_their_own_hours()
    {
        using var lead = await TaskPerson.OfAsync(server, [.. Employee, TimePermissions.Correct]);
        using var other = await TaskPerson.OfAsync(server, TimePermissions.Review);
        await TeamAsync((lead, true), (other, true));
        var id = await AddAsync(lead, await lead.AddAsync(new { Title = "أ" }), 60);
        await lead.OkAsync("Time/HandIn", Period());
        Assert.Equal("NotYourOwn", await lead.RefusedAsync("Time/Review", Review(lead, true, (id, 2))));
        await other.OkAsync("Time/Review", Review(lead, true, (id, 2)));
        Assert.Equal("IsApproved", await lead.RefusedAsync("Time/Update", Change(id, 3, 5)));
    }

    [Fact]
    public async Task Hours_and_hidden_work_are_told_only_to_whoever_may_know()
    {
        using var lead = await TaskPerson.OfAsync(server, TimePermissions.Review);
        using var omar = await TaskPerson.OfAsync(server, Employee);
        using var stranger = await TaskPerson.OfAsync(server, TimePermissions.Correct);
        using var colleague = await TaskPerson.OfAsync(server, Employee);
        using var admin = new TaskPerson(await server.SignedInAsync(AdminServer.Administrator), 0, server);
        await TeamAsync((lead, true), (omar, false), (colleague, false));
        var project = await omar.ProjectAsync(new { Visibility = "company", EstimatedMinutes = 600 });
        var open = await omar.AddAsync(new { Title = "معروفة", Visibility = "project", ProjectId = project, EstimatedMinutes = 120 });
        var secret = await omar.AddAsync(new { Title = "سر كبير" });
        await AddAsync(omar, open, 60);
        var hidden = await AddAsync(omar, secret, 30, "تفاصيل السر");
        await omar.OkAsync("Time/HandIn", Period());

        foreach (var reviewer in new[] { lead, admin })
        {
            var answer = await reviewer.OkAsync("Time/List", new { From = Day(-3), To = Day(1), omar.UserId });
            Assert.Equal(2, answer.GetProperty("Entries").GetArrayLength());
            Assert.DoesNotContain("السر", answer.ToString(), StringComparison.Ordinal);
            Assert.DoesNotContain("سر كبير", answer.ToString(), StringComparison.Ordinal);
            var person = (await reviewer.OkAsync("Time/People", Period())).GetProperty("People").EnumerateArray().Single(one => Number(one, "UserId") == omar.UserId);
            Assert.Equal((90, 90), (Number(person, "Minutes"), Number(person, "Waiting")));
            var tasks = (await reviewer.OkAsync("Time/Report", Report("people", "task"))).ToString();
            Assert.DoesNotContain("سر كبير", tasks, StringComparison.Ordinal);
        }
        foreach (var other in new[] { stranger, colleague })
        {
            Assert.Empty((await other.OkAsync("Time/List", new { From = Day(-3), To = Day(1), omar.UserId })).GetProperty("Entries").EnumerateArray());
            var ofTask = await other.OkAsync("Time/OfTask", new { TaskId = open });
            Assert.Equal((60, 0), (Number(ofTask, "Minutes"), ofTask.GetProperty("Entries").GetArrayLength()));
        }
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Time/Update", Change(hidden, 2, 5)));
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Time/Review", Review(omar, true, (hidden, 2))));
        Assert.Equal("AccessDenied", await colleague.RefusedAsync("Time/People", Period()));
        Assert.Equal("AccessDenied", await colleague.RefusedAsync("Time/Report", Report("people", "day")));
        Assert.Equal("AccessDenied", await colleague.RefusedAsync("Time/Report", Report("work", "person")));

        var row = (await colleague.OkAsync("Time/Report", Report("work", "project"))).GetProperty("Rows").EnumerateArray().Single(one => one.TryGetProperty("Id", out var id) && id.GetInt32() == project);
        Assert.Equal((60, 600), (Number(row, "Minutes"), Number(row, "Estimated")));
        Assert.Equal(90, (await omar.OkAsync("Time/Report", Report("mine", "day"))).GetProperty("Rows").EnumerateArray().Sum(one => Number(one, "Minutes")));
        Assert.Equal("WrongPeriod", await omar.RefusedAsync("Time/List", new { From = "2026-01-01", To = "2026-12-01" }));
    }

    [Fact]
    public async Task Hours_outlive_a_deleted_task()
    {
        using var mona = await TaskPerson.OfAsync(server, [.. Employee, TaskPermissions.Archive, TaskPermissions.Delete]);
        var task = await mona.AddAsync(new { Title = "مؤقتة" });
        await AddAsync(mona, task, 60);
        await mona.OkAsync("Task/Archive", new { TaskIds = new[] { task } });
        Assert.Equal("MayNotRecord", await mona.RefusedAsync("Time/Start", new { TaskId = task, TimeZone = Zone }));
        await mona.OkAsync("Task/Delete", new { TaskIds = new[] { task } });
        Assert.Equal(60, Number(Assert.Single(await EntriesAsync(mona)), "Minutes"));
    }

    private async Task TeamAsync(params (TaskPerson Person, bool IsLead)[] members)
    {
        using var admin = new TaskPerson(await server.SignedInAsync(AdminServer.Administrator), 0, server);
        await admin.OkAsync("Team/Save", new { Entity = new { ArabicName = $"فريق {Guid.NewGuid():N}", Members = members.Select(one => new { one.Person.UserId, one.IsLead }) } });
    }

    /// <summary>As if the timer had been started so many minutes earlier.</summary>
    private Task<int> AgoAsync(TaskPerson person, string column, int minutes) =>
        server.Database.ReadAsync<int>($"""UPDATE "TaskTimers" SET "{column}" = "{column}" - make_interval(mins => {minutes}) WHERE "UserId" = {person.UserId} RETURNING 1""");

    private static async Task<int> AddAsync(TaskPerson person, int task, int minutes, string? note = null) =>
        Number(await person.OkAsync("Time/Create", new { RequestId = Guid.NewGuid(), TimeZone = Zone, Entity = new { TaskId = task, Minutes = minutes, Note = note } }), "TimeEntryId");

    private static async Task<JsonElement[]> EntriesAsync(TaskPerson person) => [.. (await person.OkAsync("Time/List", Period())).GetProperty("Entries").EnumerateArray()];

    private static object Period() => new { From = Day(-3), To = Day(1) };
    private static object Report(string scope, string by) => new { From = Day(-3), To = Day(1), Scope = scope, By = by };
    private static object Change(int id, int version, int minutes) => new { Key = new { TimeEntryId = id, Version = version }, TimeZone = Zone, Entity = new { Minutes = minutes } };
    private static object Review(TaskPerson whose, bool isApproved, (int Id, int Version) key, string? reason = null) =>
        new { whose.UserId, IsApproved = isApproved, Reason = reason, Keys = new[] { new { TimeEntryId = key.Id, key.Version } } };

    private static string Day(int days) => TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById(Zone)).AddDays(days).ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture);
    private static JsonElement Timer(JsonElement answer) => answer.TryGetProperty("Timer", out var timer) ? timer : default;
    private static int Number(JsonElement from, string name) => from.GetProperty(name).GetInt32();
    private static string? Text(JsonElement from, string name) => from.TryGetProperty(name, out var value) ? value.GetString() : null;
}
