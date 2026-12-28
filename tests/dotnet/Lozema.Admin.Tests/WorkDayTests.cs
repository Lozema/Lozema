using System.Globalization;
using Lozema.Admin.Tasks;
using Microsoft.Extensions.DependencyInjection;
using Serenity.Data;
using Serenity.Services;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-11.1: which days a company works.</summary>
public sealed class WorkDayTests(AdminServer server)
{

    private static WorkWeek With(params Holiday[] holidays) => new(WorkWeek.Usual.WorkDays, DayOfWeek.Sunday, 480, holidays);
    private static DateOnly Day(string day) => DateOnly.ParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture);

    [Fact]
    public void Friday_and_Saturday_are_free_until_somebody_says_otherwise()
    {
        Assert.Equal([DayOfWeek.Sunday, DayOfWeek.Monday, DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Thursday], WorkWeek.Usual.WorkDays);
        Assert.Equal(DayOfWeek.Sunday, WorkWeek.Usual.FirstDay);
        Assert.False(WorkWeek.Usual.IsWorkDay(Day("2027-01-01")));
        Assert.Equal(Day("2027-01-03"), WorkWeek.Usual.OnOrAfter(Day("2027-01-01")));
        Assert.Equal(Day("2026-12-31"), WorkWeek.Usual.OnOrBefore(Day("2027-01-02")));
    }

    [Fact]
    public void A_holiday_is_free_and_can_come_every_year()
    {
        var eid = new Holiday { FirstDate = Day("2027-03-09"), LastDate = Day("2027-03-12") };
        var winter = new Holiday { FirstDate = Day("2026-12-30"), LastDate = Day("2027-01-03"), EveryYear = true };
        var leap = new Holiday { FirstDate = Day("2028-02-29"), LastDate = Day("2028-02-29"), EveryYear = true };
        var week = With(eid, winter, leap);
        Assert.False(week.IsWorkDay(Day("2027-03-09")));
        Assert.Equal(Day("2027-03-14"), week.OnOrAfter(Day("2027-03-09")));
        Assert.True(week.IsWorkDay(Day("2028-03-09")));
        // Over the end of the year, also in later years, and never before it began.
        Assert.False(week.IsWorkDay(Day("2028-01-02")));
        Assert.False(week.IsWorkDay(Day("2028-12-31")));
        Assert.True(week.IsWorkDay(Day("2025-12-30")));
        Assert.Same(leap, week.HolidayOn(Day("2029-02-28")));
        Assert.Same(leap, week.HolidayOn(Day("2032-02-29")));
        Assert.Null(week.HolidayOn(Day("2032-02-28")));
    }

    [Fact]
    public void A_holiday_without_an_end_does_not_stop_the_search()
    {
        var week = With(new Holiday { FirstDate = Day("2020-01-01"), LastDate = Day("2040-01-01") });
        Assert.Equal(Day("2027-01-03"), week.OnOrAfter(Day("2027-01-03")));
    }

    [Fact]
    public async Task Only_whoever_has_the_right_changes_them_and_nobody_writes_over_somebody_else()
    {
        // In a server of its own: other tests count with the work days of this company.
        await using var database = await TestDatabase.CreateAsync();
        using var own = AdminServer.For(database.ConnectionString, migrate: true);
        var desk = own.Services.GetRequiredService<WorkDayStore>();
        using var connection = own.Services.GetRequiredService<ISqlConnections>().NewByKey("Default");
        var company = await database.ReadAsync<int>("""SELECT min("CompanyId") FROM "Companies" """);
        var (manager, other) = (new TaskActor(1, company, _ => true), new TaskActor(1, company, right => right != TaskPermissions.Settings));
        var wish = new WorkDaysRequest
        {
            WorkDays = [6, 0, 1, 2, 3], FirstDay = 6, DayMinutes = 420, Version = 0,
            Holidays = [new() { ArabicName = " عيد الفطر ", EnglishName = "Eid", FirstDate = Day("2027-03-09"), LastDate = Day("2027-03-12") }],
        };
        Assert.Equal("AccessDenied", Save(other, wish));
        Assert.Null(Save(manager, wish));
        var week = WorkDayStore.Read(connection, company);
        Assert.Equal((DayOfWeek.Saturday, 420, "عيد الفطر"), (week.FirstDay, week.DayMinutes, Assert.Single(week.Holidays).ArabicName));
        // The pages begin their weeks on the same day.
        Assert.Equal(6, TaskPages.ModelFor(connection, manager, own.Services.GetRequiredService<Serenity.ITextLocalizer>()).FirstDay);
        Assert.False(week.IsWorkDay(Day("2027-01-07")));
        Assert.True(week.IsWorkDay(Day("2027-01-09")));
        // Somebody else saved in between.
        Assert.Equal("ConcurrencyConflict", Save(manager, wish));

        Assert.Equal("NeedsDays", Save(manager, new() { Version = 1, DayMinutes = 480 }));
        Assert.Equal("WrongValue", Save(manager, new() { Version = 1, WorkDays = [7], DayMinutes = 480 }));
        Assert.Equal("WrongValue", Save(manager, new() { Version = 1, WorkDays = [1], DayMinutes = 0 }));
        Assert.Equal("WrongDates", Save(manager, new() { Version = 1, WorkDays = [1], DayMinutes = 480, Holidays = [new() { ArabicName = "x", FirstDate = Day("2027-03-09"), LastDate = Day("2027-03-08") }] }));
        Assert.Equal("NameNeeded", Save(manager, new() { Version = 1, WorkDays = [1], DayMinutes = 480, Holidays = [new() { FirstDate = Day("2027-03-09"), LastDate = Day("2027-03-09") }] }));
        Assert.Contains("عيد الفطر", await database.ReadAsync<string>("""SELECT string_agg(e::text, ' ') FROM "AuditEntries" e"""), StringComparison.Ordinal);

        string? Save(TaskActor actor, WorkDaysRequest request)
        {
            using var uow = new UnitOfWork(connection);
            try
            {
                desk.Save(uow, actor, request);
                uow.Commit();
                return null;
            }
            catch (ValidationError refused)
            {
                return refused.ErrorCode;
            }
        }
    }

    [Fact]
    public async Task Everybody_with_tasks_reads_them()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPermissions.View);
        var answer = await mona.OkAsync("WorkDays/Retrieve", new { });
        Assert.Equal([0, 1, 2, 3, 4], answer.GetProperty("WorkDays").EnumerateArray().Select(day => day.GetInt32()));
        Assert.False(answer.GetProperty("MayChange").GetBoolean());
        Assert.Equal("AccessDenied", await mona.RefusedAsync("WorkDays/Save", new { WorkDays = Array.Empty<int>(), DayMinutes = 480, Version = 0 }));
    }
}
