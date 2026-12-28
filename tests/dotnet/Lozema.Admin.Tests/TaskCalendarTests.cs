using System.Globalization;
using System.Text.Json;
using Lozema.Admin.Tasks;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-11.2: a day is the same day for every reader, and an hour is the same moment.</summary>
[Collection(nameof(RecurringTasks))]
public sealed class TaskCalendarTests(AdminServer server)
{
    private const string Riyadh = "Asia/Riyadh", Cairo = "Africa/Cairo";

    [Theory]
    [InlineData("2027-04-30")] // The clocks of Cairo jump over its midnight.
    [InlineData("2027-10-28")] // And this day has 25 hours there.
    [InlineData("2027-03-28")]
    [InlineData("2027-03-14")]
    public async Task A_day_stays_the_same_in_every_zone(string day)
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var id = await mona.AddAsync(new { Title = "يوم", DueDate = day });
        foreach (var zone in new[] { Riyadh, Cairo, "Europe/Berlin", "America/New_York", "Pacific/Kiritimati", "Pacific/Pago_Pago" })
        {
            Assert.Equal((null, day), await PlaceAsync(mona, id, day, day, zone));
            var version = await server.Database.ReadAsync<int>($"""SELECT "Version" FROM "Tasks" WHERE "TaskId" = {id}""");
            await mona.OkAsync("Calendar/Move", new { TaskId = id, Version = version, TimeZone = zone, Start = day, End = day });
            Assert.Equal((day, day), await PlaceAsync(mona, id, day, day, zone));
            await mona.OkAsync("Calendar/Move", new { TaskId = id, Version = version + 1, TimeZone = zone, End = day });
            var before = DateOnly.ParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture).AddDays(-1).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
            Assert.Null(await PlaceAsync(mona, id, before, before, zone));
        }
    }

    [Fact]
    public async Task An_hour_is_told_by_the_clocks_of_the_reader_and_kept_by_those_of_the_task()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var id = await mona.AddAsync(new { Title = "اجتماع", StartDate = "2027-01-10", StartTime = "00:30", DueDate = "2027-01-10", DueTime = "01:30", TimeZone = Riyadh });
        // An hour behind, so it is the evening before.
        Assert.Equal(("2027-01-09T23:30", "2027-01-10T00:30"), await PlaceAsync(mona, id, "2027-01-09", "2027-01-09", Cairo));
        await mona.OkAsync("Calendar/Move", new { TaskId = id, Version = 1, TimeZone = Cairo, Start = "2027-01-12T23:15", End = "2027-01-13T00:15" });
        var task = (await mona.ReadAsync(id)).GetProperty("Entity");
        Assert.Equal(("2027-01-13", "00:15", "2027-01-13", "01:15", Riyadh), (Text(task, "StartDate"), Text(task, "StartTime"), Text(task, "DueDate"), Text(task, "DueTime"), Text(task, "TimeZone")));
        // Dropped among the whole days, it has no hour any more. With an hour again it gets the zone of whoever gives it.
        await mona.OkAsync("Calendar/Move", new { TaskId = id, Version = 2, TimeZone = Cairo, Start = "2027-01-14", End = "2027-01-15" });
        Assert.Null(Text((await mona.ReadAsync(id)).GetProperty("Entity"), "TimeZone"));
        await mona.OkAsync("Calendar/Move", new { TaskId = id, Version = 3, TimeZone = Cairo, End = "2027-01-15T09:00" });
        Assert.Equal(Cairo, Text((await mona.ReadAsync(id)).GetProperty("Entity"), "TimeZone"));

        Assert.Equal("ConcurrencyConflict", await mona.RefusedAsync("Calendar/Move", new { TaskId = id, Version = 1, TimeZone = Cairo, End = "2027-01-15" }));
        Assert.Equal("WrongValue", await mona.RefusedAsync("Calendar/Move", new { TaskId = id, Version = 4, TimeZone = Cairo, End = "tomorrow" }));
        Assert.Equal("WrongDates", await mona.RefusedAsync("Calendar/Move", new { TaskId = id, Version = 4, TimeZone = Cairo, Start = "2027-01-16", End = "2027-01-15" }));
    }

    [Fact]
    public async Task The_server_and_the_database_agree_on_hours_that_are_missing_or_come_twice()
    {
        foreach (var (zone, moment) in new[] { ("Europe/Berlin", "2027-03-28T02:30"), ("Europe/Berlin", "2027-10-31T02:30"), (Cairo, "2027-04-30T00:30"), (Cairo, "2027-10-28T23:30"), ("America/New_York", "2027-11-07T01:15"), ("Europe/London", "2027-10-31T01:15") })
        {
            var expected = await server.Database.ReadAsync<string>($"""SELECT to_char(('{moment}'::timestamp AT TIME ZONE '{zone}') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI')""");
            Assert.Equal((moment, expected), (moment, LocalTime.Read(moment)!.Value.In(TimeZoneInfo.FindSystemTimeZoneById(zone), TimeZoneInfo.Utc).ToString()));
        }
    }

    [Fact]
    public async Task It_shows_what_the_reader_sees_and_the_filters_leave()
    {
        // It asks for everything in these days, so it needs a server on which no other test has shared a task with the whole company.
        await using var own = new AdminServer();
        await own.InitializeAsync();
        using var mona = await TaskPerson.WithAsync(own, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(own, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new { Name = "مشروع مغلق", Visibility = "private" });
        var secret = await mona.AddAsync(new { Title = "سر", DueDate = "2027-05-10" });
        var shared = await mona.AddAsync(new { Title = "مشتركة", ProjectId = project, Visibility = "people", AssigneeId = omar.UserId, StartDate = "2027-05-01", DueDate = "2027-05-20" });
        var past = await mona.AddAsync(new { Title = "متأخرة", DueDate = "2020-05-10" });
        var began = await mona.AddAsync(new { Title = "بدأت", StartDate = "2027-05-11" });

        Assert.Equal(new HashSet<int> { secret, shared, began }, await IdsAsync(mona, new { From = "2027-05-10", To = "2027-05-12", TimeZone = Riyadh }));
        Assert.Equal([shared], await IdsAsync(omar, new { From = "2027-05-10", To = "2027-05-12", TimeZone = Riyadh }));
        Assert.Equal([shared], await IdsAsync(mona, new { From = "2027-05-10", To = "2027-05-12", TimeZone = Riyadh, ProjectId = project }));
        Assert.Equal([shared], await IdsAsync(mona, new { From = "2027-05-10", To = "2027-05-12", TimeZone = Riyadh, Filter = new { PersonId = omar.UserId } }));
        // He sees the task, and not the project in which it is.
        var item = (await omar.OkAsync("Calendar/Read", new { From = "2027-05-10", To = "2027-05-12", TimeZone = Riyadh })).GetProperty("Items").EnumerateArray().Single(one => one.GetProperty("TaskId").GetInt32() == shared);
        Assert.Equal((null, true), (Text(item, "ProjectName"), item.GetProperty("MayEdit").GetBoolean()));
        var late = (await mona.OkAsync("Calendar/Read", new { From = "2020-05-01", To = "2020-05-31", TimeZone = Riyadh })).GetProperty("Items").EnumerateArray().Single(one => one.GetProperty("TaskId").GetInt32() == past);
        Assert.True(late.GetProperty("IsOverdue").GetBoolean());

        Assert.Equal("WrongPeriod", await mona.RefusedAsync("Calendar/Read", new { From = "2027-01-01", To = "2027-12-31", TimeZone = Riyadh }));
        Assert.Equal("WrongPeriod", await mona.RefusedAsync("Calendar/Read", new { From = "2027-01-02", To = "2027-01-01", TimeZone = Riyadh }));
        Assert.Equal("InvalidTimeZone", await mona.RefusedAsync("Calendar/Read", new { From = "2027-01-01", To = "2027-01-02" }));
        Assert.Equal("EntityNotFound", await omar.RefusedAsync("Calendar/Move", new { TaskId = secret, Version = 1, TimeZone = Riyadh, End = "2027-05-11" }));
    }

    [Fact]
    public async Task Planned_days_of_a_series_are_there_without_a_task()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var id = await mona.AddAsync(new { Title = "أسبوعية", StartDate = "2027-06-06", StartTime = "22:30", DueDate = "2027-06-06", DueTime = "23:30", TimeZone = Cairo });
        await mona.OkAsync("Recurrence/Save", new { TaskId = id, Rule = new { Unit = "week", Until = "2027-06-20" }, TimeZone = Cairo });
        // In June Cairo and Riyadh have the same clocks. In Kiritimati it is the next day already.
        Assert.Equal(["2027-06-13T22:30", "2027-06-20T22:30"], await PlannedAsync(mona, Riyadh));
        Assert.Equal(["2027-06-14T09:30", "2027-06-21T09:30"], await PlannedAsync(mona, "Pacific/Kiritimati"));
        Assert.Empty(await PlannedAsync(omar, Riyadh));
        await mona.OkAsync("Recurrence/Skip", new { TaskId = id, Day = "2027-06-13" });
        Assert.Equal(["2027-06-20T22:30"], await PlannedAsync(mona, Riyadh));
        await mona.OkAsync("Recurrence/Pause", new { TaskId = id, Pause = true });
        Assert.Empty(await PlannedAsync(mona, Riyadh));

        async Task<List<string?>> PlannedAsync(TaskPerson person, string zone) =>
            [.. (await person.OkAsync("Calendar/Read", new { From = "2027-06-01", To = "2027-06-30", TimeZone = zone })).GetProperty("Items").EnumerateArray().Where(one => Text(one, "Planned") is not null && one.GetProperty("TaskId").GetInt32() == id).Select(one => Text(one, "Start"))];
    }

    private static string? Text(JsonElement one, string name) => one.TryGetProperty(name, out var value) && value.ValueKind != JsonValueKind.Null ? value.GetString() : null;

    private static async Task<HashSet<int>> IdsAsync(TaskPerson person, object request) => [.. (await person.OkAsync("Calendar/Read", request)).GetProperty("Items").EnumerateArray().Select(one => one.GetProperty("TaskId").GetInt32())];

    private static async Task<(string?, string?)?> PlaceAsync(TaskPerson person, int id, string from, string to, string zone)
    {
        foreach (var one in (await person.OkAsync("Calendar/Read", new { From = from, To = to, TimeZone = zone })).GetProperty("Items").EnumerateArray())
            if (one.GetProperty("TaskId").GetInt32() == id)
                return (Text(one, "Start"), Text(one, "End"));
        return null;
    }
}
