using System.Data;
using System.Security.Claims;

namespace Lozema.Admin.Notices;

public sealed class BellNotice
{
    public required long Id { get; init; }
    public required string Icon { get; init; }
    public required string Text { get; init; }
    public required string Address { get; init; }
    public required DateTime Time { get; init; }
    public required bool IsNew { get; init; }
    public required string Group { get; init; }
    public required bool IsHigh { get; init; }
    public required IReadOnlyList<NoticeAction> Actions { get; init; }
}

public sealed class BellGroup
{
    public required string Id { get; init; }
    public required string Title { get; init; }
    public required int Unread { get; init; }
}

public sealed class BellResponse : ServiceResponse
{
    /// <summary>The newest first.</summary>
    public required IReadOnlyList<BellNotice> Notices { get; init; }
    public required IReadOnlyList<BellGroup> Groups { get; init; }
    public required int Unread { get; init; }
}

public sealed class NoticeActRequest : ServiceRequest
{
    public long NoticeId { get; set; }
    /// <summary>The id of one of its actions.</summary>
    public string? Action { get; set; }
    public string? Reason { get; set; }
}

public sealed class NoticeActResponse : ServiceResponse
{
    public required string Text { get; init; }
}

/// <summary>The list behind the bell: groups, what is urgent, and what can be done at once.</summary>
public sealed class NoticeBell(NoticeStore notices, IEnumerable<INoticeActions> actions, ITextLocalizer texts)
{
    private const int InGroup = 8;

    private readonly Dictionary<string, INoticeActions> all = actions.ToDictionary(one => one.Kind);

    public BellResponse Latest(IDbConnection connection, ClaimsPrincipal person)
    {
        var found = notices.ReadGroups(connection, person, InGroup);
        var offers = found.Select(one => one.Kind.Key).Distinct().Where(all.ContainsKey).ToDictionary(kind => kind, kind => all[kind].Offer(connection));
        var unread = notices.UnreadInGroups(connection, person);
        // Two notices about one thing do not both ask for the same decision.
        var asked = new HashSet<string>();
        return new()
        {
            Notices = [.. found.Select(one =>
            {
                IReadOnlyList<NoticeAction> own = one.Subject is not null && offers.TryGetValue(one.Kind.Key, out var offer) && offer.TryGetValue((one.Subject, one.SubjectId!.Value), out var some) ? [.. some.Where(action => asked.Add(action.Id))] : [];
                return new BellNotice
                {
                    Id = one.Id, Icon = one.Icon, Text = one.Text, Address = one.Address ?? NoticePages.Address, Time = DateTime.SpecifyKind(one.Time, DateTimeKind.Utc), IsNew = one.IsNew, Group = one.Kind.Group, Actions = own,
                    // What somebody else decided is urgent no more.
                    IsHigh = one.Kind.IsUrgent && (all.ContainsKey(one.Kind.Key) ? own.Count > 0 : one.IsNew),
                };
            })],
            Groups = [.. NoticeGroups.All.Select(one => new BellGroup { Id = one.Id, Title = one.Name.ToString(texts), Unread = unread.GetValueOrDefault(one.Id) })],
            Unread = unread.Values.Sum(),
        };
    }

    public string Act(IUnitOfWork uow, ClaimsPrincipal person, NoticeActRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        var notice = notices.Find(uow.Connection, person, request.NoticeId);
        if (notice?.Subject is null || request.Action is null || !all.TryGetValue(notice.Kind.Key, out var known))
            throw new ValidationError("EntityNotFound", null, NoticeTexts.Gone.ToString(texts));
        var said = known.Act(uow, notice.Subject, notice.SubjectId!.Value, request.Action, request.Reason);
        NoticeStore.MarkRead(uow.Connection, person, notice.Id);
        return said;
    }
}
