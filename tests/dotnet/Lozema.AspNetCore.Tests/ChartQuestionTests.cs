using System.Text.Json;
using System.Text.Json.Nodes;
using Lozema.AspNetCore.Descriptions;
using Xunit;

namespace Lozema.AspNetCore.Tests;

/// <summary>Runs tests/description/questions.json, which the page runs too.</summary>
public sealed class ChartQuestionTests
{
    private static readonly JsonSerializerOptions Web = new(JsonSerializerDefaults.Web);

    [Fact]
    public void Only_what_the_description_offers_can_be_asked()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder!.FullName, "pnpm-lock.yaml"))) folder = folder.Parent;
        var all = JsonNode.Parse(File.ReadAllText(Path.Combine(folder.FullName, "tests/description/questions.json")))!;
        var list = all["list"].Deserialize<DescribedData>(Web)!;
        Assert.All(all["cases"]!.AsArray(), one => Assert.Equal((bool)one!["offered"]!, one["question"].Deserialize<ChartQuestion>(Web)!.IsOfferedBy(list)));
        /* A question without a part is refused, and not an error. */
        Assert.False(JsonSerializer.Deserialize<ChartQuestion>("""{ "measure": "count" }""", Web)!.IsOfferedBy(list));
    }
}
