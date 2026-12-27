using System.Diagnostics.CodeAnalysis;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Lozema.AspNetCore.Reviews;

/// <summary>What a person decided about something that was proposed.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<ReviewChoice>))]
public enum ReviewChoice
{
    /// <summary>Taken as it was proposed.</summary>
    [JsonStringEnumMemberName("accepted")] Accepted,

    /// <summary>The person wrote another value.</summary>
    [JsonStringEnumMemberName("changed")] Changed,

    /// <summary>The value before stays.</summary>
    [JsonStringEnumMemberName("refused")] Refused,
}

/// <summary>One decision, as <c>AiReview</c> of the React library sends it.</summary>
/// <param name="Id">The proposal it is about.</param>
/// <param name="Choice">What was decided.</param>
/// <param name="Value">What the page would save. It counts only for a changed value.</param>
public sealed record ReviewDecision(string Id, ReviewChoice Choice, JsonElement Value);

/// <summary>A value that was proposed for a field, as the server kept it when it was made.</summary>
/// <param name="Id">The field, or a name of its own.</param>
/// <param name="Before">The value before.</param>
/// <param name="After">The value that was proposed.</param>
public sealed record Proposal(string Id, JsonElement Before, JsonElement After);

/// <summary>A proposal with its decision, ready to be saved and to be written into the audit log together with the person who is signed in.</summary>
/// <param name="Proposal">What was proposed.</param>
/// <param name="Choice">What was decided.</param>
/// <param name="Value">The value to save. Check a changed one like everything that a person types.</param>
public sealed record ReviewedProposal(Proposal Proposal, ReviewChoice Choice, JsonElement Value);

/// <summary>Joins what was proposed with what a person decided. Nothing that a model wrote is saved without passing here.</summary>
public static class ReviewedProposals
{
    /// <summary>
    /// Checks the decisions of a page against the proposals of the server. An accepted value is always the one that the server proposed, whatever the page sent,
    /// so that the audit log never calls something accepted that was changed on the way.
    /// </summary>
    /// <param name="offered">The proposals, from the store of the server and not from the page.</param>
    /// <param name="sent">The decisions of the person.</param>
    /// <param name="reviewed">The proposals in their order with their decisions.</param>
    /// <returns><c>false</c> when a proposal has no decision or two, or when a decision is about something that was not proposed. Then save nothing.</returns>
    public static bool TryJoin(IReadOnlyCollection<Proposal> offered, IEnumerable<ReviewDecision?>? sent, [NotNullWhen(true)] out IReadOnlyList<ReviewedProposal>? reviewed)
    {
        ArgumentNullException.ThrowIfNull(offered);
        reviewed = null;
        var decisions = new Dictionary<string, ReviewDecision>(StringComparer.Ordinal);
        foreach (var one in sent ?? [])
        {
            if (one?.Id is null || !Enum.IsDefined(one.Choice) || !decisions.TryAdd(one.Id, one)) return false;
        }
        var all = new List<ReviewedProposal>(offered.Count);
        foreach (var proposal in offered)
        {
            if (!decisions.Remove(proposal.Id, out var made)) return false;
            if (made.Choice == ReviewChoice.Changed && made.Value.ValueKind is (JsonValueKind.Undefined or JsonValueKind.Object or JsonValueKind.Array)) return false;
            all.Add(new(proposal, made.Choice, made.Choice switch
            {
                ReviewChoice.Accepted => proposal.After,
                ReviewChoice.Refused => proposal.Before,
                _ => made.Value,
            }));
        }
        if (decisions.Count > 0) return false;
        reviewed = all;
        return true;
    }
}
