using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using Lozema.AspNetCore.Planning;
using Xunit;

namespace Lozema.AspNetCore.Tests;

/// <summary>Runs tests/planning/cases.json, which the page runs too.</summary>
public sealed class PlanDatesTests
{
    private static readonly JsonElement Cases = ReadCases();

    public static TheoryData<int> All => [.. Enumerable.Range(0, Cases.GetArrayLength())];

    [Theory]
    [MemberData(nameof(All))]
    public void The_server_gives_the_dates_that_the_page_shows(int index)
    {
        var item = Cases[index];
        var plan = PlanDates.Propose(item.GetProperty("tasks").EnumerateArray().Select(TaskOf), item.TryGetProperty("daysOff", out var off) ? OffOf(off) : null);
        Assert.Equal(JsonNode.Parse(item.GetProperty("plan").GetRawText())!.ToJsonString(), Written(plan).ToJsonString());
    }

    [Fact]
    public void Two_tasks_with_one_id_are_refused()
    {
        var day = new DateOnly(2026, 12, 20);
        Assert.Throws<ArgumentException>(() => PlanDates.Propose([new("a", day, day), new("a", day, day)]));
    }

    [Fact]
    public void Ten_thousand_tasks_in_one_row_need_no_deep_calls()
    {
        var day = new DateOnly(2026, 1, 1);
        var plan = PlanDates.Propose(Enumerable.Range(0, 10_000).Select(at => new PlanTask($"{at}", day, day) { After = at == 0 ? [] : [new($"{at - 1}")] }));
        Assert.Equal(new DateOnly(2053, 5, 18), plan.Changes[^1].Start);
        Assert.Equal(10_000, plan.Chain.Count);
    }

    private static JsonObject Written(DatePlan plan) => new JsonObject
    {
        ["circle"] = Names(plan.Circle),
        ["changes"] = new JsonArray([.. plan.Changes.Select(one => new JsonObject
        {
            ["id"] = one.Id, ["start"] = Text(one.Start), ["end"] = Text(one.End), ["was"] = new JsonObject { ["start"] = Text(one.OldStart), ["end"] = Text(one.OldEnd) }, ["because"] = one.Because,
        })]),
        ["problems"] = new JsonArray([.. plan.Problems.Select(one => new JsonObject { ["id"] = one.Id, ["kind"] = JsonNamingPolicy.CamelCase.ConvertName($"{one.Kind}"), ["day"] = Text(one.Day) })]),
        ["chain"] = Names(plan.Chain),
    };

    private static JsonArray Names(IEnumerable<string> names) => new([.. names.Select(name => (JsonNode)name)]);

    private static PlanTask TaskOf(JsonElement task) => new(task.GetProperty("id").GetString()!, Day(task.GetProperty("start")), Day(task.GetProperty("end")))
    {
        Parent = task.TryGetProperty("parent", out var parent) ? parent.GetString() : null,
        After = task.TryGetProperty("after", out var after) ? [.. after.EnumerateArray().Select(LinkOf)] : [],
        IsMilestone = task.TryGetProperty("milestone", out var milestone) && milestone.GetBoolean(),
        DaysOff = task.TryGetProperty("daysOff", out var off) ? OffOf(off) : null,
        IsFixed = task.TryGetProperty("fixed", out var isFixed) && isFixed.GetBoolean(),
        Progress = task.TryGetProperty("progress", out var progress) ? progress.GetDecimal() : 0,
        NotBefore = task.TryGetProperty("notBefore", out var first) ? Day(first) : null,
        NotAfter = task.TryGetProperty("notAfter", out var last) ? Day(last) : null,
    };

    private static PlanLink LinkOf(JsonElement link) => link.ValueKind == JsonValueKind.String
        ? new(link.GetString()!)
        : new(link.GetProperty("id").GetString()!, link.TryGetProperty("kind", out var kind) ? Enum.Parse<PlanLinkKind>(kind.GetString()!, ignoreCase: true) : default, link.TryGetProperty("days", out var days) ? days.GetInt32() : 0);

    private static PlanDaysOff OffOf(JsonElement days) => new(
        [.. days.EnumerateArray().Where(day => day.ValueKind == JsonValueKind.Number).Select(day => (DayOfWeek)day.GetInt32())],
        [.. days.EnumerateArray().Where(day => day.ValueKind == JsonValueKind.String).Select(Day)]);

    private static DateOnly Day(JsonElement day) => DateOnly.ParseExact(day.GetString()!, "yyyy-MM-dd", CultureInfo.InvariantCulture);

    private static string Text(DateOnly day) => day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    private static JsonElement ReadCases()
    {
        using var stream = typeof(PlanDatesTests).Assembly.GetManifestResourceStream("plan-cases.json")!;
        using var document = JsonDocument.Parse(stream);
        return document.RootElement.GetProperty("cases").Clone();
    }
}
