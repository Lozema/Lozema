using System.Data;

namespace Lozema.Admin.Notices;

/// <summary>A button on a notice.</summary>
/// <param name="Id">The name of a command and what it is about, such as <c>approve:12:1</c>. Never an address, and enough that it cannot reach a later question about the same thing.</param>
/// <param name="Look"><c>main</c>, <c>default</c> or <c>danger</c>.</param>
public sealed record NoticeAction(string Id, string Text, string Look = "default", bool NeedsReason = false);

/// <summary>
/// What people can do with one kind of notice without opening its page. A button is only an offer: <see cref="Act"/> asks everything again that the
/// page would ask. Register it with <c>AddSingleton&lt;INoticeActions, …&gt;</c>.
/// </summary>
public interface INoticeActions
{
    /// <summary>The key of the <see cref="NoticeKind"/>.</summary>
    string Kind { get; }

    /// <summary>What the signed-in person can do now, by the thing that the notice is about. Whatever is missing has no buttons.</summary>
    IReadOnlyDictionary<(string Subject, int SubjectId), IReadOnlyList<NoticeAction>> Offer(IDbConnection connection);

    /// <summary>Carries it out for the signed-in person, or refuses with a <see cref="ValidationError"/>.</summary>
    /// <returns>What happened, in a sentence that takes the place of the buttons.</returns>
    string Act(IUnitOfWork uow, string subject, int subjectId, string action, string? reason);
}
