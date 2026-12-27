using System.Text.Json;
using Lozema.AspNetCore.Reviews;
using Xunit;

namespace Lozema.AspNetCore.Tests;

/// <summary>What the page sends is the form that reviews.test.ts makes.</summary>
public sealed class ReviewedProposalsTests
{
    private static readonly JsonSerializerOptions Web = new(JsonSerializerDefaults.Web);
    private static readonly Proposal[] Offered = JsonSerializer.Deserialize<Proposal[]>("""[{ "id": "title", "before": "Chair", "after": "Office chair" }, { "id": "weight", "before": null, "after": 12 }]""", Web)!;

    private static IReadOnlyList<ReviewedProposal>? Join(string sent) => ReviewedProposals.TryJoin(Offered, JsonSerializer.Deserialize<ReviewDecision?[]>(sent, Web), out var reviewed) ? reviewed : null;

    [Fact]
    public void Each_proposal_gets_the_value_to_save()
    {
        var reviewed = Join("""[{ "id": "weight", "choice": "changed", "value": 13 }, { "id": "title", "choice": "refused", "value": "Chair" }]""")!;
        Assert.Equal(["title", "weight"], reviewed.Select(one => one.Proposal.Id));
        Assert.Equal("Chair", reviewed[0].Value.GetString());
        Assert.Equal((ReviewChoice.Changed, 13), (reviewed[1].Choice, reviewed[1].Value.GetInt32()));
    }

    [Fact]
    public void An_accepted_value_is_the_one_of_the_server()
    {
        var reviewed = Join("""[{ "id": "title", "choice": "accepted", "value": "Something else" }, { "id": "weight", "choice": "refused", "value": 99 }]""")!;
        Assert.Equal("Office chair", reviewed[0].Value.GetString());
        Assert.Equal(JsonValueKind.Null, reviewed[1].Value.ValueKind);
    }

    [Theory]
    [InlineData("""[]""")]
    [InlineData("""[null]""")]
    [InlineData("""[{ "id": "title", "choice": "accepted" }]""")]
    [InlineData("""[{ "id": "title", "choice": "accepted" }, { "id": "title", "choice": "refused" }, { "id": "weight", "choice": "refused" }]""")]
    [InlineData("""[{ "id": "title", "choice": "accepted" }, { "id": "weight", "choice": "refused" }, { "id": "price", "choice": "accepted", "value": 1 }]""")]
    [InlineData("""[{ "id": "title", "choice": "changed" }, { "id": "weight", "choice": "refused" }]""")]
    [InlineData("""[{ "id": "title", "choice": "changed", "value": { "a": 1 } }, { "id": "weight", "choice": "refused" }]""")]
    public void Nothing_is_joined_when_a_decision_is_missing_or_wrong(string sent) => Assert.Null(Join(sent));
}
