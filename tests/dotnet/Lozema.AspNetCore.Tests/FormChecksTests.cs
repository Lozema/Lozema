using System.Text.Json;
using System.Text.Json.Nodes;
using Lozema.AspNetCore.Descriptions;
using Xunit;

namespace Lozema.AspNetCore.Tests;

/// <summary>Runs tests/description/cases.json, which the page runs too.</summary>
public sealed class FormChecksTests
{
    private static readonly JsonArray Cases = ReadCases();

    public static TheoryData<int> All => [.. Enumerable.Range(0, Cases.Count)];

    [Theory]
    [MemberData(nameof(All))]
    public void The_server_finds_the_problems_that_the_page_shows(int index)
    {
        var item = Cases[index]!;
        var given = item["field"]!;
        var field = new DescribedField("it", "It", given["kind"].Deserialize<FieldKind>())
        {
            Required = (bool?)given["required"] ?? false, ReadOnly = (bool?)given["readOnly"] ?? false, Longest = (int?)given["longest"],
            Least = (decimal?)given["least"], Most = (decimal?)given["most"], Decimals = (int?)given["decimals"],
        };
        foreach (var value in item["values"]!.AsArray())
        {
            var found = FormChecks.Find(new(1, "Test", [field]), new() { ["it"] = value?.DeepClone() });
            var wanted = item["problem"] is { } kind ? new FormProblem("it", kind.Deserialize<FormProblemKind>(), (decimal?)item["limit"]) : null;
            Assert.True(wanted is null ? found.Count == 0 : found.Count == 1 && found[0] == wanted, $"{item["what"]}, {value?.ToJsonString() ?? "null"}: {string.Join(", ", found)}");
        }
    }

    [Fact]
    public void A_field_that_was_not_sent_is_missing()
    {
        var found = FormChecks.Find(new(1, "Test", [new("a", "A", FieldKind.Text) { Required = true }, new("b", "B", FieldKind.Text)]), []);
        Assert.Equal([new FormProblem("a", FormProblemKind.Missing)], found);
    }

    private static JsonArray ReadCases()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder!.FullName, "pnpm-lock.yaml"))) folder = folder.Parent;
        return JsonNode.Parse(File.ReadAllText(Path.Combine(folder.FullName, "tests/description/cases.json")))!.AsArray();
    }
}
