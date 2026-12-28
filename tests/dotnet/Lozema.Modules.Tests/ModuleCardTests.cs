using System.Text.Json;
using System.Text.Json.Nodes;
using Xunit;

namespace Lozema.Modules.Tests;

/// <summary>Writes tests/cards/cards.json, which the page reads in cards.test.ts.</summary>
public sealed class ModuleCardTests
{
    private static readonly DateTimeOffset Time = new(2026, 12, 22, 13, 30, 0, TimeSpan.FromHours(3));

    private static readonly ModuleCard[] Cards =
    [
        new FigureCard("Open orders", 1250.5m) { Href = "/orders", Currency = "SAR", Change = 0.12m, Better = CardDirection.Down, Note = "than last week", Trend = [1, null, 3] },
        new ListCard("Latest", [new("Chair") { Text = "Office", Href = "products/1", Value = "New", Tone = CardTone.Success }, new("Table")]),
        new TableCard("Stock", [new("Product"), new("Pieces", CardColumnKind.Number) { Decimals = 0 }, new("Since", CardColumnKind.Date)],
            [new("Chair", 12, new DateOnly(2026, 12, 22)) { Href = "https://example.com/1" }, new("Table", null, null)]),
        new ChartCard("Sales", CardChartLook.Line, "Sales went up.", "Day", ["2026-12-21", "2026-12-22"], [new("Sales", [3, null])]) { Currency = "SAR" },
        new CalendarCard("Visits", [CardEvent.At("Visit", Time, Time.AddMinutes(30)) with { Tone = CardTone.Info, Href = "mailto:info@example.com" }, CardEvent.On("Holiday", new(2026, 12, 25))]) { Day = new(2026, 12, 22) },
        new TimelineCard("Changes", [new(Time.ToUniversalTime(), "Sara changed the state") { Actor = "Sara", Detail = "New" }]),
    ];

    [Fact]
    public void A_card_is_written_as_the_page_reads_it()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder!.FullName, "pnpm-lock.yaml"))) folder = folder.Parent;
        var right = JsonNode.Parse(File.ReadAllText(Path.Combine(folder.FullName, "tests/cards/cards.json")))!["right"]!.AsArray();
        Assert.Equal(right.Count, Cards.Length);
        Assert.All(Cards.Zip(right), pair =>
        {
            var written = JsonSerializer.SerializeToNode(pair.First, ModuleJson.Options);
            // The time is written with +00:00 there and with Z here.
            var same = JsonNode.Parse(written!.ToJsonString().Replace("+00:00", "Z", StringComparison.Ordinal).Replace("\\u002B00:00", "Z", StringComparison.Ordinal));
            Assert.True(JsonNode.DeepEquals(same, pair.Second), $"{written}\n{pair.Second}");
        });
    }
}
