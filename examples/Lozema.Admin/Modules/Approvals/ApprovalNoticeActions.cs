using System.Data;
using Lozema.Admin.Notices;

namespace Lozema.Admin.Approvals;

/// <summary>CX-11. Approving and rejecting from the bell. It goes through <see cref="ApprovalDesk.Decide"/>, so right, state, turn and second person are the same as on the page.</summary>
public sealed class ApprovalNoticeActions(ApprovalDesk desk, ITextLocalizer texts) : INoticeActions
{
    private const string Approve = "approve", Reject = "reject";

    public string Kind => ApprovalTexts.Asked;

    public IReadOnlyDictionary<(string Subject, int SubjectId), IReadOnlyList<NoticeAction>> Offer(IDbConnection connection) => desk.Waiting(connection, desk.Current)
        .GroupBy(one => (one.Subject, one.SubjectId)).ToDictionary(group => group.Key, IReadOnlyList<NoticeAction> (group) =>
        {
            var about = string.Create(CultureInfo.InvariantCulture, $"{group.First().ApprovalId}:{group.First().Position}");
            return [new($"{Approve}:{about}", ApprovalTexts.ApproveButton.ToString(texts), "main"), new($"{Reject}:{about}", ApprovalTexts.RejectButton.ToString(texts), NeedsReason: true)];
        });

    public string Act(IUnitOfWork uow, string subject, int subjectId, string action, string? reason)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(action);
        if (action.Split(':') is not [(Approve or Reject) and var name, var first, var second] || !int.TryParse(first, NumberStyles.None, CultureInfo.InvariantCulture, out var approvalId) || !int.TryParse(second, NumberStyles.None, CultureInfo.InvariantCulture, out var position)
            || !uow.Connection.Query<int>("""SELECT 1 FROM "Approvals" WHERE "ApprovalId" = @approvalId AND "Subject" = @subject AND "SubjectId" = @subjectId""", new { approvalId, subject, subjectId }).Any())
            throw new ValidationError("EntityNotFound", null, ApprovalTexts.NoSuchApproval.ToString(texts));
        try
        {
            desk.Decide(uow, desk.Current, approvalId, position, name == Approve ? ApprovalState.Approved : ApprovalState.Rejected, reason);
        }
        catch (ValidationError late) when (late.ErrorCode is "AlreadyDecided" or "AlreadyEnded")
        {
            // Pressed twice, or somebody else was faster. Nothing was written, and the buttons have no use any more.
            return string.Format(CultureInfo.CurrentCulture, ApprovalTexts.NothingChanged.ToString(texts), late.Message);
        }
        return (name == Approve ? ApprovalTexts.ApprovedNow : ApprovalTexts.RejectedNow).ToString(texts);
    }
}
