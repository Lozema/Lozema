using System.Collections.Concurrent;
using System.Diagnostics;
using System.Text.Json;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>TM-19.2: how often the list and the board ask the database. The number may not grow with the rows. TM-06.5: tasks and projects in the search of the header.</summary>
public sealed class TaskQuestionsTests(AdminServer server)
{
    /// <summary>In docs/tasks/performance.md.</summary>
    private const int Most = 12;
    private static readonly string[] Tag = ["سؤال"];

    [Theory]
    [InlineData("Task/List", """{"Take":100,"Sort":["DueDate"]}""")]
    [InlineData("View/Groups", """{"By":"assignee","Take":100}""")]
    [InlineData("Board/Read", """{"Cards":100}""")]
    [InlineData("Board/Read", """{"Cards":100,"Lanes":"priority"}""")]
    public async Task A_hundred_tasks_need_as_many_questions_as_one(string service, string asked)
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new { Visibility = "private" });
        var request = new Dictionary<string, object>(JsonSerializer.Deserialize<Dictionary<string, object>>(asked)!);
        if (service == "Board/Read")
            request["ProjectId"] = project;
        else
            request["EqualityFilter"] = new { ProjectId = project };
        await mona.AddAsync(new { Title = "الأولى", ProjectId = project, AssigneeId = mona.UserId, Tags = Tag });
        await CountAsync(mona, service, request);
        var (one, first) = await CountAsync(mona, service, request);
        for (var i = 1; i < 100; i++)
            await mona.AddAsync(new { Title = $"مهمة {i}", ProjectId = project, AssigneeId = i % 2 == 0 ? mona.UserId : (int?)null, Tags = new[] { "سؤال", $"وسم {i % 5}" } });
        var (many, all) = await CountAsync(mona, service, request);
        Assert.Equal((1, 100), (first, all));
        Assert.InRange(one, 1, Most);
        // Lanes that were empty before ask for their own cards, but never one question for each task.
        Assert.InRange(many, 1, Math.Min(one + 1, Most));
    }

    [Fact]
    public async Task A_list_counts_only_so_far_and_a_board_shows_only_so_many_cards()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new { Visibility = "private" });
        await mona.AddAsync(new { Title = "الأولى", ProjectId = project });
        // 300 for each status and priority.
        await server.WriteAsync($"""
            INSERT INTO "Tasks" ("CompanyId", "Title", "ProjectId", "StatusId", "State", "Priority", "Visibility", "OwnerId", "InsertDate", "InsertUserId", "CompletedDate")
            SELECT t."CompanyId", 'مهمة ' || n, t."ProjectId", s."StatusId", s."Category", p.priority, t."Visibility", t."OwnerId", now(), t."InsertUserId", CASE WHEN s."Category" = 'done' THEN now() END
            FROM "Tasks" t JOIN "Projects" j USING ("ProjectId") JOIN "TaskStatuses" s USING ("WorkflowId"), generate_series(1, 300) n, unnest(ARRAY['none', 'low', 'normal', 'high', 'urgent']) p(priority) WHERE t."ProjectId" = {project}
            """);
        var todo = await server.StatusAsync("todo");
        var all = await mona.OkAsync("Task/List", new { Take = 5, EqualityFilter = new { ProjectId = project } });
        Assert.Equal((10_000, true), (all.GetProperty("TotalCount").GetInt32(), all.GetProperty("HasMore").GetBoolean()));
        var some = await mona.OkAsync("Task/List", new { Take = 5, EqualityFilter = new { ProjectId = project, StatusId = todo } });
        Assert.Equal((1501, false), (some.GetProperty("TotalCount").GetInt32(), some.TryGetProperty("HasMore", out var more) && more.GetBoolean()));

        var board = await mona.OkAsync("Board/Read", new { ProjectId = project, Lanes = "priority", Cards = 100 });
        Assert.InRange(board.GetProperty("Entities").GetArrayLength(), 1000, 1200);
        // One list holds fewer, and a card that is named has to be there.
        Assert.Equal(board.GetProperty("Cells").EnumerateArray().Sum(cell => cell.GetProperty("TaskIds").GetArrayLength()), board.GetProperty("Entities").GetArrayLength());
        // Every number is that of all cards, and no cell is without any.
        Assert.All(board.GetProperty("Cells").EnumerateArray(), cell => Assert.True(cell.GetProperty("Count").GetInt32() >= 300 && cell.GetProperty("TaskIds").GetArrayLength() > 0));
    }

    [Fact]
    public async Task The_search_of_the_header_finds_tasks_and_projects_and_tells_nothing_of_others()
    {
        using var mona = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var omar = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        var project = await mona.ProjectAsync(new { Name = "مشروع بحث الترويسة", Visibility = "private" });
        var id = await mona.AddAsync(new { Title = "مهمة بحث الترويسة", ProjectId = project });
        var found = await mona.PageAsync($"/search?q={Uri.EscapeDataString("بحث الترويسه")}");
        Assert.Contains($"\"url\":\"/tasks/{id}\"", found, StringComparison.Ordinal);
        Assert.Contains($"\"url\":\"/tasks/board?project={project}\"", found, StringComparison.Ordinal);
        Assert.Contains($"\"url\":\"/tasks/{id}\"", await mona.PageAsync($"/search?q=T-{id}"), StringComparison.Ordinal);
        Assert.Equal("[]", await omar.PageAsync($"/search?q={Uri.EscapeDataString("بحث الترويسه")}"));
        Assert.Equal("[]", await omar.PageAsync($"/search?q=T-{id}"));
    }

    /// <summary>The statements of this one request, by its trace, because other tests use the same server at the same time.</summary>
    private static async Task<(int Questions, int Tasks)> CountAsync(TaskPerson person, string service, object request)
    {
        var trace = ActivityTraceId.CreateRandom();
        var questions = new ConcurrentBag<string>();
        using var listener = new ActivityListener
        {
            ShouldListenTo = source => source.Name is "Npgsql" or "Microsoft.AspNetCore",
            Sample = (ref ActivityCreationOptions<ActivityContext> _) => ActivitySamplingResult.AllDataAndRecorded,
            ActivityStopped = one =>
            {
                if (one.Source.Name == "Npgsql" && one.TraceId == trace)
                    questions.Add(one.DisplayName);
            },
        };
        ActivitySource.AddActivityListener(listener);
        var answer = await person.OkAsync(service, request, $"00-{trace}-{ActivitySpanId.CreateRandom()}-01");
        return (questions.Count, answer.GetProperty("Entities").GetArrayLength());
    }
}
