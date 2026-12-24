using System.Text.Json;
using Lozema.Admin.Tasks;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-13.3: planned work against work time, and who may see whose.</summary>
public sealed class TaskWorkloadTests(AdminServer server) : IClassFixture<AdminServer>
{
    private static readonly DateOnly Sunday = new(2027, 1, 3);
    private static readonly WorkWeek Usual = WorkWeek.Usual;
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    [Fact]
    public void Work_is_spread_over_work_days_and_never_before_today()
    {
        Assert.Equal([(Sunday, 34), (Sunday.AddDays(1), 33), (Sunday.AddDays(2), 33)], WorkloadPlan.Spread(Usual, Sunday, null, Sunday.AddDays(2), 100));
        // Over a weekend, from a start in the past, and from one in the future.
        Assert.Equal([Sunday.AddDays(4), Sunday.AddDays(7)], Days(Sunday.AddDays(4), Sunday, Sunday.AddDays(7)));
        Assert.Equal([Sunday.AddDays(3), Sunday.AddDays(4)], Days(Sunday, Sunday.AddDays(3), Sunday.AddDays(4)));
        // Overdue, and due on a day off: the next work day.
        Assert.Equal([Sunday.AddDays(1)], Days(Sunday.AddDays(1), Sunday, Sunday));
        Assert.Equal([Sunday.AddDays(7)], Days(Sunday.AddDays(5), null, Sunday.AddDays(6)));
        // One minute for three days, no day at all, nothing left, and a due day by mistake.
        Assert.Equal([(Sunday, 1)], WorkloadPlan.Spread(Usual, Sunday, null, Sunday.AddDays(2), 1));
        Assert.Empty(WorkloadPlan.Spread(Usual, Sunday, Sunday, null, 60));
        Assert.Empty(WorkloadPlan.Spread(Usual, Sunday, null, Sunday, 0));
        Assert.Equal(100_000, WorkloadPlan.Spread(Usual, Sunday, null, DateOnly.MaxValue, 100_000).Sum(one => one.Minutes));

        var holiday = new WorkWeek(Usual.WorkDays, Usual.FirstDay, Usual.DayMinutes, [new() { FirstDate = Sunday, LastDate = Sunday.AddDays(1) }]);
        Assert.Equal([Sunday.AddDays(2)], WorkloadPlan.Spread(holiday, Sunday, null, Sunday.AddDays(2), 60).Select(one => one.Day));

        static IEnumerable<DateOnly> Days(DateOnly today, DateOnly? start, DateOnly due) => WorkloadPlan.Spread(Usual, today, start, due, 600).Select(one => one.Day);
    }

    [Fact]
    public async Task A_lead_sees_the_planned_work_of_the_team_and_hidden_work_only_as_a_sum()
    {
        using var lead = await TaskPerson.OfAsync(server, TaskPermissions.Create, TaskPermissions.EditOwn, TaskPermissions.Assign, TimePermissions.Workload);
        using var member = await TaskPerson.OfAsync(server, TaskPermissions.Create, TaskPermissions.EditOwn, TaskPermissions.Assign);
        using var stranger = await TaskPerson.OfAsync(server, TaskPermissions.Create, TaskPermissions.EditOwn, TimePermissions.Workload);
        var team = await TeamAsync(lead, member);
        var due = $"{Today.AddDays(20):yyyy-MM-dd}";

        var seen = await member.AddAsync(new { Title = "seen", Visibility = "company", DueDate = due, EstimatedMinutes = 600, AssigneeId = member.UserId });
        await member.AddAsync(new { Title = "for named people", Visibility = "people", DueDate = due, EstimatedMinutes = 90, AssigneeId = member.UserId });
        await member.AddAsync(new { Title = "private", Visibility = "private", DueDate = due, EstimatedMinutes = 5000 });
        await member.AddAsync(new { Title = "no day", Visibility = "company", EstimatedMinutes = 45, AssigneeId = member.UserId });
        await member.AddAsync(new { Title = "no estimate", Visibility = "company", DueDate = due, AssigneeId = member.UserId });
        await member.OkAsync("Time/Create", new { RequestId = Guid.NewGuid(), TimeZone = "UTC", Entity = new { TaskId = seen, Day = $"{Today:yyyy-MM-dd}", Minutes = 60 } });

        var row = await RowAsync(lead, member.UserId);
        Assert.Equal((540 + 90, 90, 45, 1), (Planned(row), row.GetProperty("Hidden").GetInt32(), row.GetProperty("Undated").GetInt32(), row.GetProperty("NoEstimate").GetInt32()));
        var answer = await lead.OkAsync("Workload/Of", new { member.UserId, TimeZone = "UTC" });
        Assert.DoesNotContain("named people", answer.ToString(), StringComparison.Ordinal);
        Assert.DoesNotContain("private", answer.ToString(), StringComparison.Ordinal);
        Assert.Equal(["seen", "no estimate", "no day"], answer.GetProperty("Tasks").EnumerateArray().Select(one => one.GetProperty("Title").GetString()));

        // Whoever leads nobody sees only themselves, and whoever has no right sees nothing.
        Assert.Equal([], (await PeopleAsync(stranger)).Where(one => Id(one) != stranger.UserId));
        Assert.Equal("EntityNotFound", await stranger.RefusedAsync("Workload/Of", new { member.UserId, TimeZone = "UTC" }));
        Assert.Equal([], (await PeopleAsync(stranger, new { TeamId = team, TimeZone = "UTC" })).Select(Id));
        Assert.Equal("AccessDenied", await member.RefusedAsync("Workload/List", new { }));

        // A team that ends takes its members with it.
        await server.WriteAsync($"""UPDATE "Teams" SET "IsActive" = 0 WHERE "TeamId" = {team}""");
        Assert.DoesNotContain(member.UserId, (await PeopleAsync(lead)).Select(Id));
    }

    [Fact]
    public async Task What_is_left_is_divided_and_nothing_counts_twice()
    {
        using var lead = await TaskPerson.OfAsync(server, TaskPermissions.Create, TaskPermissions.EditOwn, TaskPermissions.Assign, TimePermissions.Workload);
        using var member = await TaskPerson.OfAsync(server, TaskPermissions.Create, TaskPermissions.EditOwn);
        await TeamAsync(lead, member);
        var due = $"{Today.AddDays(10):yyyy-MM-dd}";
        // 100 for two people, an odd minute for one of them.
        await lead.AddAsync(new { Title = "both", Visibility = "company", DueDate = due, EstimatedMinutes = 101, AssigneeId = lead.UserId, AssigneeIds = new[] { member.UserId } });
        Assert.Equal((50, 51), (Math.Min(Planned(await RowAsync(lead, lead.UserId)), Planned(await RowAsync(lead, member.UserId))), Math.Max(Planned(await RowAsync(lead, lead.UserId)), Planned(await RowAsync(lead, member.UserId)))));

        // The estimate of a task holds those of its subtasks. A cancelled one gives its part back, and more hours than planned leave nothing.
        var before = Planned(await RowAsync(lead, lead.UserId));
        var above = await lead.AddAsync(new { Title = "above", Visibility = "company", DueDate = due, EstimatedMinutes = 300, AssigneeId = lead.UserId });
        var part = await lead.AddAsync(new { Title = "part", Visibility = "company", DueDate = due, EstimatedMinutes = 120, AssigneeId = lead.UserId, ParentId = above });
        Assert.Equal(before + 300, Planned(await RowAsync(lead, lead.UserId)));
        await lead.OkAsync("Task/Update", new { TaskId = part, Version = 1, Entity = new { StatusId = await server.StatusAsync("cancelled") } });
        Assert.Equal(before + 300, Planned(await RowAsync(lead, lead.UserId)));
        await lead.OkAsync("Time/Create", new { RequestId = Guid.NewGuid(), TimeZone = "UTC", Entity = new { TaskId = above, Day = $"{Today:yyyy-MM-dd}", Minutes = 400 } });
        Assert.Equal(before, Planned(await RowAsync(lead, lead.UserId)));
    }

    [Fact]
    public async Task The_columns_follow_the_week_of_the_company()
    {
        using var lead = await TaskPerson.OfAsync(server, TimePermissions.Workload);
        var next = Today.AddDays(14);
        var weeks = (await lead.OkAsync("Workload/List", new { From = $"{next:yyyy-MM-dd}", TimeZone = "UTC" })).GetProperty("Columns").EnumerateArray().ToList();
        Assert.Equal(8, weeks.Count);
        Assert.All(weeks, one => Assert.Equal(5 * 480, one.GetProperty("Capacity").GetInt32()));
        Assert.Equal(DayOfWeek.Sunday, DateOnly.FromDateTime(weeks[0].GetProperty("First").GetDateTime()).DayOfWeek);
        var days = (await lead.OkAsync("Workload/List", new { From = $"{next:yyyy-MM-dd}", ByDay = true, TimeZone = "UTC" })).GetProperty("Columns").EnumerateArray().Select(one => one.GetProperty("Capacity").GetInt32());
        Assert.Equal([480, 480, 480, 480, 480, 0, 0], days);
        // Time that is over can hold no work.
        var past = (await lead.OkAsync("Workload/List", new { From = $"{Today.AddDays(-14):yyyy-MM-dd}", ByDay = true, TimeZone = "UTC" })).GetProperty("Columns").EnumerateArray();
        Assert.All(past, one => Assert.Equal(0, one.GetProperty("Capacity").GetInt32()));
        Assert.Equal("WrongValue", await lead.RefusedAsync("Workload/List", new { From = "9999-01-01", TimeZone = "UTC" }));
    }

    private async Task<int> TeamAsync(TaskPerson lead, TaskPerson member)
    {
        var id = await server.Database.ReadAsync<int>($"""INSERT INTO "Teams" ("CompanyId", "ArabicName", "InsertDate", "InsertUserId") VALUES ((SELECT min("CompanyId") FROM "Companies"), 'Team {Guid.NewGuid():N}', now(), 0) RETURNING "TeamId" """);
        await server.WriteAsync($"""INSERT INTO "TeamMembers" ("TeamId", "UserId", "IsLead") VALUES ({id}, {lead.UserId}, true), ({id}, {member.UserId}, false)""");
        return id;
    }

    private static int Id(JsonElement person) => person.GetProperty("UserId").GetInt32();
    private static int Planned(JsonElement person) => person.GetProperty("Planned").EnumerateArray().Sum(one => one.GetInt32());
    private static async Task<List<JsonElement>> PeopleAsync(TaskPerson person, object? request = null) => [.. (await person.OkAsync("Workload/List", request ?? new { TimeZone = "UTC" })).GetProperty("People").EnumerateArray()];
    private static async Task<JsonElement> RowAsync(TaskPerson reader, int userId) => (await PeopleAsync(reader)).Single(one => Id(one) == userId);
}
