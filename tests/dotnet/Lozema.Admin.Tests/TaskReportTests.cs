using System.Globalization;
using System.Text;
using System.Text.Json;
using Lozema.Admin.Tasks;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-17: every number against one that is counted by hand from days and hours that the test wrote.</summary>
public sealed class TaskReportTests(AdminServer server)
{
    private const string Zone = "Asia/Riyadh", From = "2026-03-01", To = "2026-03-10";

    private static object Asked(string key, int project, string? measure = null, string? row = null, string? by = null, string? from = From, string? to = To) =>
        new { TimeZone = Zone, Take = 100, EqualityFilter = new { ProjectId = project }, Filter = new { Report = new { Key = key, From = from, To = to, Measure = measure, Row = row, By = by } } };

    private static string Numbers(JsonElement values) =>
        string.Join(' ', values.EnumerateArray().Select(value => value.ValueKind == JsonValueKind.Null ? "-" : Math.Round(value.GetDouble(), 2).ToString(CultureInfo.InvariantCulture)));

    private static string Total(JsonElement answer) => Numbers(answer.GetProperty("Found").GetProperty("Total"));

    private static string Row(JsonElement answer, string key) =>
        Numbers(answer.GetProperty("Found").GetProperty("Rows").EnumerateArray().Single(row => row.GetProperty("Key").GetString() == key).GetProperty("Values"));

    private static async Task<int[]> BehindAsync(TaskPerson person, object request) =>
        [.. (await person.OkAsync("Task/List", request)).GetProperty("Entities").EnumerateArray().Select(task => task.GetProperty("TaskId").GetInt32()).Order()];

    /// <summary>A task whose whole past is written by hand: when it was added, and which meaning it had from when on.</summary>
    private async Task<int> TaskAsync(TaskPerson person, object entity, string added, params (string State, string Time)[] past)
    {
        var id = await person.AddAsync(entity);
        var sql = new StringBuilder($"""
            DELETE FROM "TaskEvents" WHERE "TaskId" = {id};
            INSERT INTO "TaskEvents" ("TaskId", "Time", "Kind", "Data") VALUES ({id}, '{added}Z', 'created', '{"{\"To\":\"todo\"}"}');
            UPDATE "Tasks" SET "InsertDate" = '{added}Z' WHERE "TaskId" = {id};
            """);
        var before = TaskState.ToDo;
        foreach (var (state, time) in past)
        {
            sql.Append(CultureInfo.InvariantCulture, $$"""
                INSERT INTO "TaskEvents" ("TaskId", "Time", "Kind", "Data") VALUES ({{id}}, '{{time}}Z', 'status', '{"FromState":"{{before}}","ToState":"{{state}}"}');
                UPDATE "Tasks" SET "StatusId" = {{await server.StatusAsync(state)}}, "State" = '{{state}}', "CompletedDate" = {{(state == TaskState.Done ? $"'{time}Z'" : "NULL")}} WHERE "TaskId" = {{id}};
                """);
            before = state;
        }
        await server.WriteAsync(sql.ToString());
        return id;
    }

    [Fact]
    public async Task Completed_tasks_are_counted_on_the_day_of_the_reader_and_lead_to_themselves()
    {
        using var lead = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TaskReportPermissions.View]);
        var project = await lead.ProjectAsync(new { Visibility = "private" });
        // 21:30 in London on the 2nd is half past midnight on the 3rd in Riyadh: a day late.
        var late = await TaskAsync(lead, new { Title = "متأخرة", ProjectId = project, DueDate = "2026-03-02" }, "2026-03-01 09:00", ("active", "2026-03-01 21:30"), ("done", "2026-03-02 21:30"));
        var kept = await TaskAsync(lead, new { Title = "في موعدها", ProjectId = project, DueDate = "2026-03-03" }, "2026-03-02 21:30", ("done", "2026-03-03 20:30"));
        // Due at 12:00 in Riyadh and done an hour later on the same day.
        var hour = await TaskAsync(lead, new { Title = "بساعة", ProjectId = project, DueDate = "2026-03-05", DueTime = "12:00", TimeZone = Zone }, "2026-03-05 04:00", ("active", "2026-03-05 08:00"), ("done", "2026-03-05 10:00"));
        var free = await TaskAsync(lead, new { Title = "بلا موعد", ProjectId = project }, "2026-02-01 00:00", ("done", "2026-03-05 10:00"));
        var open = await TaskAsync(lead, new { Title = "مفتوحة", ProjectId = project }, "2026-03-04 10:00");
        await TaskAsync(lead, new { Title = "ملغاة", ProjectId = project }, "2026-03-04 10:00", ("cancelled", "2026-03-05 10:00"));
        await TaskAsync(lead, new { Title = "بعد الفترة", ProjectId = project }, "2026-03-10 21:00", ("done", "2026-03-10 21:00"));

        // Completed, with a due day, on time, late, rate.
        var ontime = await lead.OkAsync("Report/Read", Asked("ontime", project));
        Assert.Equal("4 3 1 2 33.33", Total(ontime));
        Assert.Equal("2 2 1 1 50", Row(ontime, "2026-03-03"));
        Assert.Equal("0 0 0 0 -", Row(ontime, "2026-03-04"));
        Assert.Equal("2 1 0 1 0", Row(ontime, "2026-03-05"));
        Assert.Equal(10, ontime.GetProperty("Found").GetProperty("Rows").GetArrayLength());

        // Added, completed by now, rate.
        Assert.Equal("4 3 75", Total(await lead.OkAsync("Report/Read", Asked("completion", project))));
        // From when they were added: 36.5, 23, 6 and 778 hours.
        Assert.Equal("4 210.88 29.75", Total(await lead.OkAsync("Report/Read", Asked("lead", project))));
        // Only two were ever in progress: 24 and 2 hours.
        Assert.Equal("4 2 13 13", Total(await lead.OkAsync("Report/Read", Asked("cycle", project))));

        Assert.Equal([late, kept, hour, free], await BehindAsync(lead, Asked("ontime", project)));
        Assert.Equal([late, hour], await BehindAsync(lead, Asked("ontime", project, "late")));
        Assert.Equal([hour], await BehindAsync(lead, Asked("ontime", project, "late", "2026-03-05")));
        Assert.Equal([hour, free], await BehindAsync(lead, Asked("ontime", project, null, "2026-03-05", "time")));
        Assert.Equal([late, kept, hour], await BehindAsync(lead, Asked("completion", project, "rate")));

        // What was done stays done in the past, also when it is put away.
        await lead.OkAsync("Task/Archive", new { TaskIds = new[] { free } });
        Assert.Equal("4 3 1 2 33.33", Total(await lead.OkAsync("Report/Read", Asked("ontime", project))));
        Assert.Equal([hour, free], await BehindAsync(lead, Asked("ontime", project, null, "2026-03-05")));
        Assert.Equal([open], await BehindAsync(lead, new { Take = 100, EqualityFilter = new { ProjectId = project }, Filter = new { Open = true } }));
    }

    [Fact]
    public async Task Recorded_time_is_counted_by_its_day_and_compared_with_the_estimate()
    {
        using var lead = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TaskReportPermissions.View]);
        using var other = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var guest = await TaskPerson.WithAsync(server, TaskReportPermissions.View);
        var project = await lead.ProjectAsync(new { Visibility = "private" });
        var over = await TaskAsync(lead, new { Title = "طالت", ProjectId = project, EstimatedMinutes = 120 }, "2026-03-01 09:00", ("done", "2026-03-03 09:00"));
        var under = await TaskAsync(lead, new { Title = "قصرت", ProjectId = project, EstimatedMinutes = 240, AssigneeId = guest.UserId }, "2026-03-01 09:00", ("done", "2026-03-04 09:00"));
        var guessed = await TaskAsync(lead, new { Title = "بلا ساعات", ProjectId = project, EstimatedMinutes = 600 }, "2026-03-01 09:00", ("done", "2026-03-04 09:00"));
        var unknown = await TaskAsync(lead, new { Title = "بلا تقدير", ProjectId = project }, "2026-03-01 09:00", ("done", "2026-03-04 09:00"));
        var open = await TaskAsync(lead, new { Title = "مفتوحة", ProjectId = project, EstimatedMinutes = 60 }, "2026-03-01 09:00");
        // The first day before the period and the first after it, and both its own ends.
        await HoursAsync(over, lead, "2026-02-28", 60);
        await HoursAsync(over, lead, "2026-03-01", 30, isBillable: true, TimeState.Approved);
        await HoursAsync(over, other, "2026-03-10", 90, isBillable: true);
        await HoursAsync(over, other, "2026-03-11", 60);
        await HoursAsync(under, lead, "2026-03-04", 60);
        await HoursAsync(unknown, lead, "2026-03-04", 15);
        await HoursAsync(open, other, "2026-03-05", 45, isBillable: false, TimeState.Approved);

        // Tasks with hours, minutes, billable, approved.
        var time = await lead.OkAsync("Report/Read", Asked("time", project));
        Assert.Equal("4 240 120 75", Total(time));
        Assert.Equal("4 240 120 75", Row(time, $"{project}"));
        Assert.Equal([over, under, unknown, open], await BehindAsync(lead, Asked("time", project, "recorded")));
        Assert.Equal([over], await BehindAsync(lead, Asked("time", project, "billable")));
        Assert.Equal([over, open], await BehindAsync(lead, Asked("time", project, "approved")));

        // Completed, with estimate and hours, over the estimate, estimated, recorded, share. All hours of a task count, also those of other days.
        var estimates = await lead.OkAsync("Report/Read", Asked("estimates", project));
        Assert.Equal("4 2 1 360 300 83.33", Total(estimates));
        Assert.Equal("1 1 1 120 240 200", Row(estimates, "2026-03-03"));
        Assert.Equal("3 1 0 240 60 25", Row(estimates, "2026-03-04"));
        Assert.Equal("0 0 0 0 0 -", Row(estimates, "2026-03-05"));
        Assert.Equal([over], await BehindAsync(lead, Asked("estimates", project, "over")));
        Assert.Equal([over, under], await BehindAsync(lead, Asked("estimates", project, "share")));
        Assert.Equal([over, under, guessed, unknown], await BehindAsync(lead, Asked("estimates", project)));

        // The page of the project tells all of them.
        Assert.Equal(360, (await lead.OkAsync("Project/Retrieve", new { ProjectId = project })).GetProperty("RecordedMinutes").GetInt32());

        // Hours on work that the reader does not see are not even counted, and nobody can divide them by person.
        Assert.Equal("1 60 0 0", Total(await guest.OkAsync("Report/Read", Asked("time", project))));
        Assert.Equal("1 1 0 240 60 25", Total(await guest.OkAsync("Report/Read", Asked("estimates", project))));
        Assert.Equal("InvalidFilter", await lead.RefusedAsync("Report/Read", Asked("time", project, by: "assignee")));
        Assert.Equal("InvalidFilter", await lead.RefusedAsync("Report/Read", Asked("estimates", project, by: "assignee")));

        Task HoursAsync(int task, TaskPerson person, string day, int minutes, bool isBillable = false, string state = TimeState.Open) => server.WriteAsync($"""
            INSERT INTO "TimeEntries" ("CompanyId", "UserId", "TaskId", "Day", "Minutes", "IsBillable", "State", "InsertDate", "InsertUserId", "ReviewedAt", "ReviewerId")
            SELECT "CompanyId", {person.UserId}, {task}, '{day}', {minutes}, {isBillable}, '{state}', now(), {person.UserId}, {(state == TimeState.Approved ? $"now(), {guest.UserId}" : "NULL::timestamptz, NULL::int")} FROM "Tasks" WHERE "TaskId" = {task}
            """);
    }

    [Fact]
    public async Task Planned_beginnings_count_before_the_day_a_task_was_added()
    {
        using var lead = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TaskReportPermissions.View]);
        var project = await lead.ProjectAsync(new { Visibility = "private" });
        // The 2nd begins at 21:00 of the 1st in UTC, so this took 12 hours. The other was done before its day and took none.
        await TaskAsync(lead, new { Title = "أ", ProjectId = project, StartDate = "2026-03-02" }, "2026-03-01 09:00", ("done", "2026-03-02 09:00"));
        await TaskAsync(lead, new { Title = "ب", ProjectId = project, StartDate = "2026-03-09" }, "2026-03-01 09:00", ("done", "2026-03-02 09:00"));
        await TaskAsync(lead, new { Title = "ج", ProjectId = project }, "2026-03-01 09:00", ("done", "2026-03-02 09:00"));
        Assert.Equal("3 12 12", Total(await lead.OkAsync("Report/Read", Asked("duration", project))));
    }

    [Fact]
    public async Task Blocked_and_reopened_times_are_cut_at_the_period()
    {
        using var lead = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TaskReportPermissions.View]);
        var project = await lead.ProjectAsync(new { Visibility = "private" });
        // The period begins on the 28th of February at 21:00 UTC and ends on the 10th of March at 21:00.
        var twice = await TaskAsync(lead, new { Title = "مرتان", ProjectId = project }, "2026-02-20 00:00",
            ("blocked", "2026-02-28 11:00"), ("active", "2026-02-28 23:00"), ("blocked", "2026-03-04 00:00"), ("todo", "2026-03-04 04:00"));
        var still = await TaskAsync(lead, new { Title = "ما زالت", ProjectId = project }, "2026-03-01 00:00", ("blocked", "2026-03-10 11:00"));
        await TaskAsync(lead, new { Title = "قبلها", ProjectId = project }, "2026-02-01 00:00", ("blocked", "2026-02-02 00:00"), ("todo", "2026-02-03 00:00"));
        var again = await TaskAsync(lead, new { Title = "عادت", ProjectId = project }, "2026-02-01 00:00",
            ("done", "2026-02-02 00:00"), ("active", "2026-03-02 00:00"), ("done", "2026-03-03 00:00"), ("todo", "2026-03-04 00:00"), ("done", "2026-03-05 00:00"));
        await TaskAsync(lead, new { Title = "عادت قبلها", ProjectId = project }, "2026-02-01 00:00", ("cancelled", "2026-02-02 00:00"), ("todo", "2026-02-03 00:00"));

        // Two and four hours of the one, ten of the other.
        var blocked = await lead.OkAsync("Report/Read", Asked("blocked", project));
        Assert.Equal("2 1 16 8", Total(blocked));
        Assert.Equal("2 1 16 8", Row(blocked, $"{project}"));
        Assert.Equal([twice, still], await BehindAsync(lead, Asked("blocked", project, "total")));
        Assert.Equal([still], await BehindAsync(lead, Asked("blocked", project, "still", $"{project}")));

        Assert.Equal("1 0 2", Total(await lead.OkAsync("Report/Read", Asked("reopened", project))));
        Assert.Equal([again], await BehindAsync(lead, Asked("reopened", project, "times")));
    }

    [Fact]
    public async Task Approvals_are_measured_from_the_request_to_the_answer()
    {
        using var lead = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TaskReportPermissions.View]);
        var project = await lead.ProjectAsync(new { Visibility = "private" });
        // The period begins on the 28th of February at 21:00 UTC and ends on the 10th of March at 21:00.
        var twice = await lead.AddAsync(new { Title = "مرتان", ProjectId = project });
        var once = await lead.AddAsync(new { Title = "مرة", ProjectId = project });
        var none = await lead.AddAsync(new { Title = "بلا إجابة", ProjectId = project });
        string Approval(int task, string state, string asked, string? ended) => $"""
            INSERT INTO "Approvals" ("CompanyId", "Subject", "SubjectId", "UserId", "InsertDate", "InOrder", "SeparateDuties", "State", "EndedDate")
            SELECT "CompanyId", 'task', {task}, {lead.UserId}, '{asked}Z', false, true, '{state}', {(ended is null ? "NULL" : $"'{ended}Z'")} FROM "Tasks" WHERE "TaskId" = {task};
            """;
        await server.WriteAsync(
            // Two hours, and four that began before the period.
            Approval(twice, "changes", "2026-03-02 08:00", "2026-03-02 10:00") + Approval(twice, "approved", "2026-02-28 18:00", "2026-02-28 22:00")
            + Approval(once, "approved", "2026-03-05 00:00", "2026-03-06 00:00") + Approval(once, "rejected", "2026-03-10 20:00", "2026-03-10 21:00")
            + Approval(none, "withdrawn", "2026-03-03 00:00", "2026-03-04 00:00") + Approval(none, "waiting", "2026-03-05 00:00", null));

        // Tasks, requests, rejected or sent back, average of 2, 4 and 24 hours, longest.
        var found = await lead.OkAsync("Report/Read", Asked("approval", project));
        Assert.Equal("2 3 1 10 24", Total(found));
        Assert.Equal("2 3 1 10 24", Row(found, $"{project}"));
        Assert.Equal([twice, once], await BehindAsync(lead, Asked("approval", project)));
        Assert.Equal([twice], await BehindAsync(lead, Asked("approval", project, "back")));
    }

    [Fact]
    public async Task What_is_left_of_a_project_is_told_for_the_end_of_each_day()
    {
        using var lead = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TaskReportPermissions.View]);
        var project = await lead.ProjectAsync(new { Visibility = "private" });
        var first = await TaskAsync(lead, new { Title = "أ", ProjectId = project, EstimatedMinutes = 60 }, "2026-02-01 00:00", ("done", "2026-03-02 08:00"), ("todo", "2026-03-03 08:00"), ("done", "2026-03-05 08:00"));
        var second = await TaskAsync(lead, new { Title = "ب", ProjectId = project, EstimatedMinutes = 30 }, "2026-03-02 08:00");
        var third = await TaskAsync(lead, new { Title = "ج", ProjectId = project }, "2026-03-03 08:00", ("cancelled", "2026-03-04 08:00"));

        var down = await lead.OkAsync("Report/Read", Asked("burndown", project, to: "2026-03-05"));
        Assert.Equal(["1 60", "1 30", "3 90", "2 90", "1 30"], down.GetProperty("Found").GetProperty("Rows").EnumerateArray().Select(row => Numbers(row.GetProperty("Values"))));
        Assert.Equal("1 30", Total(down));
        var up = await lead.OkAsync("Report/Read", Asked("burnup", project, to: "2026-03-05"));
        Assert.Equal(["1 0", "2 1", "3 0", "2 0", "2 1"], up.GetProperty("Found").GetProperty("Rows").EnumerateArray().Select(row => Numbers(row.GetProperty("Values"))));

        Assert.Equal([first, second, third], await BehindAsync(lead, Asked("burndown", project, "left", "2026-03-03")));
        Assert.Equal([second], await BehindAsync(lead, Asked("burndown", project, "left", to: "2026-03-05")));
        Assert.Equal([first], await BehindAsync(lead, Asked("burnup", project, "done", "2026-03-02")));
        Assert.Equal("ProjectNeeded", await lead.RefusedAsync("Report/Read", new { TimeZone = Zone, Filter = new { Report = new { Key = "burndown" } } }));
    }

    [Fact]
    public async Task The_present_is_counted_by_project_team_and_person_in_the_order_of_the_names()
    {
        using var lead = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TaskPermissions.Teams, TaskReportPermissions.View]);
        using var other = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await lead.ProjectAsync(new { Visibility = "private", ProgressBy = "manual", Progress = 40, Members = new[] { new { other.UserId, Role = "member" } } });
        var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById(Zone)).DateTime);
        string Day(int days) => today.AddDays(days).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        await lead.AddAsync(new { Title = "أ", ProjectId = project, AssigneeId = other.UserId, DueDate = Day(-2), EstimatedMinutes = 90 });
        await lead.AddAsync(new { Title = "ب", ProjectId = project, AssigneeId = other.UserId, DueDate = Day(-5) });
        await lead.AddAsync(new { Title = "ج", ProjectId = project, AssigneeId = lead.UserId, DueDate = Day(3), EstimatedMinutes = 30 });
        await lead.AddAsync(new { Title = "د", ProjectId = project, StatusId = await server.StatusAsync("done") });
        await lead.AddAsync(new { Title = "هـ", ProjectId = project, StatusId = await server.StatusAsync("cancelled") });

        Assert.Equal("2 3.5 5", Total(await lead.OkAsync("Report/Read", Asked("overdue", project))));
        var work = await lead.OkAsync("Report/Read", Asked("workload", project));
        Assert.Equal("3 2 120 1", Total(work));
        Assert.Equal("2 2 90 1", Row(work, $"{other.UserId}"));
        Assert.Equal("1 0 30 0", Row(work, $"{lead.UserId}"));
        // By name, and never by who has the most.
        var names = work.GetProperty("Found").GetProperty("Rows").EnumerateArray().Select(row => row.GetProperty("Name").GetString()!).ToList();
        Assert.Equal(names.Order(StringComparer.Ordinal), names);

        Assert.Equal("4 3 2 1", Row(await lead.OkAsync("Report/Read", Asked("projects", project)), $"{project}"));
        Assert.Equal("4 3 2 1", Row(await lead.OkAsync("Report/Read", Asked("teams", project)), ""));
        var progress = await lead.OkAsync("Report/Read", Asked("progress", project));
        Assert.Equal("4 1 25 40 2", Row(progress, $"{project}"));
        Assert.Equal("4 1 25 - 2", Total(progress));

        var counts = (await lead.OkAsync("Report/Counts", new { By = "status", TimeZone = Zone, EqualityFilter = new { ProjectId = project } })).GetProperty("Groups").EnumerateArray().ToDictionary(group => group.GetProperty("State").GetString()!, group => group.GetProperty("Count").GetInt32());
        Assert.Equal((3, 1, 1), (counts["todo"], counts["done"], counts["cancelled"]));
    }

    [Fact]
    public async Task A_report_counts_only_what_its_reader_sees()
    {
        using var lead = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TaskReportPermissions.View]);
        using var guest = await TaskPerson.WithAsync(server, TaskReportPermissions.View);
        using var chief = await TaskPerson.WithAsync(server, TaskPermissions.All, TaskReportPermissions.View);
        using var plain = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await lead.ProjectAsync(new { Visibility = "private" });
        await lead.AddAsync(new { Title = "سر", ProjectId = project, Visibility = "private", DueDate = "2026-03-01" });
        await lead.AddAsync(new { Title = "للأعضاء", ProjectId = project, DueDate = "2026-03-01" });
        var shared = await lead.AddAsync(new { Title = "لواحد", ProjectId = project, DueDate = "2026-03-01", AssigneeId = guest.UserId });

        Assert.StartsWith("3 ", Total(await lead.OkAsync("Report/Read", Asked("overdue", project))), StringComparison.Ordinal);
        Assert.StartsWith("2 ", Total(await chief.OkAsync("Report/Read", Asked("overdue", project))), StringComparison.Ordinal);
        // One task was shared alone. The project stays unknown, and so does everything else in it.
        var seen = await guest.OkAsync("Report/Read", Asked("overdue", project));
        Assert.StartsWith("1 ", Total(seen), StringComparison.Ordinal);
        Assert.Equal("", seen.GetProperty("Found").GetProperty("Rows").EnumerateArray().Single().GetProperty("Key").GetString());
        Assert.Equal([shared], await BehindAsync(guest, Asked("overdue", project, "late")));
        Assert.Empty(await BehindAsync(guest, Asked("overdue", project, "late", $"{project}")));

        Assert.Equal("AccessDenied", await plain.RefusedAsync("Report/Read", Asked("overdue", project)));
        Assert.Equal("NoSuchReport", await lead.RefusedAsync("Report/Read", Asked("ranking", project)));
        Assert.Equal("InvalidFilter", await lead.RefusedAsync("Report/Read", Asked("ontime", project, by: "assignee")));
        Assert.Equal("InvalidFilter", await lead.RefusedAsync("Task/List", Asked("ontime", project, "'; DROP TABLE")));
        Assert.Equal("InvalidFilter", await lead.RefusedAsync("Task/List", Asked("overdue", project, null, "1 OR 1=1")));
        Assert.Equal("InvalidPeriod", await lead.RefusedAsync("Report/Read", Asked("ontime", project, from: "2026-03-11")));
    }

    [Fact]
    public async Task Every_report_can_be_read_in_every_way_and_exported()
    {
        using var lead = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TaskPermissions.Export, TaskReportPermissions.View]);
        var project = await lead.ProjectAsync(new { Visibility = "private", Name = "مشروع التقارير" });
        await TaskAsync(lead, new { Title = "أ", ProjectId = project, DueDate = "2026-03-03" }, "2026-03-01 09:00", ("active", "2026-03-02 09:00"), ("done", "2026-03-02 21:30"));
        var reports = (await lead.OkAsync("Report/List", new { })).GetProperty("Reports").EnumerateArray().ToList();
        Assert.Equal(17, reports.Count);
        foreach (var report in reports)
        {
            var key = report.GetProperty("Key").GetString()!;
            Assert.NotEqual("", report.GetProperty("Formula").GetString());
            foreach (var by in report.GetProperty("By").EnumerateArray().Select(by => by.GetProperty("Key").GetString()))
            {
                var answer = await lead.OkAsync("Report/Read", Asked(key, project, by: by));
                // Whatever a number counts, the list behind it is that long.
                var (columns, total) = (answer.GetProperty("Found").GetProperty("Columns").EnumerateArray().ToList(), answer.GetProperty("Found").GetProperty("Total"));
                for (var at = 0; at < columns.Count; at++)
                {
                    var behind = await BehindAsync(lead, Asked(key, project, columns[at].GetProperty("Key").GetString(), by: by));
                    if (columns[at].GetProperty("Unit").GetString() == "count" && columns[at].GetProperty("Key").GetString() != "times")
                        Assert.Equal(total[at].GetDouble(), behind.Length);
                }
            }
        }

        using var file = await lead.SendAsync("Report/Export", new { TimeZone = Zone, Format = "csv", EqualityFilter = new { ProjectId = project }, Filter = new { Report = new { Key = "ontime", From, To, By = "project" } } });
        var text = await file.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);
        Assert.Equal(["المشروع,اكتملت,لها موعد,في موعدها,بعد موعدها,نسبة الالتزام بالموعد (%)", "مشروع التقارير,1,1,1,0,100", "الكل,1,1,1,0,100"], text.TrimStart('\uFEFF').Split("\r\n", StringSplitOptions.RemoveEmptyEntries));
    }

    /// <summary>The document says of every report what the page says of it.</summary>
    [Fact]
    public async Task Every_formula_stands_in_the_document()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder!.FullName, "Lozema.slnx")))
            folder = folder.Parent;
        var document = await File.ReadAllTextAsync(Path.Combine(folder.FullName, "docs/tasks/metrics.md"), TestContext.Current.CancellationToken);
        using var texts = JsonDocument.Parse(await File.ReadAllTextAsync(Path.Combine(folder.FullName, "examples/Lozema.Admin/texts/resources/site.texts.en.json"), TestContext.Current.CancellationToken));
        var formulas = texts.RootElement.GetProperty("Site").GetProperty("TaskReports").EnumerateObject().Where(text => text.Name.EndsWith("Formula", StringComparison.Ordinal)).ToList();
        Assert.Equal(17, formulas.Count);
        Assert.All(formulas, text => Assert.Contains($"| {text.Value.GetString()} |", document, StringComparison.Ordinal));
    }
}
